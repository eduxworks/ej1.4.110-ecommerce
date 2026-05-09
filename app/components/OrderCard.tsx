"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export interface SerializedOrder {
  id: string;
  createdAt: string;
  status: "pending" | "paid" | "shipped" | "cancelled";
  total: number;
  customerEmail: string;
  items: { productId: string; name: string; qty: number; unitPrice: number }[];
}

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

const statusConfig = {
  pending: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400", label: "Pending" },
  paid:     { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-400",   label: "Paid" },
  shipped:  { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400", label: "Shipped" },
  cancelled:{ bg: "bg-red-50",    text: "text-red-500",    dot: "bg-red-400",    label: "Cancelled" },
};

export default function OrderCard({ order }: { order: SerializedOrder }) {
  const router = useRouter();
  const cfg = statusConfig[order.status] ?? statusConfig.pending;
  const [expanded, setExpanded] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState("");

  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
  const time = new Date(order.createdAt).toLocaleTimeString("en-US", {
    hour: "2-digit", minute: "2-digit",
  });

  async function handleCancel() {
    if (!confirm("Cancel this order? This action cannot be undone.")) return;
    setCancelling(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Could not cancel order."); return; }
      setCancelled(true);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCancelling(false);
    }
  }

  if (cancelled) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-indigo-100 transition-colors">
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
          <div>
            <p className="font-mono text-xs text-gray-400 mb-1">
              Order #{order.id.slice(-10).toUpperCase()}
            </p>
            <p className="text-sm text-gray-500">{date} · {time}</p>
          </div>
          <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${cfg.bg} ${cfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {order.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <span className="text-sm text-gray-400">
            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
          </span>
          <span className="font-display font-extrabold text-xl text-gray-900">
            {fmt(order.total)}
          </span>
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="mt-4 flex flex-wrap gap-2">
          {order.status === "pending" && (
            <>
              <Link
                href={`/checkout/payment?orderId=${order.id}`}
                className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Complete Payment
              </Link>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex items-center gap-1.5 bg-white text-red-500 text-sm font-semibold px-4 py-2 rounded-xl border border-red-200 hover:bg-red-50 transition-all disabled:opacity-50"
              >
                {cancelling ? (
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            </>
          )}

          {order.status === "paid" && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-blue-100 transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {expanded ? "Hide Details" : "View Details"}
              <svg
                className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Paid detail panel */}
      {order.status === "paid" && expanded && (
        <div className="border-t border-gray-100 bg-gray-50/60 px-6 py-5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
            Order Details
          </h3>

          {/* Items table */}
          <div className="space-y-2 mb-5">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4 bg-white rounded-xl px-4 py-3 border border-gray-100">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">{fmt(item.unitPrice)} × {item.qty}</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-gray-900 whitespace-nowrap">
                  {fmt(item.unitPrice * item.qty)}
                </p>
              </div>
            ))}
          </div>

          {/* Payment summary */}
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-4 space-y-2">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>{fmt(order.total)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Shipping</span>
              <span className="text-emerald-600 font-semibold">Free</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Payment method</span>
              <span className="font-semibold">Card ···· (simulated)</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Billed to</span>
              <span className="font-semibold">{order.customerEmail}</span>
            </div>
            <div className="pt-2 border-t border-gray-100 flex justify-between font-extrabold text-gray-900">
              <span>Total paid</span>
              <span className="text-blue-700">{fmt(order.total)}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Payment confirmed and processed successfully
          </div>
        </div>
      )}
    </div>
  );
}
