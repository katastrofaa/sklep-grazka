"use client";

import { useState } from "react";
import { ActionForm, Field } from "@/components/action-form";
import { Select } from "@/components/select";
import { STATUS, STATUSES, type OrderStatus } from "@/lib/order-status";
import { changeOrder } from "../actions";

export function ChangeForm(p: { number: string; status: OrderStatus; carrier: string | null; tracking: string | null; shippingId: string; email: string; note?: string }) {
  const [status, setStatus] = useState<OrderStatus>(p.status);
  const [carrier, setCarrier] = useState(p.carrier ?? (p.shippingId === "odbior" ? "inny" : "inpost"));
  const needsTracking = p.shippingId !== "odbior";
  return (
    <div className="card p-6 sm:p-8">
      {p.note && (
        <p className="mb-5 rounded-2xl bg-cream px-4 py-3 text-sm text-navy">
          <strong>Uwagi klienta:</strong> {p.note}
        </p>
      )}
      <ActionForm action={changeOrder} submit="Zapisz" className="grid gap-4">
        <input type="hidden" name="number" value={p.number} />
        <input type="hidden" name="status" value={status} />
        <input type="hidden" name="carrier" value={carrier} />
        <div className="grid gap-4 md:grid-cols-[220px_160px_1fr]">
          <div>
            <span className="label">Status</span>
            <Select value={status} onChange={setStatus} label="Status" options={STATUSES.map((s) => ({ value: s, label: STATUS[s].label }))} />
          </div>
          {needsTracking && (
            <>
              <div>
                <span className="label">Przewoźnik</span>
                <Select value={carrier} onChange={setCarrier} label="Przewoźnik" options={[{ value: "inpost", label: "InPost" }, { value: "dpd", label: "DPD" }, { value: "inny", label: "Inny" }]} />
              </div>
              <Field label="Numer przesyłki (z etykiety)" name="tracking" defaultValue={p.tracking ?? ""} placeholder="np. 520000012345678901234567" />
            </>
          )}
        </div>
        <label>
          <span className="label">Wiadomość dla klienta (opcjonalnie, widoczna w zamówieniu i w mailu)</span>
          <textarea name="note" rows={2} maxLength={500} className="field max-h-40 min-h-16 resize-y" />
        </label>
        <label className="flex items-center gap-3 text-sm text-muted">
          <input type="checkbox" name="notify" defaultChecked className="h-5 w-5 accent-blue" />
          Wyślij mail do klienta ({p.email}) przy zmianie statusu
        </label>
      </ActionForm>
    </div>
  );
}
