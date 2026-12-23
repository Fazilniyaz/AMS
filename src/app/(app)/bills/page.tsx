"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { Bill } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/format";
import { Button, EmptyState, Note, Skeleton, Slip, StatusPill, inputClass } from "@/components/ui";
import { ChevronRightIcon, PlusIcon, SearchIcon } from "@/components/icons";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "sent", label: "Sent" },
  { value: "not_sent", label: "Not sent" },
  { value: "failed", label: "Failed" },
];

export default function BillHistoryPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.listBills({ search, status, page, limit: 20 });
      setBills(res.bills);
      setPages(res.pages);
      setTotalCount(res.total);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return;
      setError(err instanceof ApiError ? err.message : "Could not load bills.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  // Debounced so typing in the search box does not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const empty = !loading && bills.length === 0 && !error;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em]">History</h1>
        <p className="text-xs text-ink-3">
          <span className="figures font-semibold text-ink-2">{totalCount}</span>{" "}
          {totalCount === 1 ? "bill" : "bills"}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <SearchIcon
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
          />
          <input
            className={`${inputClass} pl-10`}
            placeholder="Bill no, name, phone or item"
            aria-label="Search bills"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div
          className="flex gap-1 p-1 rounded-slip border border-rule bg-sunk overflow-x-auto"
          role="group"
          aria-label="Filter by delivery"
        >
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={`h-9 px-3 rounded-[0.25rem] text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
                status === f.value
                  ? "bg-surface text-ink shadow-[0_1px_2px_rgb(23_21_15/0.08)]"
                  : "text-ink-3 hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && <Note tone="bad">{error}</Note>}

      <Slip bare>
        {/* Column headings, desktop only. */}
        <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-2.5 border-b border-rule text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
          <div className="col-span-2">Bill</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-4">Customer</div>
          <div className="col-span-2 text-right">Total</div>
          <div className="col-span-2 text-right">WhatsApp</div>
        </div>

        {loading ? (
          <div className="divide-y divide-rule">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="px-4 sm:px-5 py-3.5 flex items-center gap-3">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 flex-1 max-w-48" />
                <Skeleton className="h-5 w-20 ml-auto" />
              </div>
            ))}
          </div>
        ) : empty ? (
          <EmptyState
            title={search || status ? "Nothing matches that" : "No bills yet"}
            action={
              search || status ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setStatus("");
                    setPage(1);
                  }}
                >
                  Clear the search
                </Button>
              ) : (
                <Link href="/">
                  <Button icon={<PlusIcon size={17} />}>Write the first bill</Button>
                </Link>
              )
            }
          >
            {search || status
              ? "Try a different bill number, name or item."
              : "Every bill you write will be listed here, newest first."}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-rule">
            {bills.map((bill) => {
              // A failed delivery keeps its mark until somebody deals with it.
              const failed = bill.whatsapp.status === "failed";
              return (
                <li key={bill.id}>
                  <Link
                    href={`/bills/${bill.id}`}
                    className={`grid grid-cols-12 gap-x-3 gap-y-1 items-center px-4 sm:px-5 py-3.5 transition-colors duration-150 ${
                      failed ? "bg-bad-tint/50 hover:bg-bad-tint" : "hover:bg-accent-tint/60"
                    }`}
                  >
                    <div className="col-span-3 sm:col-span-2">
                      <span className="block font-semibold text-accent figures">#{bill.billNo}</span>
                      <span className="block text-xs text-ink-3 sm:hidden figures">
                        {formatDate(bill.date)}
                      </span>
                    </div>

                    <div className="hidden sm:block sm:col-span-2 text-sm text-ink-2 figures">
                      {formatDate(bill.date)}
                    </div>

                    <div className="col-span-9 sm:col-span-4 min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {bill.customerName || "No name"}
                      </span>
                      {bill.customerPhone && (
                        <span className="block text-xs text-ink-3 figures">{bill.customerPhone}</span>
                      )}
                    </div>

                    <div className="col-span-5 sm:col-span-2 sm:text-right">
                      <span className="font-semibold whitespace-nowrap figures">
                        &#8377;&nbsp;{formatINR(bill.total)}
                      </span>
                    </div>

                    <div className="col-span-7 sm:col-span-2 flex items-center justify-end gap-1.5">
                      <StatusPill status={bill.whatsapp.status} />
                      <ChevronRightIcon size={16} className="text-ink-3 hidden sm:block" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Slip>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-ink-3 figures">
            {page} of {pages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pages}
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
