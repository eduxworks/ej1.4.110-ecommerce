import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z" />
              </svg>
            </div>
            <span className="font-display font-bold text-gray-900 text-lg">ShopNow</span>
          </div>

          <div className="flex items-center gap-8 text-sm text-gray-500">
            <Link href="/" className="hover:text-indigo-600 transition-colors">
              Shop
            </Link>
            <Link href="/login" className="hover:text-indigo-600 transition-colors">
              Login
            </Link>
            <Link href="/register" className="hover:text-indigo-600 transition-colors">
              Register
            </Link>
          </div>

          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} ShopNow. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
