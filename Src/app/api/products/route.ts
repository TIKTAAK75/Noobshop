import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const dynamicFieldSchema = z.object({
  key: z.string().min(1).regex(/^[a-zA-Z0-9_]+$/),
  label: z.string().min(1),
  type: z.enum(["text", "email", "number", "textarea"]),
  required: z.boolean(),
  placeholder: z.string().optional(),
});

const createProductSchema = z.object({
  title: z.string().min(2, "عنوان محصول الزامی است"),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "اسلاگ باید فقط حروف کوچک انگلیسی، عدد و خط تیره باشد"),
  description: z.string().min(3, "توضیحات محصول الزامی است"),
  imageUrl: z.string().min(1, "آدرس تصویر الزامی است"),
  price: z.coerce.number().int().min(0, "قیمت نمی‌تواند منفی باشد"),
  stock: z.coerce.number().int().min(0, "موجودی نمی‌تواند منفی باشد"),
  isActive: z.boolean().optional().default(true),
  deliveryType: z.enum(["MANUAL_ACCOUNT", "CODE_OR_KEY"]).default("MANUAL_ACCOUNT"),
  categoryId: z.string().min(1, "انتخاب دسته‌بندی الزامی است"),
  requiredFields: z.array(dynamicFieldSchema).optional().default([]),
});

export async function GET(req: NextRequest) {
  try {
    const categorySlug = req.nextUrl.searchParams.get("category");

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(categorySlug && categorySlug !== "all"
          ? { category: { slug: categorySlug } }
          : {}),
      },
      include: {
        category: true,
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت محصولات" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات محصول نامعتبر است" },
        { status: 400 }
      );
    }

    const existingSlug = await prisma.product.findUnique({
      where: { slug: parsed.data.slug },
    });

    if (existingSlug) {
      return NextResponse.json(
        { error: "محصولی با این اسلاگ قبلاً ثبت شده است" },
        { status: 409 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { error: "دسته‌بندی انتخاب‌شده وجود ندارد" },
        { status: 404 }
      );
    }

    const product = await prisma.product.create({
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug,
        description: parsed.data.description,
        imageUrl: parsed.data.imageUrl,
        price: parsed.data.price,
        stock: parsed.data.stock,
        isActive: parsed.data.isActive,
        deliveryType: parsed.data.deliveryType,
        categoryId: parsed.data.categoryId,
        requiredFields: parsed.data.requiredFields,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت محصول جدید" },
      { status: 500 }
    );
  }
}
