"use client";

import { useSearchParams } from "next/navigation";
import { ActionForm, Field } from "@/components/action-form";
import { setNewPassword } from "../../actions";

export function NewPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  return (
    <ActionForm action={setNewPassword} submit="Zapisz hasło">
      <input type="hidden" name="token" value={token} />
      <Field label="Nowe hasło (min. 8 znaków)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Field label="Powtórz hasło" name="password2" type="password" autoComplete="new-password" minLength={8} required />
    </ActionForm>
  );
}
