"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  checkPassword,
  consumeToken,
  createUser,
  currentUser,
  endOtherSessions,
  endSession,
  findByEmail,
  hashPassword,
  issueToken,
  requireUser,
  startSession,
  tooMany,
  verifyLogin,
} from "@/lib/auth";
import { run } from "@/lib/db";
import { guestPath } from "@/lib/guest-link";
import { layout, sendMail, siteUrl } from "@/lib/mail";
import { findForGuest } from "@/lib/orders";

export type FormState = { error?: string; ok?: string } | undefined;

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const password = z.string().min(8, "Hasło musi mieć co najmniej 8 znaków.").max(200);
/** Tylko sciezki w obrebie sklepu (bez przekierowan na inne strony). */
const safeNext = (s: string) => (s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/konto");

async function sendVerify(userId: string, email: string, name: string) {
  const token = await issueToken(userId, "verify", 48);
  const { text, html } = layout({
    title: `Witaj, ${name}!`,
    lines: ["Dziękujemy za założenie konta w sklepie Grażka.", "Potwierdź adres e-mail – wtedy w koncie zobaczysz też zamówienia złożone wcześniej na ten adres. Link działa 48 godzin."],
    button: { label: "Potwierdzam adres e-mail", href: `${siteUrl()}/konto/potwierdz?token=${token}` },
  });
  await sendMail({ to: email, subject: "Potwierdź adres e-mail – Sklep Grażka", text, html });
}

const Register = z.object({
  name: z.string().trim().min(3, "Podaj imię i nazwisko.").max(80),
  email: z.email("Podaj poprawny adres e-mail.").max(120),
  password,
  terms: z.literal("on", { error: "Zaakceptuj regulamin." }),
});

export async function register(_: FormState, f: FormData): Promise<FormState> {
  if (tooMany("reg:" + (await ip()), 5, 3_600_000)) return { error: "Za dużo prób. Spróbuj za godzinę." };
  const p = Register.safeParse({ name: str(f, "name"), email: str(f, "email"), password: String(f.get("password") ?? ""), terms: f.get("terms") });
  if (!p.success) return { error: p.error.issues[0]?.message };
  if (await findByEmail(p.data.email)) return { error: "Konto z tym adresem już istnieje. Zaloguj się albo zresetuj hasło." };
  const id = await createUser(p.data);
  await sendVerify(id, p.data.email.toLowerCase(), p.data.name).catch((e) => console.error("mail weryfikacji:", e));
  // logowanie dopiero po kliknieciu linku z maila
  redirect("/konto/logowanie?potwierdz=1");
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email").toLowerCase();
  if (tooMany("login:" + (await ip()), 20, 900_000) || tooMany("login:" + email, 8, 900_000)) return { error: "Za dużo prób logowania. Odczekaj 15 minut albo zresetuj hasło." };
  const u = await verifyLogin(email, String(f.get("password") ?? ""));
  if (!u) return { error: "Nieprawidłowy e-mail lub hasło." };
  if (!u.verified) {
    // nowy link najwyzej co 5 minut
    const fresh = !tooMany("verify:" + u.id, 1, 300_000);
    if (fresh) await sendVerify(u.id, u.email, u.name).catch((e) => console.error("mail weryfikacji:", e));
    return {
      error: `Najpierw potwierdź adres e-mail. Kliknij link, który wysłaliśmy na ${u.email}${fresh ? " (właśnie wysłaliśmy nowy)" : ""}. Sprawdź też folder Spam.`,
    };
  }
  await startSession(u.id);
  redirect(safeNext(str(f, "next")));
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function requestReset(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email").toLowerCase();
  const done = { ok: "Jeśli konto z tym adresem istnieje, wysłaliśmy link do ustawienia nowego hasła. Link działa 1 godzinę." };
  if (!z.email().safeParse(email).success) return { error: "Podaj poprawny adres e-mail." };
  if (tooMany("reset:" + (await ip()), 5, 3_600_000) || tooMany("reset:" + email, 3, 3_600_000)) return done;
  const row = await findByEmail(email);
  if (row) {
    const token = await issueToken(row.id, "reset", 1);
    const { text, html } = layout({
      title: "Nowe hasło do konta",
      lines: ["Ktoś (mamy nadzieję, że Ty) poprosił o zmianę hasła do konta w sklepie Grażka.", "Jeśli to nie Ty – zignoruj tę wiadomość, hasło się nie zmieni."],
      button: { label: "Ustaw nowe hasło", href: `${siteUrl()}/konto/haslo/nowe?token=${token}` },
    });
    await sendMail({ to: row.email, subject: "Ustaw nowe hasło – Sklep Grażka", text, html }).catch((e) => console.error("mail resetu:", e));
  }
  return done;
}

export async function setNewPassword(_: FormState, f: FormData): Promise<FormState> {
  const p = password.safeParse(String(f.get("password") ?? ""));
  if (!p.success) return { error: p.error.issues[0]?.message };
  if (f.get("password") !== f.get("password2")) return { error: "Hasła nie są takie same." };
  const userId = await consumeToken(str(f, "token"), "reset");
  if (!userId) return { error: "Link wygasł albo był już użyty. Poproś o nowy." };
  await run("UPDATE users SET pass_hash = ?, verified_at = COALESCE(verified_at, ?) WHERE id = ?", [await hashPassword(p.data), Date.now(), userId]);
  // link z maila potwierdza tez adres - podpinamy zamowienia zlozone bez konta
  await run("UPDATE orders SET user_id = ? WHERE user_id IS NULL AND email = (SELECT email FROM users WHERE id = ?)", [userId, userId]);
  await run("DELETE FROM sessions WHERE user_id = ?", [userId]);
  await startSession(userId);
  redirect("/konto?haslo=1");
}

const Profile = z.object({
  name: z.string().trim().min(3, "Podaj imię i nazwisko.").max(80),
  phone: z.union([z.literal(""), z.string().trim().regex(/^[+\d][\d\s-]{8,16}$/, "Podaj poprawny numer telefonu.")]),
  street: z.string().trim().max(100),
  postal: z.union([z.literal(""), z.string().trim().regex(/^\d{2}-\d{3}$/, "Kod pocztowy w formacie 00-000.")]),
  city: z.string().trim().max(60),
  locker: z.union([z.literal(""), z.string().trim().regex(/^[A-Z]{3}\d{2,3}[A-Z]{0,2}$/i, "Kod Paczkomatu, np. WRO123M.")]),
  company: z.string().trim().max(120),
  nip: z.union([z.literal(""), z.string().trim().regex(/^\d{10}$/, "NIP: 10 cyfr.")]),
});

export async function saveProfile(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = Profile.safeParse(Object.fromEntries(["name", "phone", "street", "postal", "city", "locker", "company", "nip"].map((k) => [k, str(f, k).replace(k === "nip" ? /[\s-]/g : /^$/, "")])));
  if (!p.success) return { error: p.error.issues[0]?.message };
  const { name, phone, ...address } = p.data;
  await run("UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?", [name, phone, JSON.stringify({ ...address, locker: address.locker.toUpperCase() }), u.id]);
  return { ok: "Zapisano. Dane uzupełnią się same przy następnym zamówieniu." };
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser();
  const row = (await findByEmail(u.email))!;
  if (!(await checkPassword(String(f.get("current") ?? ""), row.pass_hash))) return { error: "Obecne hasło jest nieprawidłowe." };
  const p = password.safeParse(String(f.get("password") ?? ""));
  if (!p.success) return { error: p.error.issues[0]?.message };
  await run("UPDATE users SET pass_hash = ? WHERE id = ?", [await hashPassword(p.data), u.id]);
  await endOtherSessions(u.id);
  return { ok: "Hasło zmienione. Wylogowaliśmy Cię z innych urządzeń." };
}

export async function deleteAccount(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser();
  const row = (await findByEmail(u.email))!;
  if (!(await checkPassword(String(f.get("password") ?? ""), row.pass_hash))) return { error: "Nieprawidłowe hasło." };
  // zamowienia zostaja (obowiazek ksiegowy), ale bez powiazania z kontem
  await run("UPDATE orders SET user_id = NULL WHERE user_id = ?", [u.id]);
  await run("DELETE FROM sessions WHERE user_id = ?", [u.id]);
  await run("DELETE FROM tokens WHERE user_id = ?", [u.id]);
  await run("DELETE FROM users WHERE id = ?", [u.id]);
  await endSession();
  redirect("/?konto-usuniete=1");
}

export async function trackGuest(_: FormState, f: FormData): Promise<FormState> {
  if (tooMany("track:" + (await ip()), 15, 600_000)) return { error: "Za dużo prób. Spróbuj za kilka minut." };
  const o = await findForGuest(str(f, "number"), str(f, "email"));
  if (!o) return { error: "Nie znaleźliśmy zamówienia o tym numerze i adresie e-mail." };
  redirect(guestPath(o.number));
}

/** Dla formularza zamowienia - zalogowany klient dostaje swoje dane. */
export async function me() {
  const u = await currentUser();
  return u ? { name: u.name, email: u.email, phone: u.phone, address: u.address } : null;
}

/**
 * Potwierdzenie e-maila przyciskiem (nie samym otwarciem linku): skanery poczty (Gmail, antywirusy)
 * otwieraja linki z maili, ale nie wysylaja formularzy - wiec nie zuzyja linku za klienta.
 */
export async function confirmEmail(_: FormState, f: FormData): Promise<FormState> {
  const userId = await consumeToken(str(f, "token"), "verify");
  if (!userId) {
    const u = await currentUser();
    if (u) redirect("/konto"); // juz potwierdzone i zalogowane (np. drugi klik)
    return { error: "Link wygasł albo był już użyty. Spróbuj się zalogować – jeśli adres nie jest potwierdzony, wyślemy nowy link." };
  }
  await run("UPDATE users SET verified_at = ? WHERE id = ? AND verified_at IS NULL", [Date.now(), userId]);
  await run("DELETE FROM tokens WHERE user_id = ? AND kind = ?", [userId, "verify"]);
  // podpinamy zamowienia zlozone wczesniej bez konta na ten adres
  await run("UPDATE orders SET user_id = ? WHERE user_id IS NULL AND email = (SELECT email FROM users WHERE id = ?)", [userId, userId]);
  await startSession(userId);
  redirect("/konto?potwierdzono=1");
}
