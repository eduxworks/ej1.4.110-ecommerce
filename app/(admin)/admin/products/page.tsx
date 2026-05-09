import { getDb } from "@/lib/db";
import Link from "next/link";
import type { Product } from "@/lib/types";
import AdminProductActions from "@/app/components/AdminProductActions";

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

const categoryBadge: Record<string, string> = {
  Electronics: "bg-indigo-50 text-indigo-700",
  Books: "bg-amber-50 text-amber-700",
  Home: "bg-emerald-50 text-emerald-700",
};

export default async function AdminProductsPage() {
  const db = await getDb();
  const products = await db
    .collection<Product>("products")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-gray-900">Products</h1>
          <p className="text-gray-500 mt-1">
            {products.filter((p) => p.active).length} active · {products.length} total
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-indigo-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 text-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/60 border-b border-gray-100">
                {["Name", "Category", "Price", "Stock", "Status", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((product) => (
                <tr key={product._id.toString()} className="hover:bg-gray-50/40 transition-colors">
                  <td className="px-6 py-4 max-w-xs">
                    <p className="font-semibold text-gray-900 text-sm truncate">{product.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{product.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        categoryBadge[product.category] ?? "bg-gray-50 text-gray-600"
                      }`}
                    >
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">
                    {fmt(product.price)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    <span
                      className={`font-medium ${product.stock < 10 ? "text-amber-500" : "text-gray-700"}`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        product.active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {product.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/products/${product._id}/edit`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                      >
                        Edit
                      </Link>
                      <span className="text-gray-200">·</span>
                      <AdminProductActions
                        productId={product._id.toString()}
                        active={product.active}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
