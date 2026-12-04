"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CartItem, clearCart, loadCart, saveCart } from "@/lib/cart-store";
import { DemoOrder, loadOrders, loadProducts, saveOrders, saveProducts } from "@/lib/mock-store";

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("مشتری تستی");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setItems(loadCart());
  }, []);

  function handleRemove(id: string) {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    saveCart(updated);
  }

  function handleCheckout() {
    if (items.length === 0) return;

    const products = loadProducts();
    for (const item of items) {
      const target = products.find((p) => p.id === item.productId);
      if (!target || target.stock < item.quantity) {
        setMessage(`موجودی محصول «${item.title}» کافی نیست.`);
        return;
      }
    }

    const updatedProducts = products.map((p) => {
      const boughtQty = items
        .filter((i) => i.productId === p.id)
        .reduce((sum, i) => sum + i.quantity, 0);
      return boughtQty > 0 ? { ...p, stock: Math.max(0, p.stock - boughtQty) } : p;
    });
    saveProducts(updatedProducts);

    const totalAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const newOrder: DemoOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: customerName.trim() || "مشتری تستی",
      totalAmount,
      status: "PAID",
      items: items.map((i) => ({
        productId: i.productId,
        productTitle: i.title,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        customerInputs: i.customerInputs,
        deliveryType: i.deliveryType,
      })),
      createdAt: new Date().toLocaleString("fa-IR"),
    };

    const existingOrders = loadOrders();
    saveOrders([newOrder, ...existingOrders]);
    clearCart();
    setItems([]);
    router.push("/orders");
  }

  const grandTotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">سبد خرید</h1>

      {message && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
          {message}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-slate-600">سبد خرید شما خالی است.</p>
          <Link
            href="/"
            className="inline-block mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm"
          >
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="font-bold text-slate-900">{item.title}</div>
                <div className="text-xs text-slate-600">
                  تعداد: {item.quantity} × {item.unitPrice.toLocaleString("fa-IR")} تومان
                </div>
                {Object.keys(item.customerInputs).length > 0 && (
                  <div className="pt-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1">
                    {Object.entries(item.customerInputs).map(([k, v]) => (
                      <div key={k}>
                        <span className="font-medium">{k}:</span> {v || "—"}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                <div className="font-bold text-sm text-slate-900">
                  {(item.unitPrice * item.quantity).toLocaleString("fa-IR")} تومان
                </div>
                <button
                  onClick={() => handleRemove(item.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  حذف آیتم
                </button>
              </div>
            </div>
          ))}

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                نام خریدار (برای تست)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full sm:w-72 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="font-medium text-slate-700">مبلغ قابل پرداخت:</span>
              <span className="text-lg font-bold text-slate-900">
                {grandTotal.toLocaleString("fa-IR")} تومان
              </span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
            >
              پرداخت تستی و ثبت سفارش
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
