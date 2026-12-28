import "server-only";
import { dataPath } from "@/lib/data-dir";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { site } from "./site";

/**
 * Wysylka e-maili przez SMTP (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM).
 * Bez ustawionego SMTP_HOST maile trafiaja do data/mail-outbox/ (podglad w trybie dev) - nic nie wychodzi na zewnatrz.
 */
type Mail = { to: string; subject: string; text: string; html?: string };

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
function smtp() {
  if (!process.env.SMTP_HOST) return null;
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: Number(process.env.SMTP_PORT ?? 465) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Prosty szablon w kolorach sklepu. `lines` - akapity, `button` - przycisk z linkiem. */
export function layout({ title, lines, button }: { title: string; lines: string[]; button?: { label: string; href: string } }) {
  const text = [title, "", ...lines, ...(button ? ["", `${button.label}: ${button.href}`] : []), "", "—", site.fullName, `${site.address.street}, ${site.address.postal} ${site.address.city}`, `tel. ${site.phones[0]}`].join("\n");
  const html = `<!doctype html><html lang="pl"><body style="margin:0;background:#f4e7ca;font-family:Arial,sans-serif;color:#252959">
<div style="max-width:560px;margin:0 auto;padding:32px 16px">
<div style="font-size:22px;font-weight:bold;margin-bottom:16px">Grażka <span style="font-size:12px;color:#43728e;letter-spacing:2px">SKLEP WIELOBRANŻOWY</span></div>
<div style="background:#fbf6ec;border-radius:20px;padding:28px">
<h1 style="font-size:22px;margin:0 0 16px">${esc(title)}</h1>
${lines.map((l) => `<p style="font-size:15px;line-height:1.6;color:#5b6283;margin:0 0 12px">${esc(l)}</p>`).join("")}
${button ? `<p style="margin:24px 0 8px"><a href="${esc(button.href)}" style="display:inline-block;background:#252959;color:#fbf6ec;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:999px">${esc(button.label)}</a></p>` : ""}
</div>
<p style="font-size:12px;color:#5b6283;margin-top:20px">${esc(site.legalName)}, ${esc(site.address.street)}, ${site.address.postal} ${site.address.city} · tel. ${esc(site.phones[0])} · ${esc(site.email)}</p>
</div></body></html>`;
  return { text, html };
}

export async function sendMail(m: Mail) {
  const t = smtp();
  if (t) {
    await t.sendMail({ from: process.env.MAIL_FROM ?? `${site.fullName} <${site.email}>`, replyTo: site.email, ...m });
    return;
  }
  const dir = dataPath("mail-outbox");
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${m.to.replace(/[^a-z0-9]+/gi, "_")}`;
  await writeFile(path.join(dir, name + ".txt"), `Do: ${m.to}\nTemat: ${m.subject}\n\n${m.text}`);
  if (m.html) await writeFile(path.join(dir, name + ".html"), m.html);
}

/**
 * Bazowy adres do linkow w mailach.
 * 1. SITE_URL (np. https://sklepgrazka-wroclaw.pl) - ale localhost tylko w trybie dev,
 * 2. na Vercelu: adres projektu nadany przez Vercel (VERCEL_PROJECT_PRODUCTION_URL, ustawiany automatycznie),
 * 3. adres sklepu z lib/site.ts.
 * Nie bierzemy adresu z naglowka Host zapytania - ktos moglby podstawic swoja domene w linku resetu hasla.
 */
export function siteUrl() {
  const env = process.env.SITE_URL?.trim();
  const local = !!env && /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(env);
  if (env && (!local || process.env.NODE_ENV !== "production")) return env.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return "https://" + vercel.replace(/\/$/, "");
  return site.url.replace(/\/$/, "");
}
