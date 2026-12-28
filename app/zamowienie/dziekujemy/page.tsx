import type { Metadata } from "next";
import { Suspense } from "react";
import { Thanks } from "./thanks";

export const metadata: Metadata = { title: "Dziękujemy za zamówienie", robots: { index: false } };

export default function ThanksPage() {
  return (
    <div className="container-x pt-8">
      <Suspense fallback={<div className="card mx-auto h-96 max-w-2xl animate-pulse" />}>
        <Thanks />
      </Suspense>
    </div>
  );
}
