import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetailClient from "@/app/components/ProductDetailClient";
import type { Product } from "@/lib/types";

const categoryConfig = {
  Electronics: {
    bg: "bg-indigo-500",
    light: "bg-indigo-50",
    text: "text-indigo-600",
    badge: "bg-indigo-100 text-indigo-700",
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-20 h-20 text-white">
        <rect x="8" y="14" width="64" height="44" rx="6" stroke="currentColor" strokeWidth="4" fill="none" />
        <path d="M28 58v8M52 58v8M22 66h36" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 36l6-10 6 7 6-10" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  Books: {
    bg: "bg-amber-500",
    light: "bg-amber-50",
    text: "text-amber-600",
    badge: "bg-amber-100 text-amber-700",
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-20 h-20 text-white">
        <path d="M16 12h36a8 8 0 018 8v40a8 8 0 01-8 8H16a8 8 0 01-8-8V20a8 8 0 018-8z" stroke="currentColor" strokeWidth="4" fill="none" />
        <path d="M56 12v56M28 28h18M28 38h18M28 48h12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    ),
  },
  Home: {
    bg: "bg-emerald-500",
    light: "bg-emerald-50",
    text: "text-emerald-600",
    badge: "bg-emerald-100 text-emerald-700",
    icon: (
      <svg viewBox="0 0 80 80" fill="none" className="w-20 h-20 text-white">
        <path d="M10 36L40 10l30 26v34H10V36z" stroke="currentColor" strokeWidth="4" fill="none" strokeLinejoin="round" />
        <path d="M30 70V52h20v18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
};

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) notFound();

  const db = await getDb();
  const product = await db.collection<Product>("products").findOne({
    _id: new ObjectId(id),
    active: true,
  });

  if (!product) notFound();

  const cfg = categoryConfig[product.category];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors mb-10 group"
      >
        <svg
          className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Products
      </Link>

      <div className="grid md:grid-cols-5 gap-12 items-start">
        {/* Visual placeholder */}
        <div className="md:col-span-2">
          <div
            className={`${cfg.bg} rounded-3xl h-96 flex flex-col items-center justify-center gap-4 shadow-2xl`}
            style={{ boxShadow: "0 32px 64px -12px rgba(0,0,0,0.25)" }}
          >
            {cfg.icon}
            <span className="text-white/70 text-xs font-bold uppercase tracking-widest mt-2">
              {product.category}
            </span>
          </div>
        </div>

        {/* Product info */}
        <div className="md:col-span-3 pt-2">
          <div className="mb-4">
            <span className={`inline-block text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full ${cfg.badge}`}>
              {product.category}
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-extrabold text-gray-900 mb-5 leading-tight">
            {product.name}
          </h1>

          <p className="text-gray-600 text-lg leading-relaxed mb-8">{product.description}</p>

          <div className="flex items-center gap-4 mb-8 p-5 bg-gray-50 rounded-2xl border border-gray-100">
            <span className="font-display text-4xl font-extrabold text-gray-900">
              {fmt(product.price)}
            </span>
            <div className="pl-4 border-l border-gray-200">
              {product.stock > 0 ? (
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full ${
                      product.stock < 10 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        product.stock < 10 ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                    />
                    {product.stock} in stock
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold bg-red-50 text-red-500 px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                  Out of stock
                </span>
              )}
            </div>
          </div>

          <ProductDetailClient productId={product._id.toString()} stock={product.stock} />

          <div className="mt-8 pt-8 border-t border-gray-100">
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Free shipping
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Secure checkout
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
