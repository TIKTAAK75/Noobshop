"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  DemoCategory,
  DemoOrder,
  DemoProduct,
  loadCategories,
  loadOrders,
  loadProducts,
  saveCategories,
  saveOrders,
  saveProducts,
} from "@/lib/mock-store";
import { DynamicFieldType, ProductDynamicField } from "@/types/shop";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<DemoProduct[]>([]);
  const [categories, setCategories] = useState<DemoCategory[]>([]);
  const [orders, setOrders] = useState<DemoOrder[]>([]);

  // فرم دسته‌بندی جدید
  const [catTitle, setCatTitle] = useState("");
  const [catSlug, setCatSlug] = useState("");

  // فرم محصول جدید
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(
    "https://placehold.co/600x400/1e293b/ffffff?text=Digital+Product"
  );
  const [price, setPrice] = useState<number>(100000);
  const [stock, setStock] = useState<number>(10);
  const [categoryId, setCategoryId] = useState<string>("");
  const [deliveryType, setDeliveryType] = useState<"MANUAL_ACCOUNT" | "CODE_OR_KEY">(
    "MANUAL_ACCOUNT"
  );
  const [customFields, setCustomFields] = useState<ProductDynamicField[]>([
    {
      key: "customer_target",
      label: "آیدی یا اطلاعات اکانت مشتری",
      type: "text",
      required: true,
      placeholder: "@username یا UID",
    },
  ]);

  // فیلد موقت برای اضافه کردن به لیست فیلدهای محصول
  const [fieldKey, setFieldKey] = useState("");
  const [fieldLabel, setFieldLabel] = useState("");
  const [fieldType, setFieldType] = useState<DynamicFieldType>("text");
  const [fieldRequired, setFieldRequired] = useState(true);
  const [fieldPlaceholder, setFieldPlaceholder] = useState("");

  // متن تحویل برای هر سفارش
  const [deliveryInputs, setDeliveryInputs] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const loadedCats = loadCategories();
    const loadedProds = loadProducts();
    const loadedOrds = loadOrders();
    setCategories(loadedCats);
    setProducts(loadedProds);
    setOrders(loadedOrds);
    if (loadedCats[0]) {
      setCategoryId(loadedCats[0].id);
    }
  }, []);

  function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    const cleanTitle = catTitle.trim();
    const cleanSlug = catSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-");

    if (!cleanTitle || !cleanSlug) {
      setNotice("عنوان و اسلاگ انگلیسی دسته‌بندی را وارد کن.");
      return;
    }

    const newCat: DemoCategory = {
      id: `cat-${Date.now()}`,
      title: cleanTitle,
      slug: cleanSlug,
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    saveCategories(updated);
    setCategoryId(newCat.id);
    setCatTitle("");
    setCatSlug("");
    setNotice("دسته‌بندی جدید اضافه شد.");
  }

  function handleAddField() {
    const cleanKey = fieldKey
      .trim()
      .replace(/[^a-zA-Z0-9_]/g, "_")
      .toLowerCase();
    const cleanLabel = fieldLabel.trim();
    if (!cleanKey || !cleanLabel) {
      setNotice("برای فیلد سفارشی هم کلید انگلیسی و هم عنوان فارسی وارد کن.");
      return;
    }

    setCustomFields((prev) => [
      ...prev,
      {
        key: cleanKey,
        label: cleanLabel,
        type: fieldType,
        required: fieldRequired,
        placeholder: fieldPlaceholder.trim() || undefined,
      },
    ]);
    setFieldKey("");
    setFieldLabel("");
    setFieldPlaceholder("");
    setNotice("فیلد سفارشی به محصول اضافه شد.");
  }

  function handleRemoveField(key: string) {
    setCustomFields((prev) => prev.filter((f) => f.key !== key));
  }

  function handleCreateProduct(e: FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanSlug =
      slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-") || `product-${Date.now()}`;

    if (!cleanTitle || !categoryId) {
      setNotice("عنوان محصول و دسته‌بندی الزامی است.");
      return;
    }

    const selectedCat = categories.find((c) => c.id === categoryId);
    const newProduct: DemoProduct = {
      id: `prod-${Date.now()}`,
      title: cleanTitle,
      slug: cleanSlug,
      description: description.trim() || "محصول دیجیتال قابل تحویل.",
      imageUrl: imageUrl.trim() || "https://placehold.co/600x400/1e293b/ffffff?text=Shop",
      price: Math.max(0, Number(price) || 0),
      stock: Math.max(0, Number(stock) || 0),
      isActive: true,
      deliveryType,
      categoryId,
      categoryTitle: selectedCat?.title || "عمومی",
      requiredFields: customFields,
    };

    const updated = [newProduct, ...products];
    setProducts(updated);
    saveProducts(updated);

    setTitle("");
    setSlug("");
    setDescription("");
    setNotice(`محصول «${newProduct.title}» ثبت شد.`);
  }

  function handleQuickStockOrPrice(id: string, nextPrice: number, nextStock: number) {
    const updated = products.map((p) =>
      p.id === id
        ? { ...p, price: Math.max(0, nextPrice), stock: Math.max(0, nextStock) }
        : p
    );
    setProducts(updated);
    saveProducts(updated);
    setNotice("قیمت و موجودی محصول به‌روزرسانی شد.");
  }

  function handleDeleteProduct(id: string) {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    saveProducts(updated);
    setNotice("محصول حذف شد.");
  }

  function handleDeliverOrder(orderId: string) {
    const note = (deliveryInputs[orderId] || "").trim();
    if (!note) {
      setNotice("کد لایسنس، اطلاعات اکانت یا توضیح انجام سفارش را وارد کن.");
      return;
    }
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status: "COMPLETED" as const, deliveryNote: note } : o
    );
    setOrders(updated);
    saveOrders(updated);
    setNotice("سفارش تحویل داده شد و وضعیت آن به تکمیل‌شده تغییر کرد.");
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">پنل مدیریت فروشگاه</h1>
        <p className="text-sm text-slate-600 mt-1">
          محصول بساز، فیلدهای اطلاعات مشتری را مشخص کن، موجودی را تغییر بده و سفارش‌ها را تحویل بده.
        </p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm">
          {notice}
        </div>
      )}

      {/* بخش ساخت دسته‌بندی و محصول */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddCategory}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 h-fit"
        >
          <h2 className="font-bold text-base text-slate-900">دسته‌بندی جدید</h2>
          <div>
            <label className="block text-xs text-slate-700 mb-1">عنوان فارسی</label>
            <input
              type="text"
              placeholder="مثلاً: تلگرام یا هوش مصنوعی"
              value={catTitle}
              onChange={(e) => setCatTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-700 mb-1">اسلاگ انگلیسی</label>
            <input
              type="text"
              placeholder="مثلاً: telegram-stars"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
          >
            افزودن دسته‌بندی
          </button>
        </form>

        <form
          onSubmit={handleCreateProduct}
          className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <h2 className="font-bold text-base text-slate-900">افزودن محصول جدید</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-700 mb-1">عنوان محصول</label>
              <input
                type="text"
                placeholder="مثلاً: پرمیوم تلگرام ۳ ماهه"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">اسلاگ لینک (انگلیسی)</label>
              <input
                type="text"
                placeholder="مثلاً: tg-premium-3m"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-700 mb-1">دسته‌بندی</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">قیمت (تومان)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">موجودی اولیه</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-700 mb-1">لینک تصویر محصول</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">نوع تحویل</label>
              <select
                value={deliveryType}
                onChange={(e) =>
                  setDeliveryType(e.target.value as "MANUAL_ACCOUNT" | "CODE_OR_KEY")
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="MANUAL_ACCOUNT">انجام روی اکانت/آیدی مشتری</option>
                <option value="CODE_OR_KEY">ارسال کد لایسنس / اکانت / گیفت</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-700 mb-1">توضیحات</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیحات محصول برای مشتری..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {/* فیلدساز داینامیک اطلاعات مشتری */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-xs font-bold text-slate-800">
              فیلدهای اطلاعاتی که مشتری باید موقع خرید پر کند:
            </div>

            <div className="flex flex-wrap gap-2">
              {customFields.map((f) => (
                <span
                  key={f.key}
                  className="inline-flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs"
                >
                  <span>
                    {f.label} ({f.key})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveField(f.key)}
                    className="text-red-600 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="کلید (مثلاً uid)"
                value={fieldKey}
                onChange={(e) => setFieldKey(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              />
              <input
                type="text"
                placeholder="عنوان (مثلاً UID بازی)"
                value={fieldLabel}
                onChange={(e) => setFieldLabel(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              />
              <input
                type="text"
                placeholder="راهنما (اختیاری)"
                value={fieldPlaceholder}
                onChange={(e) => setFieldPlaceholder(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
              />
              <div className="flex items-center gap-2">
                <select
                  value={fieldType}
                  onChange={(e) => setFieldType(e.target.value as DynamicFieldType)}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs bg-white"
                >
                  <option value="text">متن</option>
                  <option value="email">ایمیل</option>
                  <option value="number">عدد</option>
                  <option value="textarea">متن بلند</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddField}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs whitespace-nowrap"
                >
                  + فیلد
                </button>
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={fieldRequired}
                onChange={(e) => setFieldRequired(e.target.checked)}
              />
              پر کردن این فیلد اجباری باشد
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
          >
            ثبت محصول در فروشگاه
          </button>
        </form>
      </div>

      {/* لیست محصولات و ویرایش سریع */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-base text-slate-900">
          محصولات ثبت‌شده ({products.length})
        </h2>
        <div className="divide-y divide-slate-100">
          {products.map((p) => (
            <div
              key={p.id}
              className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm text-slate-900">{p.title}</div>
                <div className="text-xs text-slate-500">
                  دسته: {p.categoryTitle} | تعداد فیلد مشتری: {p.requiredFields.length}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  defaultValue={p.price}
                  id={`price-${p.id}`}
                  className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                />
                <input
                  type="number"
                  defaultValue={p.stock}
                  id={`stock-${p.id}`}
                  className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const nextPrice = Number(
                      (document.getElementById(`price-${p.id}`) as HTMLInputElement)?.value
                    );
                    const nextStock = Number(
                      (document.getElementById(`stock-${p.id}`) as HTMLInputElement)?.value
                    );
                    handleQuickStockOrPrice(p.id, nextPrice, nextStock);
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs"
                >
                  ذخیره
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p.id)}
                  className="px-3 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* مدیریت و تحویل سفارش‌ها */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-base text-slate-900">
          سفارش‌های مشتریان و تحویل ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-sm text-slate-500">هنوز سفارشی ثبت نشده است.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-slate-900">
                    سفارش {order.orderNumber} — {order.customerName}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold">
                      {order.totalAmount.toLocaleString("fa-IR")} تومان
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full font-medium ${
                        order.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {order.status === "COMPLETED" ? "تحویل‌شده" : "در انتظار تحویل"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1"
                    >
                      <div className="font-semibold text-slate-800">
                        {item.productTitle} × {item.quantity}
                      </div>
                      {Object.keys(item.customerInputs).length > 0 && (
                        <div className="text-slate-600">
                          اطلاعات مشتری:{" "}
                          {Object.entries(item.customerInputs)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(" | ")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {order.deliveryNote ? (
                  <div className="text-xs bg-emerald-50 border border-emerald-200 text-emerald-900 p-2.5 rounded-lg">
                    تحویل داده‌شده: {order.deliveryNote}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="کد لایسنس، اطلاعات اکانت یا تایید انجام سفارش را وارد کن..."
                      value={deliveryInputs[order.id] || ""}
                      onChange={(e) =>
                        setDeliveryInputs((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeliverOrder(order.id)}
                      className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                    >
                      ثبت و تحویل سفارش
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
