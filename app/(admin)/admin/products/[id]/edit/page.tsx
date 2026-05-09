import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { notFound } from "next/navigation";
import type { Product } from "@/lib/types";
import EditProductForm from "@/app/components/EditProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();

  const db = await getDb();
  const product = await db.collection<Product>("products").findOne({ _id: new ObjectId(id) });
  if (!product) notFound();

  const serialized = {
    _id: product._id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    category: product.category,
    active: product.active,
  };

  return (
    <div className="p-8 max-w-2xl">
      <EditProductForm product={serialized} />
    </div>
  );
}
