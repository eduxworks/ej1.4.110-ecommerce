import Link from "next/link";

export default function CancelPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-lg">
        <div className="relative inline-flex mb-10">
          <div className="w-28 h-28 bg-red-400 rounded-full flex items-center justify-center shadow-2xl shadow-red-100">
            <svg viewBox="0 0 48 48" fill="none" className="w-14 h-14">
              <path
                d="M14 14l20 20M34 14L14 34"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="absolute inset-0 rounded-full bg-red-100/60 scale-125" />
        </div>

        <h1 className="font-display text-5xl font-extrabold text-gray-900 mb-4">
          Payment Cancelled
        </h1>
        <p className="text-gray-500 text-lg leading-relaxed mb-10">
          Your payment was cancelled and nothing was charged. Your cart is still saved — you can
          try again whenever you&apos;re ready.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold px-8 py-4 rounded-2xl hover:bg-indigo-700 transition-all hover:scale-105 shadow-xl shadow-indigo-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Return to Cart
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 font-bold px-8 py-4 rounded-2xl hover:border-indigo-300 hover:text-indigo-600 transition-all"
          >
            Keep Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
