/**
 * Zdjecia produktow po kodzie EAN.
 *
 *   npm run zdjecia -- szukaj [--limit 500]        szuka zdjec w bazach (Open Food Facts; Go-UPC, gdy jest GO_UPC_API_KEY)
 *   npm run zdjecia -- folder "C:\Zdjecia\Altom"   zdjecia od hurtowni/producenta: pliki nazwane kodem EAN albo kodem towaru
 *   npm run zdjecia -- przeglad                    od nowa tworzy data/zdjecia/przeglad.html
 *   npm run zdjecia -- zapisz                      zapisuje zaakceptowane zdjecia do public/images/produkty i data/symplex/opisy.json
 *
 * Kolejnosc pracy: szukaj/folder -> otworz data/zdjecia/przeglad.html, kliknij zle zdjecia, "Zapisz odrzucone"
 * (plik odrzucone.json do data/zdjecia/) -> zapisz -> commit public/images/produkty + data/symplex/opisy.json -> wdrozenie.
 * Zdjecie musi pokazywac dokladnie ten towar, ktory dostanie klient - dlatego przeglad przed zapisem.
 *
 * Katalog czyta z bazy sklepu jak symplex:import (Turso z .env.local albo data/sklep.db).
 * Stan (sprawdzone kody, kandydaci) w data/zdjecia/ - mozna przerwac i uruchomic ponownie, sprawdzone kody sa pomijane.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import sharp from "sharp";
import type { Product } from "../lib/products.ts";
import type { Extra } from "../lib/symplex/towary.ts";

type Candidate = { sku: string; name: string; url?: string; file?: string; source: "openfoodfacts" | "go-upc" | "folder"; credit?: string; found?: string; score: number };

const DIR = "data/zdjecia";
const STATE = path.join(DIR, "sprawdzone.json"); // kod -> data sprawdzenia (bez wyniku)
const CANDS = path.join(DIR, "kandydaci.json");
const REJECTED = path.join(DIR, "odrzucone.json");
const OUT = "public/images/produkty";
const EXTRA = "data/symplex/opisy.json";
const UA = "SklepGrazkaZdjecia/1.0 (zdjecia produktow po EAN)";

const [cmd = "", ...rest] = process.argv.slice(2);
const arg = (name: string) => {
  const i = rest.indexOf("--" + name);
  return i >= 0 ? rest[i + 1] : undefined;
};
const readJson = <T,>(f: string, empty: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : empty);
const writeJson = (f: string, v: unknown) => writeFileSync(f, JSON.stringify(v, null, 1));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
mkdirSync(DIR, { recursive: true });

const url = process.env.TURSO_DATABASE_URL;
const db = createClient(url ? { url, authToken: process.env.TURSO_AUTH_TOKEN } : { url: "file:data/sklep.db" });

async function catalog(): Promise<Product[]> {
  const r = await db.execute("SELECT value FROM kv WHERE key = 'products'").catch(() => null);
  const v = r?.rows[0]?.value;
  if (typeof v !== "string") throw new Error("W bazie nie ma katalogu - najpierw npm run symplex:import -- SKLEP.CSV");
  return JSON.parse(v) as Product[];
}

const isEan = (s?: string) => !!s && /^(\d{8}|\d{12,14})$/.test(s);
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
/** Ile slow (min. 3 litery) z nazwy w bazie wystepuje w naszej nazwie: 0-1. Niska wartosc = do sprawdzenia w przegladzie. */
function similarity(ours: string, theirs = "") {
  const a = new Set(fold(ours).split(/[^a-z0-9]+/).filter((w) => w.length >= 3));
  const b = fold(theirs).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  if (!b.length) return 0;
  return b.filter((w) => [...a].some((x) => x.startsWith(w.slice(0, 5)) || w.startsWith(x.slice(0, 5)))).length / b.length;
}

/* ---------- zrodla ---------- */

/** Open Food Facts (jedzenie, kosmetyki, chemia, inne - jeden adres, product_type=all). Licencja zdjec: CC BY-SA. Limit ok. 100 zapytan/min. */
async function openFoodFacts(ean: string): Promise<Omit<Candidate, "sku" | "name" | "score"> | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${ean}.json?product_type=all&fields=product_name,brands,image_front_url,image_url`, { headers: { "User-Agent": UA } }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { status?: number | string; error?: string; product?: { product_name?: string; brands?: string; image_front_url?: string; image_url?: string } } | null;
    if (j?.error === "rate_limited" || r?.status === 429) {
      console.log("  limit zapytań Open Food Facts - czekam minutę…");
      await sleep(65_000);
      continue;
    }
    const img = j?.product?.image_front_url ?? j?.product?.image_url;
    if (!img) return null;
    return { url: img, source: "openfoodfacts", credit: "Zdjęcie: Open Food Facts (CC BY-SA)", found: [j?.product?.brands, j?.product?.product_name].filter(Boolean).join(" ") };
  }
  return null;
}

/** Go-UPC (platne, duza baza produktow z UE). Klucz w .env.local: GO_UPC_API_KEY. */
async function goUpc(ean: string): Promise<Omit<Candidate, "sku" | "name" | "score"> | null> {
  const key = process.env.GO_UPC_API_KEY;
  if (!key) return null;
  const r = await fetch(`https://go-upc.com/api/v1/code/${ean}`, { headers: { Authorization: `Bearer ${key}`, "User-Agent": UA } }).catch(() => null);
  if (!r?.ok) return null;
  const j = (await r.json().catch(() => null)) as { product?: { name?: string; brand?: string; imageUrl?: string } } | null;
  if (!j?.product?.imageUrl) return null;
  return { url: j.product.imageUrl, source: "go-upc", found: [j.product.brand, j.product.name].filter(Boolean).join(" ") };
}

/* ---------- polecenia ---------- */

async function szukaj() {
  const limit = Number(arg("limit") ?? 300);
  const checked = readJson<Record<string, string>>(STATE, {});
  const cands = readJson<Record<string, Candidate>>(CANDS, {});
  const todo = (await catalog()).filter((p) => p.stock > 0 && !p.image && isEan(p.ean ?? p.sku) && !checked[p.ean ?? p.sku] && !cands[p.sku]).slice(0, limit);
  console.log(`Do sprawdzenia: ${todo.length} kodów (limit ${limit}). Go-UPC: ${process.env.GO_UPC_API_KEY ? "tak" : "nie (brak GO_UPC_API_KEY)"}.`);
  let found = 0;
  for (const [i, p] of todo.entries()) {
    const ean = (p.ean ?? p.sku)!;
    const hit = (await openFoodFacts(ean)) ?? (await goUpc(ean));
    if (hit) {
      cands[p.sku] = { sku: p.sku, name: p.name, ...hit, score: similarity(p.name, hit.found) };
      found++;
      console.log(`  ✓ ${p.name.slice(0, 60)}  [${hit.source}]`);
    }
    checked[ean] = new Date().toISOString();
    if (i % 20 === 19) {
      writeJson(STATE, checked);
      writeJson(CANDS, cands);
      console.log(`  … ${i + 1}/${todo.length}, znalezione: ${found}`);
    }
    await sleep(700); // ok. 85 zapytań na minutę - ponizej limitu Open Food Facts
  }
  writeJson(STATE, checked);
  writeJson(CANDS, cands);
  console.log(`Gotowe: znalezione ${found} z ${todo.length}. Przegląd: ${przeglad()}`);
}

/** Pliki od hurtowni: <EAN>.jpg / <kod towaru>.png itd. (nazwa pliku do pierwszej spacji, "_" albo "-"). */
async function folder() {
  const dir = rest.find((r) => !r.startsWith("--"));
  if (!dir || !existsSync(dir)) throw new Error('Podaj folder ze zdjęciami, np. npm run zdjecia -- folder "C:\\Zdjecia\\Altom"');
  const list = await catalog();
  const byCode = new Map<string, Product>();
  for (const p of list) {
    byCode.set(p.sku, p);
    if (p.ean) byCode.set(p.ean, p);
  }
  const cands = readJson<Record<string, Candidate>>(CANDS, {});
  let n = 0;
  for (const f of readdirSync(dir)) {
    if (!/\.(jpe?g|png|webp|avif)$/i.test(f)) continue;
    const code = path.parse(f).name.split(/[ _-]/)[0];
    const p = byCode.get(code) ?? byCode.get(code.replace(/^0+/, ""));
    if (!p || p.image) continue;
    cands[p.sku] = { sku: p.sku, name: p.name, file: path.resolve(dir, f), source: "folder", score: 1 };
    n++;
  }
  writeJson(CANDS, cands);
  console.log(`Dopasowane pliki: ${n}. Przegląd: ${przeglad()}`);
}

/** Strona do przejrzenia kandydatow: klik = odrzuc; najpierw te, ktorych nazwa w bazie najmniej pasuje. */
function przeglad() {
  const cands = Object.values(readJson<Record<string, Candidate>>(CANDS, {})).sort((a, b) => a.score - b.score);
  const rejected = new Set(readJson<string[]>(REJECTED, []));
  const esc = (s = "") => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const src = (c: Candidate) => (c.file ? "file:///" + c.file.replace(/\\/g, "/") : c.url!);
  const cards = cands
    .map(
      (c) => `<figure data-sku="${esc(c.sku)}" class="${rejected.has(c.sku) ? "no" : ""}${c.score < 0.3 ? " warn" : ""}">
  <img loading="lazy" src="${esc(src(c))}" alt="">
  <figcaption><b>${esc(c.name)}</b><br><small>${esc(c.source)}${c.found ? " · " + esc(c.found) : ""}${c.score < 0.3 ? " · ⚠ nazwa słabo pasuje" : ""}</small></figcaption>
</figure>`,
    )
    .join("\n");
  const html = `<!doctype html><meta charset="utf-8"><title>Zdjęcia produktów – przegląd (${cands.length})</title>
<style>body{font:14px system-ui;margin:20px;background:#f6f3ec}header{position:sticky;top:0;background:#f6f3ec;padding:10px 0;display:flex;gap:12px;align-items:center;z-index:2}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}figure{margin:0;background:#fff;border-radius:12px;padding:8px;cursor:pointer;border:3px solid transparent}
figure.warn{border-color:#e8b931}figure.no{opacity:.35;border-color:#c0392b}img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff}button{font:inherit;padding:8px 14px;border-radius:99px;border:0;background:#252959;color:#fff;cursor:pointer}</style>
<header><b>${cands.length} zdjęć</b><span>Kliknij zdjęcie, które NIE pasuje do towaru (czerwone = odrzucone). Żółta ramka: nazwa w bazie słabo pasuje – sprawdź dokładnie.</span><button id="save">Zapisz odrzucone</button><span id="n"></span></header>
<main>${cards}</main>
<script>const n=()=>document.getElementById("n").textContent="odrzucone: "+document.querySelectorAll("figure.no").length;n();
document.querySelectorAll("figure").forEach(f=>f.onclick=()=>{f.classList.toggle("no");n()});
document.getElementById("save").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify([...document.querySelectorAll("figure.no")].map(f=>f.dataset.sku))],{type:"application/json"}));a.download="odrzucone.json";a.click();alert("Przenieś pobrany plik odrzucone.json do folderu data/zdjecia w sklepie, potem: npm run zdjecia -- zapisz")};</script>`;
  const f = path.join(DIR, "przeglad.html");
  writeFileSync(f, html);
  return path.resolve(f);
}

async function zapisz() {
  const cands = readJson<Record<string, Candidate>>(CANDS, {});
  const rejected = new Set(readJson<string[]>(REJECTED, []));
  if (!existsSync(REJECTED)) console.log("Uwaga: brak data/zdjecia/odrzucone.json - zapisuję wszystkich kandydatów (czy przegląd był zrobiony?).");
  const extra = readJson<Extra>(EXTRA, {});
  mkdirSync(OUT, { recursive: true });
  let ok = 0;
  for (const c of Object.values(cands)) {
    if (rejected.has(c.sku)) continue;
    const name = c.sku.replace(/[^\w.-]/g, "_") + ".webp";
    try {
      let input: Buffer;
      if (c.file) input = readFileSync(c.file);
      else {
        const r = await fetch(c.url!, { headers: { "User-Agent": UA } });
        if (!r.ok || !(r.headers.get("content-type") ?? "").startsWith("image/")) throw new Error(`HTTP ${r.status}`);
        input = Buffer.from(await r.arrayBuffer());
      }
      // 800 px, biale tlo zamiast przezroczystosci, webp ~30-60 kB
      await sharp(input).rotate().resize(800, 800, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).webp({ quality: 80 }).toFile(path.join(OUT, name));
      extra[c.sku] = { ...extra[c.sku], image: `/images/produkty/${name}`, ...(c.credit ? { imageCredit: c.credit } : {}) };
      ok++;
    } catch (e) {
      console.log(`  ✗ ${c.name.slice(0, 50)}: ${e instanceof Error ? e.message : e}`);
    }
  }
  mkdirSync(path.dirname(EXTRA), { recursive: true });
  writeJson(EXTRA, extra);
  // gdy baza ma juz wlasne opisy (klucz "opisy"), uzupelniamy je tez tam - inaczej sklep czyta plik z repo
  const row = await db.execute("SELECT value FROM kv WHERE key = 'opisy'").catch(() => null);
  if (typeof row?.rows[0]?.value === "string") {
    const inDb = { ...(JSON.parse(row.rows[0].value) as Extra) };
    for (const [sku, e] of Object.entries(extra)) if (e.image) inDb[sku] = { ...inDb[sku], image: e.image, imageCredit: e.imageCredit };
    await db.execute({ sql: "UPDATE kv SET value = ?, updated_at = ? WHERE key = 'opisy'", args: [JSON.stringify(inDb), new Date().toISOString()] });
  }
  console.log(`Zapisane zdjęcia: ${ok}. Pliki: ${OUT}, opisy: ${EXTRA}. Na stronie po commicie i wdrożeniu.`);
}

const commands: Record<string, () => Promise<void> | void> = { szukaj, folder, zapisz, przeglad: () => console.log(przeglad()) };
try {
  if (!commands[cmd]) throw new Error("Użycie: npm run zdjecia -- szukaj [--limit 500] | folder <ścieżka> | przeglad | zapisz");
  await commands[cmd]();
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
}
