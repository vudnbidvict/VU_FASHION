import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, parseImages } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABEL } from "../labels";

export const metadata: Metadata = { title: "Sản phẩm" };

export default async function ProductsAdmin() {
  const products = await prisma.product.findMany({
    orderBy: [{ updatedAt: "desc" }],
    include: { collection: { select: { nameVi: true } } },
  });

  return (
    <>
      <div className="admin-head">
        <h1>Sản phẩm</h1>
        <Link href="/admin/products/new" className="btn">
          Thêm sản phẩm
        </Link>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th aria-label="Ảnh" />
              <th>Tên</th>
              <th>Danh mục</th>
              <th>Bộ sưu tập</th>
              <th className="num">Giá</th>
              <th className="num">Tồn kho</th>
              <th>Hiển thị</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const [img] = parseImages(p.images);
              return (
                <tr key={p.id}>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
                    {img && <img src={img} alt="" className="admin-thumb" loading="lazy" />}
                  </td>
                  <td>
                    <Link href={`/admin/products/${p.id}`}>{p.nameVi}</Link>
                    {p.featured && <span className="admin-hint"> · tiêu biểu</span>}
                  </td>
                  <td>{CATEGORY_LABEL[p.category] ?? p.category}</td>
                  <td>{p.collection?.nameVi ?? "—"}</td>
                  <td className="num">{formatPrice(p.price)}</td>
                  <td className="num">
                    {p.stock <= 1 ? (
                      <span className="badge" data-tone={p.stock === 0 ? "bad" : "warn"}>
                        {p.stock}
                      </span>
                    ) : (
                      p.stock
                    )}
                  </td>
                  <td>{p.published ? "Đang bán" : "Ẩn"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
