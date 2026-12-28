"use client";

import { useSearchParams } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { confirmEmail } from "../actions";

export function ConfirmForm() {
  const token = useSearchParams().get("token") ?? "";
  return (
    <ActionForm action={confirmEmail} submit="Potwierdzam adres e-mail">
      <input type="hidden" name="token" value={token} />
      <p className="text-muted">Kliknij przycisk, aby potwierdzić adres. Od razu zalogujemy Cię do konta.</p>
    </ActionForm>
  );
}
