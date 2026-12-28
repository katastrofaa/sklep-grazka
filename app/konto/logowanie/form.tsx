"use client";

import { useSearchParams } from "next/navigation";
import { ActionForm, Field } from "@/components/action-form";
import { login } from "../actions";

export function LoginForm() {
  const next = useSearchParams().get("dalej") ?? "/konto";
  return (
    <ActionForm action={login} submit="Zaloguj się">
      <input type="hidden" name="next" value={next} />
      <Field label="E-mail" name="email" type="email" autoComplete="email" required />
      <Field label="Hasło" name="password" type="password" autoComplete="current-password" required />
    </ActionForm>
  );
}
