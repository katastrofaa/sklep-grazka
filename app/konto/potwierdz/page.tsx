import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "../auth-shell";
import { ConfirmForm } from "./form";

export const metadata: Metadata = { title: "Potwierdź adres e-mail", robots: { index: false } };

export default function ConfirmPage() {
  return (
    <AuthShell title="Potwierdź adres e-mail" lead="Jeszcze jedno kliknięcie i konto jest gotowe.">
      <Suspense>
        <ConfirmForm />
      </Suspense>
    </AuthShell>
  );
}
