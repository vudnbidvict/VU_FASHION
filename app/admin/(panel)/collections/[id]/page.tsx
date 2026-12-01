import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteCollection } from "@/app/actions/admin";
import { prisma } from "@/lib/prisma";
import { ConfirmDelete } from "../../ConfirmDelete";
import { CollectionForm } from "../CollectionForm";

export const metadata: Metadata = { title: "Sửa bộ sưu tập" };

export default async function EditCollection({ params, searchParams }: PageProps<"/admin/collections/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const collection = await prisma.collection.findUnique({ where: { id: Number(id) || 0 } });
  if (!collection) notFound();

  return (
    <>
      <div className="admin-head">
        <h1>{collection.nameVi}</h1>
        <Link href={`/vi/collections/${collection.slug}`} target="_blank" className="text-link">
          Xem trên website
        </Link>
      </div>
      <CollectionForm values={collection} saved={saved === "1"} />
      <div className="admin-form" style={{ marginTop: 40 }}>
        <section className="admin-panel">
          <h2>Xoá bộ sưu tập</h2>
          <p className="admin-hint">Các sản phẩm trong bộ sưu tập vẫn được giữ lại, chỉ bỏ liên kết với bộ sưu tập này.</p>
          <ConfirmDelete
            action={deleteCollection}
            id={collection.id}
            label="Xoá bộ sưu tập"
            confirmText={`Xoá vĩnh viễn bộ sưu tập "${collection.nameVi}"? Không thể hoàn tác.`}
          />
        </section>
      </div>
    </>
  );
}
