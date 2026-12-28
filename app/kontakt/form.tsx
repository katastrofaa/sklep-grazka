"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { site } from "@/lib/site";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    setState("busy");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        email: f.get("email"),
        phone: f.get("phone") || undefined,
        message: f.get("message"),
        consent: f.get("consent") === "on",
        website: f.get("website") || undefined,
      }),
    }).catch(() => null);
    if (!res?.ok) {
      setState("idle");
      setError((await res?.json().catch(() => null))?.error ?? "Nie udało się wysłać – zadzwoń do nas.");
      return;
    }
    setState("ok");
  }

  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <AnimatePresence mode="wait">
        {state === "ok" ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid min-h-96 place-items-center text-center">
            <div>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue text-white">
                <Check className="h-8 w-8" strokeWidth={3} />
              </motion.div>
              <h2 className="mt-5 font-display text-2xl font-bold text-navy">Dziękujemy za wiadomość!</h2>
              <p className="mt-2 text-muted">Odpowiemy najszybciej, jak to możliwe.</p>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} exit={{ opacity: 0 }} className="grid gap-4">
            <h2 className="font-display text-2xl font-bold text-navy">Formularz kontaktowy</h2>
            <label>
              <span className="label">Imię i nazwisko *</span>
              <input name="name" required autoComplete="name" className="field" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="label">E-mail *</span>
                <input name="email" type="email" required autoComplete="email" className="field" />
              </label>
              <label>
                <span className="label">Telefon</span>
                <input name="phone" type="tel" autoComplete="tel" className="field" />
              </label>
            </div>
            <label>
              <span className="label">Wiadomość *</span>
              <textarea name="message" required rows={6} maxLength={3000} className="field max-h-96 min-h-32 resize-y" />
            </label>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="flex gap-3 text-xs leading-relaxed text-muted">
              <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 shrink-0 accent-blue" />
              <span>
                Znam{" "}
                <Link href="/polityka-prywatnosci" className="text-blue underline">
                  Polityką prywatności
                </Link>{" "}
                serwisu sklepgrazka-wroclaw.pl oraz wyrażam zgodę na przetwarzanie przez {site.legalName}, {site.address.street.replace("ul. ", "")}, {site.address.city} {site.address.postal}, udostępnionych przeze mnie danych osobowych na zasadach opisanych w Polityce prywatności. Oświadczam, że są mi znane cele przetwarzania danych oraz moje uprawnienia. Zgodę można wycofać w dowolnym momencie, pisząc na {site.email}, bez wpływu na zgodność z prawem przetwarzania przed jej cofnięciem. *
              </span>
            </label>
            {error && (
              <p className="rounded-2xl bg-navy px-4 py-3 text-sm text-cream-50" role="alert">
                {error}
              </p>
            )}
            <button disabled={state === "busy"} className="btn-primary mt-2 justify-self-start">
              {state === "busy" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Wyślij wiadomość
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
