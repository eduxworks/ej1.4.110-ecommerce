import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import CartClient from "@/app/components/CartClient";
import type { Cart } from "@/lib/types";

export default async function CartPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const db = await getDb();
  const cart = await db.collection<Cart>("carts").findOne({
    customerId: new ObjectId(session.userId),
  });

  const items = (cart?.items ?? []).map((item) => ({
    productId: item.productId.toString(),
    name: item.name,
    qty: item.qty,
    unitPrice: item.unitPrice,
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-extrabold text-gray-900">Shopping Cart</h1>
        <p className="text-gray-500 mt-1">
          {items.length === 0
            ? "Your cart is empty"
            : `${items.length} item${items.length !== 1 ? "s" : ""} in your cart`}
        </p>
      </div>
      <CartClient initialItems={items} />
    </div>
  );
}
