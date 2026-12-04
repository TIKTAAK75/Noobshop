import { ProductDynamicField } from "@/types/shop";

export interface DemoCategory {
  id: string;
  title: string;
  slug: string;
}

export interface DemoProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  stock: number;
  isActive: boolean;
  deliveryType: "MANUAL_ACCOUNT" | "CODE_OR_KEY";
  categoryId: string;
  categoryTitle: string;
  requiredFields: ProductDynamicField[];
}

export interface DemoOrderItem {
  productId: string;
  productTitle: string;
  quantity: number;
  unitPrice: number;
  customerInputs: Record<string, string>;
  deliveryType: "MANUAL_ACCOUNT" | "CODE_OR_KEY";
}

export interface DemoOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status: "PAID" | "COMPLETED";
  deliveryNote?: string;
  items: DemoOrderItem[];
  createdAt: string;
}

export const INITIAL_CATEGORIES: DemoCategory[] = [
  { id: "cat-games", title: "بازی و CP", slug: "games-cp" },
  { id: "cat-telegram", title: "تلگرام (استارز و پرمیوم)", slug: "telegram" },
  { id: "cat-ai", title: "هوش مصنوعی و کلاد", slug: "ai-cloud" },
  { id: "cat-license", title: "لایسنس و آنتی‌ویروس", slug: "licenses" },
];

export const INITIAL_PRODUCTS: DemoProduct[] = [
  {
    id: "prod-codm-cp",
    title: "بسته ۳۲۰ CP کال اف دیوتی موبایل",
    slug: "codm-320-cp",
    description: "واریز مستقیم CP به اکانت کال اف دیوتی موبایل با وارد کردن UID و ایمیل اکتیویژن.",
    imageUrl: "https://placehold.co/600x400/0f172a/ffffff?text=CODM+CP",
    price: 450000,
    stock: 25,
    isActive: true,
    deliveryType: "MANUAL_ACCOUNT",
    categoryId: "cat-games",
    categoryTitle: "بازی و CP",
    requiredFields: [
      {
        key: "uid",
        label: "UID اکانت کال اف",
        type: "text",
        required: true,
        placeholder: "مثلاً 6748291039485719201",
      },
      {
        key: "activision_email",
        label: "ایمیل اکانت اکتیویژن",
        type: "email",
        required: true,
        placeholder: "name@example.com",
      },
    ],
  },
  {
    id: "prod-tg-stars",
    title: "۱۰۰ استارز تلگرام (Telegram Stars)",
    slug: "telegram-100-stars",
    description: "ارسال سریع استارز تلگرام به آیدی یا یوزرنیم تلگرام شما.",
    imageUrl: "https://placehold.co/600x400/1d4ed8/ffffff?text=Telegram+Stars",
    price: 220000,
    stock: 50,
    isActive: true,
    deliveryType: "MANUAL_ACCOUNT",
    categoryId: "cat-telegram",
    categoryTitle: "تلگرام (استارز و پرمیوم)",
    requiredFields: [
      {
        key: "tg_username",
        label: "آیدی تلگرام",
        type: "text",
        required: true,
        placeholder: "@username",
      },
    ],
  },
  {
    id: "prod-chatgpt",
    title: "اکانت اشتراکی ChatGPT Plus (یک‌ماهه)",
    slug: "chatgpt-plus-1m",
    description: "دسترسی کامل به مدل‌های پیشرفته با تحویل اطلاعات اکانت یا فعال‌سازی.",
    imageUrl: "https://placehold.co/600x400/047857/ffffff?text=ChatGPT+Plus",
    price: 890000,
    stock: 12,
    isActive: true,
    deliveryType: "CODE_OR_KEY",
    categoryId: "cat-ai",
    categoryTitle: "هوش مصنوعی و کلاد",
    requiredFields: [
      {
        key: "contact_info",
        label: "آیدی تلگرام یا ایمیل تحویل",
        type: "text",
        required: true,
        placeholder: "@username یا ایمیل",
      },
    ],
  },
];

const PRODUCTS_KEY = "noob_shop_demo_products_v1";
const CATEGORIES_KEY = "noob_shop_demo_categories_v1";
const ORDERS_KEY = "noob_shop_demo_orders_v1";

export function loadProducts(): DemoProduct[] {
  if (typeof window === "undefined") return INITIAL_PRODUCTS;
  try {
    const raw = window.localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw) as DemoProduct[];
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: DemoProduct[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function loadCategories(): DemoCategory[] {
  if (typeof window === "undefined") return INITIAL_CATEGORIES;
  try {
    const raw = window.localStorage.getItem(CATEGORIES_KEY);
    if (!raw) {
      window.localStorage.setItem(CATEGORIES_KEY, JSON.stringify(INITIAL_CATEGORIES));
      return INITIAL_CATEGORIES;
    }
    return JSON.parse(raw) as DemoCategory[];
  } catch {
    return INITIAL_CATEGORIES;
  }
}

export function saveCategories(categories: DemoCategory[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

export function loadOrders(): DemoOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as DemoOrder[]) : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: DemoOrder[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}
