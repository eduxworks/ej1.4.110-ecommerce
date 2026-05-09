import { getDb } from "@/lib/db";
import type { User } from "@/lib/types";

export default async function AdminCustomersPage() {
  const db = await getDb();
  const customers = await db
    .collection<User>("users")
    .find({ role: "customer" })
    .sort({ createdAt: -1 })
    .toArray();

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-gray-900">Customers</h1>
        <p className="text-gray-500 mt-1">{customers.length} registered customers</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/60 border-b border-gray-100">
                {["Customer", "Email", "Role", "Joined"].map((h) => (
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
              {customers.map((customer) => {
                const joined = customer.createdAt
                  ? new Date(customer.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "—";

                return (
                  <tr
                    key={customer._id.toString()}
                    className="hover:bg-gray-50/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm font-bold">
                            {customer.name?.[0]?.toUpperCase() ?? "?"}
                          </span>
                        </div>
                        <span className="font-semibold text-gray-900 text-sm">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{customer.email}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                        {customer.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{joined}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {customers.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="font-display text-lg">No customers yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
