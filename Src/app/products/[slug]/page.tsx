"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DemoProduct, loadProducts } from "@/lib/mock-store";
import { addToCart } from "@/lib/cart-store";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<DemoProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState<number>(1);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const all = loadProducts();
    const found = all.find((p) => p.slug === params.slug) ?? null;
    setProduct(found);
    if (found) {
      const initialInputs: Record<string, string> = {};
      for (const field of found.requiredFields) {
        initialInputs[field.key] = "";
      }
      setInputs(initialInputs);
    }
    setLoading(false);
  }, [params.slug]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!product) return;

    if (product.stock <= 0) {
      setError("موجودی این محصول تمام شده است.");
      return;
    }

    if (quantity < 1 || quantity > product.stock) {
      setError(`تعداد باید بین ۱ تا ${product.stock} باشد.`);
      return;
    }

    for (const field of product.requiredFields) {
      const val = (inputs[field.key] ?? "").trim();
      if (field.required && !val) {
        setError(`لطفاً فیلد «${field.label}» را وارد کنید.`);
        return;
      }
    }

    setError("");
    addToCart({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      quantity,
      deliveryType: product.deliveryType,
      customerInputs: inputs,
    });

    router.push("/cart");
  }

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-500">
          در حال بارگذاری محصول...
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center">
          <p className="text-slate-700 font-medium">محصول موردنظر پیدا نشد.</p>
          <Link
            href="/"
            className="inline-block mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      </main>
    );
  }

  const totalPrice = product.price * quantity;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/" className="text-sm text-slate-600 hover:text-slate-900 inline-block mb-4">
        ← بازگشت به لیست محصولات
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-60 object-cover rounded-xl bg-slate-100"
          />
          <div className="mt-4">
            <span className="text-xs text-slate-500">{product.categoryTitle}</span>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{product.title}</h1>
            <p className="text-sm text-slate-600 mt-2 leading-6">{product.description}</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">موجودی فعلی:</span>
            <span className="font-semibold text-slate-900">{product.stock} عدد</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="text-sm text-slate-600">قیمت هر واحد:</span>
            <span className="font-bold text-slate-900">
              {product.price.toLocaleString("fa-IR")} تومان
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1">
              تعداد موردنیاز
            </label>
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stock)}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          {product.requiredFields.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="text-sm font-semibold text-slate-800">
                اطلاعات موردنیاز برای انجام سفارش:
              </div>
              {product.requiredFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      rows={3}
                      required={field.required}
                      placeholder={field.placeholder || ""}
                      value={inputs[field.key] ?? ""}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  ) : (
                    <input
                      type={field.type === "number" ? "number" : field.type === "email" ? "email" : "text"}
                      required={field.required}
                      placeholder={field.placeholder || ""}
                      value={inputs[field.key] ?? ""}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span className="text-sm text-slate-600">جمع کل این آیتم:</span>
            <span className="text-base font-bold text-slate-900">
              {totalPrice.toLocaleString("fa-IR")} تومان
            </span>
          </div>

          <button
            type="submit"
            disabled={product.stock <= 0}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {product.stock > 0 ? "افزودن به سبد خرید" : "ناموجود"}
          </button>
        </form>
      </div>
    </main>
  );
}
