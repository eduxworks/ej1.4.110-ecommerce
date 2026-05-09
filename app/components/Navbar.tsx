import Link from "next/link";
import { getSession } from "@/lib/auth";
import NavbarActions from "./NavbarActions";

export default async function Navbar() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-10">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z" />
                </svg>
              </div>
              <span className="font-display font-bold text-gray-900 text-xl tracking-tight">
                ShopNow
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/"
                className="nav-link text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                Home
              </Link>
              <Link
                href="/#products"
                className="nav-link text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                Products
              </Link>
            </nav>
          </div>
          <NavbarActions session={session} />
        </div>
      </div>
    </header>
  );
}
