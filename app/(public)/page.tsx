import { getDb } from "@/lib/db";
import ProductCatalog from "@/app/components/ProductCatalog";

export default async function HomePage() {
  const db = await getDb();
  const rawProducts = await db
    .collection("products")
    .find({ active: true })
    .sort({ createdAt: -1 })
    .toArray();

  const products = rawProducts.map((p) => ({
    _id: p._id.toString(),
    name: p.name as string,
    description: p.description as string,
    price: p.price as number,
    stock: p.stock as number,
    category: p.category as "Electronics" | "Books" | "Home",
    active: p.active as boolean,
  }));

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50/60 py-28 px-4">
        <div className="hero-grid absolute inset-0 opacity-40 pointer-events-none" />

        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-200/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white border border-indigo-100 text-indigo-600 text-xs font-bold px-4 py-2 rounded-full mb-7 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              New arrivals every week
            </div>

            <h1 className="font-display text-6xl md:text-7xl font-extrabold text-gray-900 leading-[1.05] mb-6">
              Discover
              <br />
              <span className="text-indigo-600">Amazing</span>
              <br />
              Products.
            </h1>

            <p className="text-xl text-gray-500 max-w-xl mb-10 leading-relaxed">
              Curated electronics, hand-picked books, and thoughtful home essentials — all in one
              place.
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="#products"
                className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-700 transition-all hover:scale-105 shadow-xl shadow-indigo-200"
              >
                Shop Now
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </a>
              <a
                href="/register"
                className="inline-flex items-center gap-2 bg-white text-gray-700 font-semibold px-8 py-4 rounded-2xl hover:bg-gray-50 transition-all border border-gray-200 hover:border-indigo-200"
              >
                Create Account
              </a>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-8 mt-14 pt-8 border-t border-gray-200/60">
              {[
                { value: "15+", label: "Products" },
                { value: "3", label: "Categories" },
                { value: "Free", label: "Shipping" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category pills */}
      <section className="bg-white border-b border-gray-100 py-5 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-x-auto">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest whitespace-nowrap mr-2">
            Browse:
          </span>
          {[
            { label: "Electronics", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
            { label: "Books", color: "bg-amber-50 text-amber-700 border-amber-200" },
            { label: "Home", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
          ].map((cat) => (
            <a
              key={cat.label}
              href="#products"
              className={`text-sm font-semibold px-4 py-1.5 rounded-full border whitespace-nowrap transition-colors ${cat.color}`}
            >
              {cat.label}
            </a>
          ))}
        </div>
      </section>

      {/* Products section */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="font-display text-4xl font-extrabold text-gray-900">All Products</h2>
            <p className="text-gray-500 mt-1">
              {products.length} products across 3 categories
            </p>
          </div>
        </div>
        <ProductCatalog products={products} />
      </section>
    </div>
  );
}
