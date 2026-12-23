"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { BillDraft, ShopConfig } from "@/lib/types";
import { formatINR, toDateInput } from "@/lib/format";
import { Button, Field, Note, Slip, inputClass } from "@/components/ui";
import { EyeIcon, PlusIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";

interface Row {
  key: number;
  /** True only for a row the user just added, so only that one animates. */
  fresh?: boolean;
  particulars: string;
  rate: string;
  kg: string;
  /** Blank means "work it out from rate x kg". */
  amount: string;
}

let rowKey = 0;
const blankRow = (fresh = false): Row => ({
  key: rowKey++,
  particulars: "",
  rate: "",
  kg: "",
  amount: "",
  fresh,
});

const computedOf = (row: Row) => (Number(row.rate) || 0) * (Number(row.kg) || 0);

/** The amount actually used for a row: an explicit entry wins over rate x kg. */
function rowAmount(row: Row): number {
  if (row.amount.trim() !== "") return Number(row.amount) || 0;
  return computedOf(row);
}

export function BillForm({ config }: { config: ShopConfig | null }) {
  const router = useRouter();

  const [date, setDate] = useState(toDateInput());
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<Row[]>(() => [blankRow(), blankRow(), blankRow()]);

  const [busy, setBusy] = useState<null | "save" | "send" | "preview">(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const lastAmountRef = useRef<HTMLInputElement>(null);

  // A blob URL outlives the component unless it is handed back.
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const filledRows = useMemo(
    () => rows.filter((r) => r.particulars.trim() !== "" || rowAmount(r) > 0),
    [rows]
  );
  const total = useMemo(() => filledRows.reduce((sum, r) => sum + rowAmount(r), 0), [filledRows]);

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function addRow() {
    setRows((prev) => [...prev, blankRow(true)]);
    requestAnimationFrame(() => lastAmountRef.current?.focus());
  }

  function removeRow(key: number) {
    setRows((prev) => (prev.length === 1 ? [blankRow()] : prev.filter((r) => r.key !== key)));
  }

  function buildDraft(): BillDraft {
    return {
      date,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes.trim(),
      items: filledRows.map((r) => ({
        particulars: r.particulars.trim() || "-",
        rate: Number(r.rate) || 0,
        kg: Number(r.kg) || 0,
        ...(r.amount.trim() !== "" ? { amount: Number(r.amount) || 0 } : {}),
      })),
    };
  }

  function validate(): string | null {
    if (filledRows.length === 0) return "Add at least one row before saving.";
    if (filledRows.some((r) => r.particulars.trim() === "")) {
      return "Every row needs something in Particulars.";
    }
    return null;
  }

  async function handlePreview() {
    const problem = validate();
    if (problem) return setError(problem);

    setError(null);
    setBusy("preview");
    try {
      const blob = await api.previewImage(buildDraft());
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not render the preview.");
    } finally {
      setBusy(null);
    }
  }

  async function handleSubmit(alsoSend: boolean) {
    const problem = validate();
    if (problem) return setError(problem);
    if (alsoSend && !customerPhone.trim()) {
      return setError("Enter the customer's WhatsApp number before sending.");
    }

    setError(null);
    setBusy(alsoSend ? "send" : "save");
    try {
      const bill = await api.createBill(buildDraft());

      if (alsoSend) {
        try {
          await api.sendBill(bill.id);
        } catch {
          // The bill is saved and numbered either way. The backend records why
          // the send failed on the bill itself, so the detail page shows it.
        }
      }

      router.push(`/bills/${bill.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the bill.");
      setBusy(null);
    }
  }

  const whatsappReady = config?.whatsapp.configured ?? false;
  const rowCount = filledRows.length;

  return (
    <div className="space-y-4">
      {config && !whatsappReady && (
        <Note tone="warn" title="WhatsApp sending is not switched on yet">
          Bills still save and keep their number. To send them, set{" "}
          <code className="font-mono text-xs">{config.whatsapp.missing.join(" and ")}</code> in the
          backend environment.
        </Note>
      )}

      {error && <Note tone="bad">{error}</Note>}

      <Slip title="Bill details">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date" htmlFor="bill-date">
            <input
              id="bill-date"
              type="date"
              className={`${inputClass} figures`}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field label="Customer" htmlFor="bill-customer">
            <input
              id="bill-customer"
              className={inputClass}
              placeholder="K. N. Traders"
              autoComplete="off"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </Field>
          <Field
            label="WhatsApp number"
            htmlFor="bill-phone"
            hint={`10 digits is enough - +${config?.whatsapp.defaultCountryCode ?? "91"} is added for you.`}
          >
            <input
              id="bill-phone"
              className={`${inputClass} figures`}
              inputMode="tel"
              autoComplete="off"
              placeholder="98430 81895"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </Field>
        </div>
      </Slip>

      <Slip title="Items" bare>
        {/* Column headings, desktop only. Each field is labelled inline on a phone. */}
        <div className="hidden sm:grid grid-cols-12 gap-2 px-5 pt-3.5 pb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
          <div className="col-span-2">Rate</div>
          <div className="col-span-5">Particulars</div>
          <div className="col-span-2">K.g</div>
          <div className="col-span-2 text-right">Amount</div>
          <div className="col-span-1" />
        </div>

        <div className="px-4 sm:px-5 pb-4 pt-3 sm:pt-0 space-y-3 sm:space-y-1.5">
          {rows.map((row, index) => {
            const computed = computedOf(row);
            const isLast = index === rows.length - 1;
            // An amount typed by hand that disagrees with rate x kg is worth
            // flagging, and flagging in a way that does not rely on colour.
            const overridden =
              row.amount.trim() !== "" && computed > 0 && Number(row.amount) !== computed;

            return (
              <div
                key={row.key}
                className={`grid grid-cols-12 gap-2 items-start rounded-slip border border-rule p-3 sm:border-0 sm:p-0 ${
                  row.fresh ? "animate-slip-in" : ""
                }`}
              >
                <div className="col-span-4 sm:col-span-2">
                  <span className="sm:hidden block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3 mb-1">
                    Rate
                  </span>
                  <input
                    className={`${inputClass} figures`}
                    inputMode="decimal"
                    aria-label={`Rate, row ${index + 1}`}
                    placeholder="60"
                    value={row.rate}
                    onChange={(e) => updateRow(row.key, { rate: e.target.value })}
                  />
                </div>

                <div className="col-span-8 sm:col-span-5">
                  <span className="sm:hidden block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3 mb-1">
                    Particulars
                  </span>
                  <input
                    className={inputClass}
                    aria-label={`Particulars, row ${index + 1}`}
                    placeholder="Tomato"
                    autoComplete="off"
                    value={row.particulars}
                    onChange={(e) => updateRow(row.key, { particulars: e.target.value })}
                  />
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <span className="sm:hidden block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3 mb-1">
                    K.g
                  </span>
                  <input
                    className={`${inputClass} figures`}
                    inputMode="decimal"
                    aria-label={`Kilograms, row ${index + 1}`}
                    placeholder="164"
                    value={row.kg}
                    onChange={(e) => updateRow(row.key, { kg: e.target.value })}
                  />
                </div>

                <div className="col-span-6 sm:col-span-2">
                  <span className="sm:hidden block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3 mb-1">
                    Amount
                  </span>
                  <input
                    ref={isLast ? lastAmountRef : undefined}
                    className={`${inputClass} figures text-right font-semibold`}
                    inputMode="decimal"
                    aria-label={`Amount, row ${index + 1}`}
                    placeholder={computed ? formatINR(computed) : "0"}
                    value={row.amount}
                    onChange={(e) => updateRow(row.key, { amount: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (isLast) addRow();
                      }
                    }}
                  />
                  {overridden && (
                    <p className="mt-1 text-right text-[0.6875rem] text-ink-3 figures">
                      set &middot; rate x kg = {formatINR(computed)}
                    </p>
                  )}
                </div>

                {/* On a phone the other cells carry a label above the input, so this
                    one is pushed down to sit on the same line as the fields. */}
                <div className="col-span-2 sm:col-span-1 flex justify-end sm:justify-center mt-[1.1875rem] sm:mt-0">
                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    aria-label={`Remove row ${index + 1}`}
                    className="size-11 grid place-items-center rounded-slip text-ink-3 transition-colors duration-150 hover:bg-bad-tint hover:text-bad"
                  >
                    <TrashIcon size={18} />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pt-1">
            <Button type="button" variant="secondary" size="sm" onClick={addRow} icon={<PlusIcon size={16} />}>
              Add row
            </Button>
          </div>
        </div>
      </Slip>

      <Slip title="Note" description="Printed under the items. Optional.">
        <input
          className={inputClass}
          placeholder="Payment due in 7 days."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Slip>

      {previewUrl && (
        <Slip title="Preview" description="Exactly what the customer receives.">
          {/* A blob URL of our own rendering - next/image would add nothing here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Preview of the bill"
            className="w-full max-w-xl mx-auto rounded-slip border border-rule"
          />
        </Slip>
      )}

      {/*
        The foot rule. The running total sits under a double rule - the mark an
        accountant puts beneath a final sum - and stays within thumb reach at
        the bottom of the screen while rows are being typed.
      */}
      <div className="sticky bottom-0 -mx-4 sm:-mx-6 px-4 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-paper/95 backdrop-blur-sm rule-double z-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
              Total
            </span>
            <span className="block text-xs text-ink-3 mt-0.5 figures">
              {rowCount} {rowCount === 1 ? "item" : "items"}
            </span>
          </div>
          <span className="text-[2rem] leading-none font-bold tracking-[-0.03em] text-ink figures tabular-nums">
            &#8377;&nbsp;{formatINR(total)}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <Button
            variant="send"
            size="lg"
            className="flex-1"
            onClick={() => handleSubmit(true)}
            disabled={busy !== null}
            loading={busy === "send"}
            icon={busy === "send" ? undefined : <WhatsAppIcon size={18} />}
          >
            Send
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handleSubmit(false)}
            disabled={busy !== null}
            loading={busy === "save"}
          >
            Save
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={handlePreview}
            disabled={busy !== null}
            loading={busy === "preview"}
            aria-label="Preview the bill"
            icon={busy === "preview" ? undefined : <EyeIcon size={18} />}
          />
        </div>
      </div>
    </div>
  );
}
