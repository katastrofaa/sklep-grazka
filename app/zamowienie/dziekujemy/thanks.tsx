"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, Package, Phone } from "lucide-react";
import { site, tel } from "@/lib/site";

export function Thanks() {
  const q = useSearchParams();
  const nr = q.get("nr") ?? "";
  const track = q.get("sledz") ?? "";
  const safeTrack = /^\/(konto\/zamowienia|sledzenie)\/GR-[\w-]+(\?k=[\w-]+)?$/.test(track) ? track : "";
  return (
    <div className="card mx-auto max-w-2xl p-8 text-center sm:p-12">
      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.5, duration: 0.8 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-blue text-white">
        <Check className="h-10 w-10" strokeWidth={3} />
      </motion.div>
      <h1 className="h-display mt-6 text-4xl text-navy">Dziękujemy za zamówienie!</h1>
      {nr && (
        <p className="mt-3 text-lg text-muted">
          Numer zamówienia: <strong className="text-navy">{nr}</strong>
        </p>
      )}
      <p className="mt-6 text-muted">Potwierdzenie wysłaliśmy e-mailem. O każdej zmianie statusu (wysyłka, gotowe do odbioru) też damy znać mailowo.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={tel(site.phones[0])} className="btn-ghost">
          <Phone className="h-4 w-4" /> {site.phones[0]}
        </a>
        {safeTrack && (
          <Link href={safeTrack} className="btn-primary">
            <Package className="h-4 w-4" /> Śledź zamówienie
          </Link>
        )}
        <Link href="/" className={safeTrack ? "btn-ghost" : "btn-primary"}>
          Wróć do sklepu
        </Link>
      </div>
    </div>
  );
}
