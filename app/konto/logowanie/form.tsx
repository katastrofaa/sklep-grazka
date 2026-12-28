"use client";

import { useSearchParams } from "next/navigation";
import { ActionForm, Field } from "@/components/action-form";
import { login } from "../actions";

export function LoginForm() {
  const q = useSearchParams();
  const next = q.get("dalej") ?? "/konto";
  const notice = q.get("potwierdz")
    ? "Konto założone! Wysłaliśmy link na Twój adres e-mail – kliknij go, żeby potwierdzić adres i zalogować się. Sprawdź też folder Spam."
    : q.get("link") === "wygasl"
      ? "Link wygasł albo był już użyty. Zaloguj się – jeśli adres nie jest potwierdzony, wyślemy nowy link."
      : null;
  return (
    <ActionForm action={login} submit="Zaloguj się">
      {notice && <p role="status" className="rounded-2xl bg-blue-100 px-4 py-3 text-sm font-medium text-navy">{notice}</p>}
      <input type="hidden" name="next" value={next} />
      <Field label="E-mail" name="email" type="email" autoComplete="email" required />
      <Field label="Hasło" name="password" type="password" autoComplete="current-password" required />
    </ActionForm>
  );
}
