import { PageHero } from "./page-hero";
import { site } from "@/lib/site";

/** Strona z tekstem prawnym; data obowiazywania z lib/site.ts (legalDate). */
export function Legal({ title, href, lead, children }: { title: string; href: string; lead?: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} lead={lead} crumbs={[{ href, label: title }]} />
      <section className="container-x">
        <div className="prose-g">
          {children}
          <p className="mt-10 border-t border-navy/10 pt-4 text-sm">Obowiązuje od {site.legalDate} r.</p>
        </div>
      </section>
    </>
  );
}
