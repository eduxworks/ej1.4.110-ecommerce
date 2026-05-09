import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { Order } from "@/lib/types";
import OrderCard, { type SerializedOrder } from "@/app/components/OrderCard";

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const db = await getDb();
  const orders = await db
    .collection<Order>("orders")
    .find({ customerId: new ObjectId(session.userId) })
    .sort({ createdAt: -1 })
    .toArray();

  const serialized: SerializedOrder[] = orders.map((o) => ({
    id: o._id.toString(),
    createdAt: o.createdAt.toISOString(),
    status: o.status,
    total: o.total,
    customerEmail: o.customerEmail,
    items: o.items.map((i) => ({
      productId: i.productId.toString(),
      name: i.name,
      qty: i.qty,
      unitPrice: i.unitPrice,
    })),
  }));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-extrabold text-gray-900">My Orders</h1>
        <p className="text-gray-500 mt-1">
          {orders.length === 0
            ? "You haven't placed any orders yet"
            : `${orders.length} order${orders.length !== 1 ? "s" : ""} total`}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
          <div className="inline-flex w-24 h-24 bg-indigo-50 rounded-3xl items-center justify-center mb-6">
            <svg className="w-12 h-12 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="font-display text-xl font-bold text-gray-600 mb-3">No orders yet</h2>
          <p className="text-gray-400 mb-8">Start shopping to see your orders here</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            Shop Now →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {serialized.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
