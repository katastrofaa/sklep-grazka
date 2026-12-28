import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Reveal, Words } from "./reveal";

/** Naglowek podstrony: okruszki, tytul wjezdzajacy slowami, opis. */
export function PageHero({ title, lead, crumbs = [] }: { title: string; lead?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-blue-100 blur-3xl" />
      <div className="container-x relative pt-6 pb-10 sm:pb-14">
        <nav className="flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="Okruszki">
          <Link href="/" className="hover:text-navy">Strona główna</Link>
          {crumbs.map((c) => (
            <span key={c.href} className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4" />
              <Link href={c.href} className="hover:text-navy">{c.label}</Link>
            </span>
          ))}
        </nav>
        <h1 className="h-display mt-5 max-w-4xl text-5xl leading-[1.03] text-navy sm:text-6xl">
          <Words text={title} />
        </h1>
        {lead && (
          <Reveal delay={0.2}>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">{lead}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
