import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "فروشگاه محصولات دیجیتال (محیط تست)",
  description: "تست فروشگاه CP، استارز تلگرام، اکانت هوش مصنوعی و لایسنس",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <Link href="/" className="font-bold text-base sm:text-lg text-slate-900">
              فروشگاه دیجیتال
            </Link>
            <nav className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm font-medium">
              <Link href="/" className="text-slate-600 hover:text-slate-900 px-2 py-1">
                محصولات
              </Link>
              <Link href="/cart" className="text-slate-600 hover:text-slate-900 px-2 py-1">
                سبد خرید
              </Link>
              <Link href="/orders" className="text-slate-600 hover:text-slate-900 px-2 py-1">
                سفارش‌ها
              </Link>
              <Link
                href="/admin/products"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800"
              >
                پنل ادمین
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
