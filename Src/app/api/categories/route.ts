import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createCategorySchema = z.object({
  title: z.string().min(2, "عنوان دسته‌بندی الزامی است"),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "اسلاگ باید فقط حروف کوچک انگلیسی، خط تیره و عدد باشد"),
});

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { title: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت دسته‌بندی‌ها" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createCategorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر است" },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({
      where: { slug: parsed.data.slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: "این اسلاگ قبلاً ثبت شده است" },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        title: parsed.data.title,
        slug: parsed.data.slug,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد دسته‌بندی" },
      { status: 500 }
    );
  }
}
