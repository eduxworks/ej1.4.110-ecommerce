"use client";
import { useState } from "react";

interface Props {
  productId: string;
  stock: number;
}

export default function ProductDetailClient({ productId, stock }: Props) {
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  async function handleAdd() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty }),
      });
      if (res.ok) {
        setMessage({ text: `${qty} item${qty > 1 ? "s" : ""} added to your cart!`, ok: true });
        window.dispatchEvent(new CustomEvent("cart-updated", { detail: { delta: qty } }));
      } else if (res.status === 401) {
        window.location.href = "/login";
      } else {
        const data = await res.json();
        setMessage({ text: data.error ?? "Something went wrong", ok: false });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold text-gray-700">Quantity</span>
        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors text-lg font-medium"
          >
            −
          </button>
          <span className="w-12 text-center font-bold text-gray-900">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(stock, q + 1))}
            className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors text-lg font-medium"
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={handleAdd}
        disabled={loading || stock === 0}
        className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 shadow-xl shadow-indigo-200 text-base"
      >
        {stock === 0 ? "Out of Stock" : loading ? "Adding to cart..." : "Add to Cart"}
      </button>

      {message && (
        <div
          className={`text-sm font-medium px-4 py-3 rounded-xl ${
            message.ok
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-600 border border-red-100"
          }`}
        >
          {message.ok ? "✓ " : "✕ "}
          {message.text}
        </div>
      )}
    </div>
  );
}
