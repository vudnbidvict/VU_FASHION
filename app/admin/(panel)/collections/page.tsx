import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bộ sưu tập" };

export default async function CollectionsAdmin() {
  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <>
      <div className="admin-head">
        <h1>Bộ sưu tập</h1>
        <Link href="/admin/collections/new" className="btn">
          Thêm bộ sưu tập
        </Link>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th aria-label="Ảnh bìa" />
              <th>Tên</th>
              <th>Mùa</th>
              <th className="num">Sản phẩm</th>
              <th className="num">Thứ tự</th>
              <th>Hiển thị</th>
            </tr>
          </thead>
          <tbody>
            {collections.map((c) => (
              <tr key={c.id}>
                <td>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
                  <img src={c.coverImage} alt="" className="admin-thumb" loading="lazy" />
                </td>
                <td>
                  <Link href={`/admin/collections/${c.id}`}>{c.nameVi}</Link>
                </td>
                <td>{c.seasonVi}</td>
                <td className="num">{c._count.products}</td>
                <td className="num">{c.sortOrder}</td>
                <td>{c.published ? "Hiển thị" : "Ẩn"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
