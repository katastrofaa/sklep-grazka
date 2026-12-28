"use client";

import { useEffect, useState } from "react";

/** Rok w stopce: w prerenderze rok budowania, w przegladarce biezacy (cacheComponents nie pozwala na new Date() przy renderze). */
export function Year({ fallback = 2026 }: { fallback?: number }) {
  const [y, setY] = useState(fallback);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- rok znany dopiero w przegladarce
  useEffect(() => setY(new Date().getFullYear()), []);
  return <span>{y}</span>;
}
