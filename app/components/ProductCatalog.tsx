"use client";
import { useState } from "react";
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";

const CATEGORIES = ["All", "Electronics", "Books", "Home"] as const;
type Category = (typeof CATEGORIES)[number];

const categoryConfig = {
  Electronics: {
    bar: "bg-indigo-500",
    bg: "bg-indigo-50",
    text: "text-indigo-600",
    badge: "bg-indigo-50 text-indigo-700",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
        <rect x="4" y="8" width="40" height="28" rx="4" stroke="currentColor" strokeWidth="3" fill="none" />
        <path d="M16 36v4M32 36v4M12 40h24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 22l4-6 4 4 4-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  Books: {
    bar: "bg-amber-500",
    bg: "bg-amber-50",
    text: "text-amber-600",
    badge: "bg-amber-50 text-amber-700",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
        <path d="M10 8h20a4 4 0 014 4v24a4 4 0 01-4 4H10a4 4 0 01-4-4V12a4 4 0 014-4z" stroke="currentColor" strokeWidth="3" fill="none" />
        <path d="M34 8v32M18 16h10M18 22h10M18 28h6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  Home: {
    bar: "bg-emerald-500",
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
        <path d="M6 20L24 6l18 14v22H6V20z" stroke="currentColor" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <path d="M18 42V30h12v12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
};

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: "Electronics" | "Books" | "Home";
  active: boolean;
}

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export default function ProductCatalog({ products }: { products: Product[] }) {
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const filtered =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <div>
      {/* Category filter tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
              activeCategory === cat
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                : "bg-white text-gray-500 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"
            }`}
          >
            {cat}
            <span className="ml-2 text-xs opacity-70">
              {cat === "All"
                ? products.length
                : products.filter((p) => p.category === cat).length}
            </span>
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((product) => {
          const cfg = categoryConfig[product.category];
          return (
            <div
              key={product._id}
              className="card-lift bg-white rounded-2xl border border-gray-100 overflow-hidden group"
            >
              {/* Category bar */}
              <div className={`${cfg.bar} h-1.5`} />

              {/* Icon area */}
              <div className={`${cfg.bg} h-44 flex flex-col items-center justify-center gap-3`}>
                <div className={cfg.text}>{cfg.icon}</div>
                <span
                  className={`text-xs font-bold uppercase tracking-widest ${cfg.text} opacity-70`}
                >
                  {product.category}
                </span>
              </div>

              <div className="p-5">
                <Link href={`/products/${product._id}`}>
                  <h3 className="font-display font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                    {product.description}
                  </p>
                </Link>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-display font-bold text-xl text-gray-900">
                      {fmt(product.price)}
                    </span>
                    {product.stock < 10 && product.stock > 0 && (
                      <span className="ml-2 text-xs text-amber-500 font-medium">
                        {product.stock} left
                      </span>
                    )}
                  </div>
                  <AddToCartButton productId={product._id} stock={product.stock} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
          <div
            className={`inline-flex w-20 h-20 rounded-2xl items-center justify-center mb-5 bg-gray-100`}
          >
            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 48 48">
              <path
                d="M24 10v28M10 24h28"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="font-display text-xl font-bold text-gray-400">
            No products in this category
          </p>
        </div>
      )}
    </div>
  );
}
