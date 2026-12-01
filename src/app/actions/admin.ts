"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CATEGORIES } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { saveImage } from "@/lib/uploads";

export type FormState = { error?: string; ok?: string };

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Đường dẫn (slug) chỉ gồm chữ thường không dấu, số và dấu gạch ngang.");

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** Uploads any files from the "uploads" input and returns their URLs. */
async function collectUploads(formData: FormData): Promise<string[]> {
  const urls: string[] = [];
  for (const entry of formData.getAll("uploads")) {
    if (entry instanceof File && entry.size > 0) urls.push(await saveImage(entry));
  }
  return urls;
}

function prismaMessage(err: unknown): string {
  if (typeof err === "object" && err && "code" in err && (err as { code: string }).code === "P2002") {
    return "Đường dẫn (slug) này đã được dùng. Hãy chọn đường dẫn khác.";
  }
  return err instanceof Error ? err.message : "Đã có lỗi khi lưu. Hãy thử lại.";
}

// ---------------------------------------------------------------- Products

const productSchema = z.object({
  slug: slugSchema,
  nameVi: z.string().trim().min(1, "Hãy nhập tên tiếng Việt.").max(160),
  nameEn: z.string().trim().min(1, "Hãy nhập tên tiếng Anh.").max(160),
  descVi: z.string().trim().max(5000),
  descEn: z.string().trim().max(5000),
  materialVi: z.string().trim().max(200),
  materialEn: z.string().trim().max(200),
  price: z.coerce.number().int("Giá phải là số nguyên (VND).").min(0).max(10_000_000_000),
  category: z.enum(CATEGORIES, { message: "Hãy chọn danh mục." }),
  sizes: z
    .string()
    .trim()
    .transform((v) =>
      v
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .join(","),
    )
    .pipe(z.string().min(1, "Hãy nhập ít nhất một size, ví dụ: S,M,L.")),
  stock: z.coerce.number().int().min(0).max(100000),
  lookNumber: z.union([z.literal("").transform(() => null), z.coerce.number().int().min(1).max(999)]),
  collectionId: z.union([z.literal("").transform(() => null), z.coerce.number().int().positive()]),
  featured: z.boolean(),
  published: z.boolean(),
});

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);

  const parsed = productSchema.safeParse({
    ...Object.fromEntries(
      ["slug", "nameVi", "nameEn", "descVi", "descEn", "materialVi", "materialEn", "price", "category", "sizes", "stock", "lookNumber", "collectionId"].map(
        (k) => [k, text(formData, k)],
      ),
    ),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };

  let images: string[];
  try {
    const kept = text(formData, "images")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s.startsWith("https://") || s.startsWith("/api/media/"));
    images = [...kept, ...(await collectUploads(formData))];
  } catch (err) {
    return { error: prismaMessage(err) };
  }
  if (images.length === 0) return { error: "Hãy thêm ít nhất một ảnh (dán đường dẫn hoặc tải ảnh lên)." };

  const data = { ...parsed.data, images: JSON.stringify(images) };
  let savedId = id;
  try {
    if (id) await prisma.product.update({ where: { id }, data });
    else savedId = (await prisma.product.create({ data })).id;
  } catch (err) {
    return { error: prismaMessage(err) };
  }
  updateTag("catalog");
  redirect(`/admin/products/${savedId}?saved=1`);
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) {
    // Orders keep their own copy of name and price; the link is set to null.
    await prisma.product.delete({ where: { id } });
    updateTag("catalog");
  }
  redirect("/admin/products");
}

// ------------------------------------------------------------- Collections

const collectionSchema = z.object({
  slug: slugSchema,
  nameVi: z.string().trim().min(1, "Hãy nhập tên tiếng Việt.").max(120),
  nameEn: z.string().trim().min(1, "Hãy nhập tên tiếng Anh.").max(120),
  seasonVi: z.string().trim().max(80),
  seasonEn: z.string().trim().max(80),
  descVi: z.string().trim().max(5000),
  descEn: z.string().trim().max(5000),
  sortOrder: z.coerce.number().int().min(0).max(999),
  published: z.boolean(),
});

export async function saveCollection(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const parsed = collectionSchema.safeParse({
    ...Object.fromEntries(
      ["slug", "nameVi", "nameEn", "seasonVi", "seasonEn", "descVi", "descEn", "sortOrder"].map((k) => [k, text(formData, k)]),
    ),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };

  let coverImage = text(formData, "coverImage");
  try {
    const [uploaded] = await collectUploads(formData);
    if (uploaded) coverImage = uploaded;
  } catch (err) {
    return { error: prismaMessage(err) };
  }
  if (!coverImage) return { error: "Hãy thêm ảnh bìa." };

  const data = { ...parsed.data, coverImage };
  let savedId = id;
  try {
    if (id) await prisma.collection.update({ where: { id }, data });
    else savedId = (await prisma.collection.create({ data })).id;
  } catch (err) {
    return { error: prismaMessage(err) };
  }
  updateTag("catalog");
  redirect(`/admin/collections/${savedId}?saved=1`);
}

export async function deleteCollection(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) {
    await prisma.collection.delete({ where: { id } }); // products keep existing, unlinked
    updateTag("catalog");
  }
  redirect("/admin/collections");
}

// ------------------------------------------------- Orders & appointments

const ORDER_STATUSES = ["PENDING", "PAID", "FAILED", "CANCELLED", "SHIPPED", "COMPLETED"] as const;
const APPT_STATUSES = ["NEW", "CONFIRMED", "DONE", "CANCELLED"] as const;

export async function setOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = z.enum(ORDER_STATUSES).safeParse(formData.get("status"));
  if (id && status.success) {
    await prisma.order.update({ where: { id }, data: { status: status.data } });
  }
  redirect(`/admin/orders/${id}`);
}

export async function setAppointmentStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = z.enum(APPT_STATUSES).safeParse(formData.get("status"));
  if (id && status.success) {
    await prisma.appointment.update({ where: { id }, data: { status: status.data } });
  }
  const back = String(formData.get("back") ?? "");
  redirect(back.startsWith("/admin/appointments") ? back : "/admin/appointments");
}
