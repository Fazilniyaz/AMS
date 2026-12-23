"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { Bill } from "@/lib/types";
import { formatDate, formatDateTime, formatINR, formatQty } from "@/lib/format";
import { Button, Field, Note, Skeleton, Slip, StatusPill, inputClass } from "@/components/ui";
import {
  ArrowLeftIcon,
  DownloadIcon,
  PlusIcon,
  RetryIcon,
  WhatsAppIcon,
} from "@/components/icons";

export function BillDetailScreen({ id }: { id: string }) {
  const [bill, setBill] = useState<Bill | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [justSent, setJustSent] = useState(false);

  // The first setState happens after an await, so nothing runs synchronously
  // inside the effect, and a response for a previous id is discarded.
  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        const data = await api.getBill(id);
        if (cancelled) return;
        setBill(data);
        setPhone(data.customerPhone || "");
        setLoadError(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) return;
        setLoadError(err instanceof ApiError ? err.message : "Could not load this bill.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  /**
   * The rendered PNG sits behind the same session as everything else, and an
   * <img src> cannot carry an Authorization header - so it is fetched and
   * handed to the tag as a blob URL instead.
   */
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    let created: string | null = null;

    (async () => {
      try {
        const blob = await api.billImage(id);
        if (cancelled) return;
        created = URL.createObjectURL(blob);
        setImageUrl(created);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) return;
        setImageError(err instanceof ApiError ? err.message : "Could not render the bill image.");
      }
    })();

    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [id]);

  async function handleSend() {
    if (!bill) return;
    setSending(true);
    setSendError(null);
    setJustSent(false);
    try {
      const res = await api.sendBill(bill.id, phone.trim() || undefined);
      setBill(res.bill);
      setJustSent(true);
    } catch (err) {
      setSendError(err instanceof ApiError ? err.message : "Sending failed.");
      // Reload so the stored failure and attempt count stay in step with the UI.
      try {
        setBill(await api.getBill(bill.id));
      } catch {
        /* keep what is on screen */
      }
    } finally {
      setSending(false);
    }
  }

  if (loading) return <BillDetailSkeleton />;

  if (loadError || !bill) {
    return (
      <div className="space-y-4">
        <Note tone="bad">{loadError ?? "Bill not found."}</Note>
        <Link href="/bills">
          <Button variant="secondary" icon={<ArrowLeftIcon size={17} />}>
            Back to history
          </Button>
        </Link>
      </div>
    );
  }

  const failed = bill.whatsapp.status === "failed";
  const sent = bill.whatsapp.status === "sent";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/bills"
            className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink transition-colors duration-150"
          >
            <ArrowLeftIcon size={16} />
            History
          </Link>
          <div className="flex items-center gap-2.5 mt-1.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] figures">
              Bill #{bill.billNo}
            </h1>
            <StatusPill status={bill.whatsapp.status} />
          </div>
          <p className="text-sm text-ink-3 mt-1 figures">
            {formatDate(bill.date)}
            {bill.customerName ? ` \u00b7 ${bill.customerName}` : ""}
          </p>
        </div>
        <Link href="/">
          <Button variant="secondary" icon={<PlusIcon size={17} />}>
            New bill
          </Button>
        </Link>
      </div>

      {justSent && !sendError && (
        <Note tone="ok" title="Sent on WhatsApp">
          Delivered to {bill.customerPhone}
          {bill.whatsapp.sentAt ? ` at ${formatDateTime(bill.whatsapp.sentAt)}` : ""}.
        </Note>
      )}

      {(sendError || (failed && !justSent)) && (
        <Note tone="bad" title="WhatsApp could not deliver this bill">
          {sendError || bill.whatsapp.error}
        </Note>
      )}

      <div className="grid gap-4 lg:grid-cols-5 lg:items-start">
        <div className="lg:col-span-3">
          <Slip title="What the customer gets">
            {imageError ? (
              <Note tone="bad">{imageError}</Note>
            ) : imageUrl ? (
              <>
                {/* Our own rendering, already in hand as a blob. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={`Bill number ${bill.billNo}`}
                  className="w-full rounded-slip border border-rule animate-slip-in"
                />
                <div className="mt-3">
                  <a href={imageUrl} download={`bill-${bill.billNo}.png`}>
                    <Button variant="secondary" size="sm" icon={<DownloadIcon size={16} />}>
                      Download
                    </Button>
                  </a>
                </div>
              </>
            ) : (
              <Skeleton className="w-full aspect-[1080/1400] rounded-slip" />
            )}
          </Slip>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Slip title={sent ? "Send again" : "Send on WhatsApp"}>
            <div className="space-y-4">
              <Field
                label="WhatsApp number"
                htmlFor="send-phone"
                hint="Correct it here if the bill has the wrong number."
              >
                <input
                  id="send-phone"
                  className={`${inputClass} figures`}
                  inputMode="tel"
                  placeholder="98430 81895"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Field>

              <Button
                variant={sent ? "secondary" : "send"}
                size="lg"
                onClick={handleSend}
                loading={sending}
                className="w-full"
                icon={
                  sending ? undefined : sent ? <RetryIcon size={18} /> : <WhatsAppIcon size={18} />
                }
              >
                {sent ? "Send again" : "Send"}
              </Button>

              {bill.whatsapp.attempts > 0 && (
                <p className="text-xs text-ink-3 figures">
                  {bill.whatsapp.attempts} attempt{bill.whatsapp.attempts === 1 ? "" : "s"}
                  {bill.whatsapp.sentAt
                    ? ` \u00b7 last sent ${formatDateTime(bill.whatsapp.sentAt)}`
                    : ""}
                </p>
              )}
            </div>
          </Slip>

          <Slip title="Items" bare>
            <table className="w-full text-sm">
              <caption className="sr-only">Items on bill number {bill.billNo}</caption>
              <thead>
                <tr className="border-b border-rule text-[0.6875rem] uppercase tracking-[0.08em] text-ink-3">
                  <th scope="col" className="text-left font-semibold px-4 sm:px-5 py-2.5">
                    Particulars
                  </th>
                  <th scope="col" className="text-right font-semibold py-2.5">
                    K.g
                  </th>
                  <th scope="col" className="text-right font-semibold px-4 sm:px-5 py-2.5">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {bill.items.map((item, i) => (
                  <tr key={i}>
                    <td className="px-4 sm:px-5 py-2.5">
                      <span className="block">{item.particulars}</span>
                      {item.rate > 0 && (
                        <span className="text-xs text-ink-3 figures">
                          @ {formatINR(item.rate)}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right text-ink-2 whitespace-nowrap figures">
                      {item.kg ? formatQty(item.kg) : "\u2014"}
                    </td>
                    <td className="px-4 sm:px-5 py-2.5 text-right font-medium whitespace-nowrap figures">
                      {formatINR(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="px-4 sm:px-5 pt-3 pb-4" colSpan={2}>
                    <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                      Total
                    </span>
                  </td>
                  <td className="px-4 sm:px-5 pt-3 pb-4 text-right whitespace-nowrap">
                    <span className="text-lg font-bold figures">
                      &#8377;&nbsp;{formatINR(bill.total)}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
            {bill.notes && (
              <p className="px-4 sm:px-5 pb-4 pt-1 text-sm text-ink-2 border-t border-rule">
                {bill.notes}
              </p>
            )}
          </Slip>
        </div>
      </div>
    </div>
  );
}

export function BillDetailSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-8 w-44" />
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="lg:col-span-3 w-full aspect-[1080/1400] rounded-slip" />
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-48 w-full rounded-slip" />
          <Skeleton className="h-56 w-full rounded-slip" />
        </div>
      </div>
    </div>
  );
}
