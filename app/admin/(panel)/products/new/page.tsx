import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default async function NewProduct() {
  const collections = await prisma.collection.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, nameVi: true } });
  return (
    <>
      <div className="admin-head">
        <h1>Thêm sản phẩm</h1>
      </div>
      <ProductForm
        collections={collections}
        values={{
          slug: "",
          nameVi: "",
          nameEn: "",
          descVi: "",
          descEn: "",
          materialVi: "",
          materialEn: "",
          price: "",
          category: "aodai",
          sizes: "XS,S,M,L",
          stock: 1,
          lookNumber: null,
          collectionId: null,
          featured: false,
          published: true,
          images: [],
        }}
      />
    </>
  );
}
