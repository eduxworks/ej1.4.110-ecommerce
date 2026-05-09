"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  productId: string;
  active: boolean;
}

export default function AdminProductActions({ productId, active }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    await fetch(`/api/admin/products/${productId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`text-xs font-semibold transition-colors disabled:opacity-50 ${
        active
          ? "text-red-400 hover:text-red-600"
          : "text-emerald-500 hover:text-emerald-700"
      }`}
    >
      {loading ? "..." : active ? "Deactivate" : "Activate"}
    </button>
  );
}
