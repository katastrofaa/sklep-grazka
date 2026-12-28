import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetails } from "@/components/order-details";
import { PageHero } from "@/components/page-hero";
import { requireUser } from "@/lib/auth";
import { canSee, eventsOf, getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Zamówienie", robots: { index: false } };

export default function AccountOrderPage({ params }: PageProps<"/konto/zamowienia/[number]">) {
  return (
    <>
      <PageHero title="Szczegóły zamówienia" crumbs={[{ href: "/konto", label: "Konto" }]} />
      <section className="container-x">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <Order params={params} />
        </Suspense>
      </section>
    </>
  );
}

async function Order({ params }: { params: PageProps<"/konto/zamowienia/[number]">["params"] }) {
  const u = await requireUser();
  const o = await getOrder((await params).number);
  if (!o || !canSee(u, o)) notFound();
  return <OrderDetails o={o} events={await eventsOf(o.number)} />;
}
