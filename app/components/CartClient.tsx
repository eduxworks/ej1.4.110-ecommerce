"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface CartItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export default function CartClient({
  initialItems,
}: {
  initialItems: CartItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>(initialItems);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  function emitCartDelta(delta: number) {
    window.dispatchEvent(new CustomEvent("cart-updated", { detail: { delta } }));
  }

  async function updateQty(productId: string, newQty: number) {
    const current = items.find((i) => i.productId === productId)?.qty ?? 0;
    const delta = newQty - current;

    if (newQty <= 0) {
      setItems(items.filter((i) => i.productId !== productId));
      emitCartDelta(-current);
      await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
      return;
    }

    setItems(items.map((i) => i.productId === productId ? { ...i, qty: newQty } : i));
    emitCartDelta(delta);
    await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty: newQty }),
    });
  }

  async function removeItem(productId: string) {
    const current = items.find((i) => i.productId === productId)?.qty ?? 0;
    setItems((prev) => prev.filter((i) => i.productId !== productId));
    emitCartDelta(-current);
    await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
  }

  async function handleCheckout() {
    setCheckingOut(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", { method: "POST" });

      // Always parse as JSON — route now guarantees JSON even on errors
      let data: { error?: string; url?: string };
      try {
        data = await res.json();
      } catch {
        setError(`Server error (${res.status}). Please try again.`);
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "Checkout failed. Please try again.");
        return;
      }

      if (!data.url) {
        setError("No checkout URL received. Please try again.");
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setCheckingOut(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
        <div className="inline-flex w-24 h-24 bg-indigo-50 rounded-3xl items-center justify-center mb-6">
          <svg className="w-12 h-12 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 className="font-display text-2xl font-bold text-gray-700 mb-3">Your cart is empty</h2>
        <p className="text-gray-400 mb-8">Add some products to get started</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
        >
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Items */}
      <div className="lg:col-span-2 space-y-3">
        {items.map((item) => (
          <div
            key={item.productId}
            className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:border-indigo-100 transition-colors"
          >
            {/* Icon */}
            <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-gray-900 truncate">{item.name}</h3>
              <p className="text-sm text-gray-400 mt-0.5">{fmt(item.unitPrice)} each</p>
            </div>

            {/* Qty controls */}
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <button
                onClick={() => updateQty(item.productId, item.qty - 1)}
                className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-white hover:text-indigo-600 transition-colors text-lg font-bold"
              >
                −
              </button>
              <span className="w-9 text-center font-bold text-gray-900 text-sm">{item.qty}</span>
              <button
                onClick={() => updateQty(item.productId, item.qty + 1)}
                className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-white hover:text-indigo-600 transition-colors text-lg font-bold"
              >
                +
              </button>
            </div>

            {/* Line total */}
            <div className="text-right min-w-[80px]">
              <p className="font-display font-bold text-gray-900">{fmt(item.unitPrice * item.qty)}</p>
            </div>

            <button
              onClick={() => removeItem(item.productId)}
              className="w-8 h-8 flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Order summary */}
      <div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
          <h2 className="font-display font-bold text-lg text-gray-900 mb-5">Order Summary</h2>

          <div className="space-y-3 mb-5">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm text-gray-500">
                <span className="truncate mr-2">
                  {item.name}{" "}
                  <span className="text-gray-400">×{item.qty}</span>
                </span>
                <span className="font-medium text-gray-700 whitespace-nowrap">
                  {fmt(item.unitPrice * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4 mb-6 space-y-2">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Shipping</span>
              <span className="text-emerald-600 font-semibold">Free</span>
            </div>
            <div className="flex justify-between font-display font-extrabold text-gray-900 text-xl pt-1">
              <span>Total</span>
              <span>{fmt(subtotal)}</span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4 border border-red-100">
              {error}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={checkingOut}
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-xl shadow-indigo-200 hover:scale-[1.02]"
          >
            {checkingOut ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Redirecting to checkout...
              </span>
            ) : (
              "Proceed to Checkout →"
            )}
          </button>

          <Link
            href="/"
            className="block text-center text-sm text-gray-400 hover:text-indigo-600 transition-colors mt-4"
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
