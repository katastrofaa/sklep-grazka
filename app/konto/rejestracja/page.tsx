import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, Field } from "@/components/action-form";
import { AuthShell } from "../auth-shell";
import { register } from "../actions";

export const metadata: Metadata = { title: "Załóż konto", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell title="Załóż konto" lead="Zajmie to minutę. Wcześniejsze zamówienia na ten adres e-mail pojawią się w koncie po jego potwierdzeniu.">
      <ActionForm action={register} submit="Załóż konto">
        <Field label="Imię i nazwisko *" name="name" autoComplete="name" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="E-mail *" name="email" type="email" autoComplete="email" required />
          <Field label="Telefon" name="phone" type="tel" autoComplete="tel" />
        </div>
        <Field label="Hasło * (min. 8 znaków)" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <label className="flex gap-3 text-sm text-muted">
          <input type="checkbox" name="terms" required className="mt-0.5 h-5 w-5 shrink-0 accent-blue" />
          <span>
            Akceptuję <Link href="/regulamin" target="_blank" className="text-blue underline">regulamin</Link> i znam <Link href="/polityka-prywatnosci" target="_blank" className="text-blue underline">politykę prywatności</Link>. *
          </span>
        </label>
      </ActionForm>
      <p className="mt-6 border-t border-navy/8 pt-5 text-sm text-muted">
        Masz już konto? <Link href="/konto/logowanie" className="font-semibold text-blue underline">Zaloguj się</Link>
      </p>
    </AuthShell>
  );
}
