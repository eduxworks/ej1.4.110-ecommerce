"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import type { SessionPayload } from "@/lib/types";

interface Props {
  session: SessionPayload | null;
}

export default function NavbarActions({ session }: Props) {
  const router = useRouter();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (session?.role !== "customer") return;

    // Fetch initial cart count
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => {
        const items = data.cart?.items ?? [];
        const total = items.reduce((sum: number, i: { qty: number }) => sum + i.qty, 0);
        setCartCount(total);
      })
      .catch(() => {});

    // Listen for cart updates from AddToCartButton and CartClient
    function onCartUpdated(e: Event) {
      const delta = (e as CustomEvent<{ delta: number }>).detail?.delta ?? 1;
      setCartCount((prev) => Math.max(0, prev + delta));
    }

    function onCartCleared() {
      setCartCount(0);
    }

    window.addEventListener("cart-updated", onCartUpdated);
    window.addEventListener("cart-cleared", onCartCleared);
    return () => {
      window.removeEventListener("cart-updated", onCartUpdated);
      window.removeEventListener("cart-cleared", onCartCleared);
    };
  }, [session]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  if (session) {
    return (
      <div className="flex items-center gap-3">
        {session.role === "customer" && (
          <Link
            href="/cart"
            className="relative flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors px-3 py-2 rounded-lg hover:bg-indigo-50"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-sm">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
        )}
        {session.role === "customer" && (
          <Link
            href="/orders"
            className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
          >
            Orders
          </Link>
        )}
        {session.role === "admin" && (
          <Link
            href="/admin"
            className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            Admin Panel
          </Link>
        )}
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center">
            <span className="text-indigo-700 text-xs font-bold">
              {session.name[0]?.toUpperCase()}
            </span>
          </div>
          <span className="text-sm text-gray-600 hidden sm:block">{session.name.split(" ")[0]}</span>
          <button
            onClick={handleLogout}
            className="text-sm font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-red-200 hover:text-red-500 transition-colors ml-1"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-4 py-2 rounded-lg hover:bg-gray-100"
      >
        Login
      </Link>
      <Link
        href="/register"
        className="text-sm font-semibold bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all hover:scale-105 shadow-sm"
      >
        Register
      </Link>
    </div>
  );
}
