"use client";

import { AnimatePresence, motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/konto/actions";

/**
 * Formularz oparty o Server Action: blokuje przycisk w trakcie i pokazuje blad albo potwierdzenie.
 * Wysylka przez onSubmit (a nie action=) - po bledzie wpisane dane zostaja w polach.
 */
export function ActionForm({
  action,
  submit,
  children,
  className = "grid gap-4",
  danger,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  submit: string;
  children: React.ReactNode;
  className?: string;
  danger?: boolean;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <AnimatePresence mode="wait">
        {state?.error && (
          <motion.p key="e" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="rounded-2xl bg-navy px-4 py-3 text-sm text-cream-50">
            {state.error}
          </motion.p>
        )}
        {state?.ok && (
          <motion.p key="o" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="rounded-2xl bg-blue-100 px-4 py-3 text-sm font-medium text-navy">
            {state.ok}
          </motion.p>
        )}
      </AnimatePresence>
      <button disabled={pending} className={`${danger ? "btn border border-navy/20 text-navy hover:bg-navy hover:text-cream-50" : "btn-primary"} justify-self-start`}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} {submit}
      </button>
    </form>
  );
}

export function Field({ label, ...p }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={p.hidden ? "hidden" : undefined}>
      <span className="label">{label}</span>
      <input {...p} className="field" />
    </label>
  );
}
