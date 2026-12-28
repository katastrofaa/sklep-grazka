import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { Suspense } from "react";
import { OrderDetails } from "@/components/order-details";
import { PageHero } from "@/components/page-hero";
import { checkOrderSig } from "@/lib/guest-link";
import { eventsOf, getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Status zamówienia", robots: { index: false } };

export default function GuestOrderPage({ params, searchParams }: PageProps<"/sledzenie/[number]">) {
  return (
    <>
      <PageHero title="Status zamówienia" crumbs={[{ href: "/sledzenie", label: "Śledzenie" }]} />
      <section className="container-x">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <Order params={params} searchParams={searchParams} />
        </Suspense>
        <p className="mt-8 text-sm text-muted">
          Chcesz mieć wszystkie zamówienia w jednym miejscu? <Link href="/konto/rejestracja" className="font-semibold text-blue underline">Załóż konto</Link> na ten sam adres e-mail.
        </p>
      </section>
    </>
  );
}

async function Order({ params, searchParams }: Pick<PageProps<"/sledzenie/[number]">, "params" | "searchParams">) {
  const { number } = await params;
  const k = (await searchParams).k;
  await io();
  // podpisany link z maila albo z formularza sledzenia (numer + e-mail)
  if (!checkOrderSig(number, typeof k === "string" ? k : null)) notFound();
  const o = await getOrder(number);
  if (!o) notFound();
  return <OrderDetails o={o} events={await eventsOf(o.number)} />;
}
