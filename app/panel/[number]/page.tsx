import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetails } from "@/components/order-details";
import { PageHero } from "@/components/page-hero";
import { requireAdmin } from "@/lib/auth";
import { eventsOf, getOrder } from "@/lib/orders";
import { ChangeForm } from "./form";

export const metadata: Metadata = { title: "Zamówienie – panel", robots: { index: false } };

export default function PanelOrderPage({ params }: PageProps<"/panel/[number]">) {
  return (
    <>
      <PageHero title="Obsługa zamówienia" crumbs={[{ href: "/panel", label: "Panel" }]} />
      <section className="container-x">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <Order params={params} />
        </Suspense>
      </section>
    </>
  );
}

async function Order({ params }: { params: PageProps<"/panel/[number]">["params"] }) {
  await requireAdmin();
  const o = await getOrder((await params).number);
  if (!o) notFound();
  return (
    <div className="space-y-6">
      <ChangeForm number={o.number} status={o.liveStatus} carrier={o.carrier} tracking={o.tracking} shippingId={o.shipping.id} email={o.customer.email} note={o.note} />
      <OrderDetails o={o} events={await eventsOf(o.number)} />
    </div>
  );
}
