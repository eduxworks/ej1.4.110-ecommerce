"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface OrderItem {
  name: string;
  qty: number;
  unitPrice: number;
}

interface Props {
  orderId: string;
  items: OrderItem[];
  total: number;
}

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

function formatCardNumber(value: string) {
  return value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return digits.slice(0, 2) + "/" + digits.slice(2);
  return digits;
}

export default function MockPaymentForm({ orderId, items, total }: Props) {
  const router = useRouter();
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (cardNumber.replace(/\s/g, "").length < 16) {
      setError("Please enter a valid 16-digit card number.");
      return;
    }
    if (!cardName.trim()) {
      setError("Please enter the cardholder name.");
      return;
    }
    if (expiry.length < 5) {
      setError("Please enter a valid expiry date.");
      return;
    }
    if (cvv.length < 3) {
      setError("Please enter a valid CVV.");
      return;
    }

    setPaying(true);
    try {
      const res = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Payment failed. Please try again.");
        return;
      }
      window.dispatchEvent(new CustomEvent("cart-cleared"));
      router.push("/checkout/success");
    } catch {
      setError("Could not reach the server. Check your connection.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-5 gap-0 rounded-3xl overflow-hidden shadow-2xl">

        {/* Left: Order summary */}
        <div className="md:col-span-2 bg-indigo-950/80 backdrop-blur p-8 flex flex-col">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="text-white font-bold text-lg">ShopNow</span>
          </div>

          <h2 className="text-indigo-200 text-xs font-semibold uppercase tracking-widest mb-4">Order Summary</h2>

          <div className="space-y-3 flex-1">
            {items.map((item, i) => (
              <div key={i} className="flex justify-between items-start gap-2">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 w-5 h-5 bg-indigo-700 rounded-md text-indigo-200 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                    {item.qty}
                  </span>
                  <span className="text-indigo-100 text-sm leading-snug">{item.name}</span>
                </div>
                <span className="text-white font-semibold text-sm whitespace-nowrap">
                  {fmt(item.unitPrice * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-indigo-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-indigo-300 text-sm">Subtotal</span>
              <span className="text-white font-semibold">{fmt(total)}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-indigo-300 text-sm">Shipping</span>
              <span className="text-emerald-400 font-semibold text-sm">Free</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white font-bold text-lg">Total</span>
              <span className="text-white font-extrabold text-2xl">{fmt(total)}</span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span className="text-indigo-400 text-xs">Secured simulation — no real charge</span>
          </div>
        </div>

        {/* Right: Payment form */}
        <div className="md:col-span-3 bg-white p-8 md:p-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Payment Details</h1>
          <p className="text-gray-400 text-sm mb-8">
            This is a simulated checkout — enter any valid-format card data.
          </p>

          {/* Visual card preview */}
          <div className="relative w-full h-44 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl mb-8 p-6 overflow-hidden shadow-xl shadow-indigo-200">
            <div className="absolute top-4 right-6 opacity-20">
              <div className="w-16 h-16 rounded-full border-2 border-white" />
              <div className="w-16 h-16 rounded-full border-2 border-white -mt-10 ml-8" />
            </div>
            <div className="w-10 h-7 bg-amber-300/80 rounded-md mb-6" />
            <p className="text-white font-mono text-lg tracking-widest">
              {cardNumber || "•••• •••• •••• ••••"}
            </p>
            <div className="flex justify-between mt-4">
              <div>
                <p className="text-indigo-200 text-[10px] uppercase tracking-widest">Card Holder</p>
                <p className="text-white text-sm font-semibold truncate max-w-[160px]">
                  {cardName || "YOUR NAME"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-indigo-200 text-[10px] uppercase tracking-widest">Expires</p>
                <p className="text-white text-sm font-semibold">{expiry || "MM/YY"}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handlePay} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Card Number</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 font-mono text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Cardholder Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition bg-gray-50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Expiry Date</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 font-mono text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">CVV</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="•••"
                  maxLength={4}
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 font-mono text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition bg-gray-50"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={paying}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-200 hover:scale-[1.02] disabled:opacity-60 disabled:scale-100 text-base mt-2"
            >
              {paying ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                `Pay ${fmt(total)}`
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
