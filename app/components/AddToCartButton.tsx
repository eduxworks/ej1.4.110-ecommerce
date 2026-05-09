"use client";
import { useState } from "react";

interface Props {
  productId: string;
  stock: number;
  qty?: number;
  className?: string;
}

export default function AddToCartButton({ productId, stock, qty = 1, className }: Props) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);

  if (stock === 0) {
    return (
      <span className="text-xs font-semibold text-red-400 bg-red-50 px-3 py-1.5 rounded-xl">
        Out of Stock
      </span>
    );
  }

  async function handleAdd() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty }),
      });
      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
        // Notify navbar to increment badge
        window.dispatchEvent(new CustomEvent("cart-updated", { detail: { delta: qty } }));
      } else if (res.status === 401) {
        window.location.href = "/login";
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleAdd}
      disabled={loading}
      className={
        className ??
        `text-sm font-semibold px-4 py-2 rounded-xl transition-all duration-200 disabled:opacity-50 ${
          added
            ? "bg-emerald-500 text-white scale-95"
            : "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-sm"
        }`
      }
    >
      {loading ? (
        <span className="flex items-center gap-1.5">
          <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Adding
        </span>
      ) : added ? (
        "✓ Added!"
      ) : (
        "Add to Cart"
      )}
    </button>
  );
}
