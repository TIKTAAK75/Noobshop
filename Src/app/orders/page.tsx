"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DemoOrder, loadOrders } from "@/lib/mock-store";

export default function OrdersPage() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);

  useEffect(() => {
    setOrders(loadOrders());
  }, []);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">سفارش‌های من</h1>

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-slate-600">هنوز سفارشی ثبت نکرده‌اید.</p>
          <Link
            href="/"
            className="inline-block mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm"
          >
            رفتن به فروشگاه
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-sm text-slate-900">
                    شماره سفارش: {order.orderNumber}
                  </span>
                  <span className="text-xs text-slate-500 mr-3">{order.createdAt}</span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    order.status === "COMPLETED"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {order.status === "COMPLETED" ? "تحویل‌شده" : "در حال انجام"}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-700">
                {order.items.map((item, idx) => (
                  <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="font-medium">
                      {item.productTitle} — تعداد: {item.quantity}
                    </div>
                    {Object.keys(item.customerInputs).length > 0 && (
                      <div className="text-slate-500 mt-1">
                        اطلاعات ارسال‌شده:{" "}
                        {Object.entries(item.customerInputs)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" | ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600">مبلغ کل:</span>
                <span className="font-bold text-sm text-slate-900">
                  {order.totalAmount.toLocaleString("fa-IR")} تومان
                </span>
              </div>

              {order.deliveryNote && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <span className="font-bold">اطلاعات/کد تحویلی: </span>
                  {order.deliveryNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
