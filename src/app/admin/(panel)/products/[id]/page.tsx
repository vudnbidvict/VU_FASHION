import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/actions/admin";
import { parseImages } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { ConfirmDelete } from "../../ConfirmDelete";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const product = await prisma.product.findUnique({ where: { id: Number(id) || 0 } });
  if (!product) notFound();
  const collections = await prisma.collection.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, nameVi: true } });

  return (
    <>
      <div className="admin-head">
        <h1>{product.nameVi}</h1>
        <Link href={`/vi/product/${product.slug}`} target="_blank" className="text-link">
          Xem trên website
        </Link>
      </div>
      <ProductForm
        saved={saved === "1"}
        collections={collections}
        values={{ ...product, images: parseImages(product.images) }}
      />
      <div className="admin-form" style={{ marginTop: 40 }}>
        <section className="admin-panel">
          <h2>Xoá sản phẩm</h2>
          <p className="admin-hint">
            Xoá vĩnh viễn sản phẩm này khỏi website. Đơn hàng cũ vẫn giữ tên và giá. Nếu chỉ muốn tạm ngừng bán, hãy bỏ chọn
            &ldquo;Đang bán&rdquo;.
          </p>
          <ConfirmDelete action={deleteProduct} id={product.id} label="Xoá sản phẩm" confirmText={`Xoá vĩnh viễn "${product.nameVi}"? Không thể hoàn tác.`} />
        </section>
      </div>
    </>
  );
}
