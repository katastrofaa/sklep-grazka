import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/action-form";
import { AuthShell } from "../auth-shell";
import { requestReset } from "../actions";

export const metadata: Metadata = { title: "Nie pamiętasz hasła?", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Nowe hasło" lead="Podaj adres e-mail konta – wyślemy link do ustawienia nowego hasła.">
      <ActionForm action={requestReset} submit="Wyślij link">
        <Field label="E-mail" name="email" type="email" autoComplete="email" required />
      </ActionForm>
    </AuthShell>
  );
}
