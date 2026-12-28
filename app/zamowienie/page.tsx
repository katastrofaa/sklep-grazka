import type { Metadata } from "next";
import { Checkout } from "./checkout";

export const metadata: Metadata = { title: "Zamówienie", robots: { index: false } };

export default function OrderPage() {
  return (
    <div className="container-x pt-4">
      <h1 className="h-display text-4xl text-navy sm:text-5xl">Zamówienie</h1>
      <p className="mt-2 text-muted">Kilka kroków i gotowe. Pola z gwiazdką są wymagane.</p>
      <div className="mt-8">
        <Checkout />
      </div>
    </div>
  );
}
