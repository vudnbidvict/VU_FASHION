import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./prisma";
import { parseImages, parseSizes } from "./format";

// Public catalogue reads. Cached and tagged "catalog"; admin mutations call
// updateTag("catalog") so changes appear immediately.

export type CatalogProduct = {
  id: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  descVi: string;
  descEn: string;
  materialVi: string;
  materialEn: string;
  price: number;
  category: string;
  images: string[];
  sizes: string[];
  stock: number;
  featured: boolean;
  lookNumber: number | null;
  collection: { slug: string; nameVi: string; nameEn: string } | null;
};

export type CatalogCollection = {
  id: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  seasonVi: string;
  seasonEn: string;
  descVi: string;
  descEn: string;
  coverImage: string;
};

export const CATEGORIES = ["aodai", "evening", "tailoring", "outerwear", "dress", "accessory"] as const;
export type Category = (typeof CATEGORIES)[number];

const productSelect = {
  id: true,
  slug: true,
  nameVi: true,
  nameEn: true,
  descVi: true,
  descEn: true,
  materialVi: true,
  materialEn: true,
  price: true,
  category: true,
  images: true,
  sizes: true,
  stock: true,
  featured: true,
  lookNumber: true,
  collection: { select: { slug: true, nameVi: true, nameEn: true } },
} as const;

type ProductRow = Omit<CatalogProduct, "images" | "sizes"> & { images: string; sizes: string };

function toProduct(row: ProductRow): CatalogProduct {
  return { ...row, images: parseImages(row.images), sizes: parseSizes(row.sizes) };
}

export async function getCollections(): Promise<CatalogCollection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return prisma.collection.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      slug: true,
      nameVi: true,
      nameEn: true,
      seasonVi: true,
      seasonEn: true,
      descVi: true,
      descEn: true,
      coverImage: true,
    },
  });
}

export async function getCollection(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const collection = await prisma.collection.findFirst({
    where: { slug, published: true },
    select: {
      id: true,
      slug: true,
      nameVi: true,
      nameEn: true,
      seasonVi: true,
      seasonEn: true,
      descVi: true,
      descEn: true,
      coverImage: true,
      products: {
        where: { published: true },
        orderBy: [{ lookNumber: "asc" }, { id: "asc" }],
        select: productSelect,
      },
    },
  });
  if (!collection) return null;
  return { ...collection, products: collection.products.map(toProduct) };
}

export async function getProducts(category?: string): Promise<CatalogProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = await prisma.product.findMany({
    where: { published: true, ...(category ? { category } : {}) },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    select: productSelect,
  });
  return rows.map(toProduct);
}

export async function getFeaturedProducts(): Promise<CatalogProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = await prisma.product.findMany({
    where: { published: true, featured: true },
    // Stable, deliberate order: the statement pieces lead.
    orderBy: [{ price: "desc" }, { id: "asc" }],
    take: 6,
    select: productSelect,
  });
  return rows.map(toProduct);
}

export async function getProduct(slug: string): Promise<CatalogProduct | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const row = await prisma.product.findFirst({
    where: { slug, published: true },
    select: productSelect,
  });
  return row ? toProduct(row) : null;
}
