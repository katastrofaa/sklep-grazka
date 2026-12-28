import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "../../auth-shell";
import { NewPasswordForm } from "./form";

export const metadata: Metadata = { title: "Ustaw nowe hasło", robots: { index: false } };

export default function NewPasswordPage() {
  return (
    <AuthShell title="Ustaw nowe hasło" lead="Po zapisaniu zalogujemy Cię automatycznie, a inne urządzenia zostaną wylogowane.">
      <Suspense>
        <NewPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
