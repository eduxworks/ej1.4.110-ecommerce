import Link from "next/link";

export default function SuccessPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-lg">
        {/* Animated checkmark */}
        <div className="relative inline-flex mb-10">
          <div className="w-28 h-28 bg-emerald-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-200">
            <svg viewBox="0 0 48 48" fill="none" className="w-14 h-14">
              <path
                d="M10 26l10 10L38 14"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-full bg-emerald-200/50 scale-125 animate-pulse" />
        </div>

        <h1 className="font-display text-5xl font-extrabold text-gray-900 mb-4">
          Payment Successful!
        </h1>
        <p className="text-gray-500 text-lg leading-relaxed mb-10">
          Thank you for your order! We&apos;ve received your payment and will start processing it
          right away. A confirmation will be sent to your email.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/orders"
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold px-8 py-4 rounded-2xl hover:bg-indigo-700 transition-all hover:scale-105 shadow-xl shadow-indigo-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            View My Orders
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 font-bold px-8 py-4 rounded-2xl hover:border-indigo-300 hover:text-indigo-600 transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
