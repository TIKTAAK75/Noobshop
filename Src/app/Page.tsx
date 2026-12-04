"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DemoCategory,
  DemoProduct,
  loadCategories,
  loadProducts,
} from "@/lib/mock-store";

export default function HomePage() {
  const [products, setProducts] = useState<DemoProduct[]>([]);
  const [categories, setCategories] = useState<DemoCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    setProducts(loadProducts().filter((p) => p.isActive));
    setCategories(loadCategories());
  }, []);

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.categoryId === selectedCategory);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <span className="inline-block text-xs font-medium bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full mb-2">
          محیط آزمایشگاهی روی Vercel (بدون نیاز به دیتابیس)
        </span>
        <h1 className="text-2xl font-bold text-slate-900">
          فروشگاه محصولات و خدمات دیجیتال
        </h1>
        <p className="text-slate-600 mt-1 text-sm">
          هر محصولی را انتخاب کن، تعداد و اطلاعات موردنیاز را وارد کن، خرید تستی بزن و از پنل ادمین مدیریت و تحویل بده.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
            selectedCategory === "all"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
        >
          همه محصولات
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
              selectedCategory === cat.id
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
          محصولی در این دسته‌بندی یافت نشد. از بخش «پنل ادمین» محصول جدید اضافه کن.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm"
            >
              <div>
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-44 object-cover bg-slate-100"
                />
                <div className="p-4">
                  <span className="text-xs text-slate-500">{product.categoryTitle}</span>
                  <h2 className="font-bold text-base text-slate-900 mt-1">
                    {product.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    {product.price.toLocaleString("fa-IR")} تومان
                  </div>
                  <div className="text-xs text-slate-500">
                    موجودی: {product.stock} عدد
                  </div>
                </div>
                <Link
                  href={`/products/${product.slug}`}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                >
                  انتخاب و خرید
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
