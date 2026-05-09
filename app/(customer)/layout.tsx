import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 bg-gray-50/60">{children}</main>
      <Footer />
    </div>
  );
}
