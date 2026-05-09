import { getDb } from "@/lib/db";
import type { Order } from "@/lib/types";
import OrderStatusSelect from "@/app/components/OrderStatusSelect";

const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

const statusConfig: Record<string, { bg: string; text: string }> = {
  pending: { bg: "bg-amber-50", text: "text-amber-700" },
  paid: { bg: "bg-blue-50", text: "text-blue-700" },
  shipped: { bg: "bg-emerald-50", text: "text-emerald-700" },
  cancelled: { bg: "bg-red-50", text: "text-red-500" },
};

export default async function AdminOrdersPage() {
  const db = await getDb();
  const orders = await db.collection<Order>("orders").find().sort({ createdAt: -1 }).toArray();

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-gray-900">Orders</h1>
        <p className="text-gray-500 mt-1">{orders.length} total orders</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/60 border-b border-gray-100">
                {["Order ID", "Customer", "Date", "Items", "Total", "Status", "Update"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-6 py-3"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => {
                const cfg = statusConfig[order.status] ?? statusConfig.pending;
                const date = new Date(order.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });

                return (
                  <tr
                    key={order._id.toString()}
                    className="hover:bg-gray-50/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-mono text-xs text-gray-500 font-semibold">
                        #{order._id.toString().slice(-8).toUpperCase()}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 max-w-[180px] truncate">
                      {order.customerEmail}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{date}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900 whitespace-nowrap">
                      {fmt(order.total)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <OrderStatusSelect
                        orderId={order._id.toString()}
                        currentStatus={order.status}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="font-display text-lg">No orders yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
