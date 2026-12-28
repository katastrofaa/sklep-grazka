import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "../auth-shell";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Logowanie", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell title="Zaloguj się" lead="Sprawdź swoje zamówienia i śledź paczki.">
      <Suspense>
        <LoginForm />
      </Suspense>
      <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-navy/8 pt-5 text-sm">
        <Link href="/konto/haslo" className="text-blue underline">Nie pamiętasz hasła?</Link>
        <span className="text-muted">
          Nie masz konta? <Link href="/konto/rejestracja" className="font-semibold text-blue underline">Załóż konto</Link>
        </span>
      </div>
    </AuthShell>
  );
}
