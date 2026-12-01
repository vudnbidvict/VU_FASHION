import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { Badge, ORDER_STATUS } from "../labels";

export const metadata: Metadata = { title: "Đơn hàng" };

export default async function OrdersAdmin({ searchParams }: PageProps<"/admin/orders">) {
  const { status } = await searchParams;
  const filter = typeof status === "string" && status in ORDER_STATUS ? status : undefined;
  const orders = await prisma.order.findMany({
    where: filter ? { status: filter } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { items: true } } },
  });

  return (
    <>
      <div className="admin-head">
        <h1>Đơn hàng</h1>
      </div>
      <nav className="filter-tabs" aria-label="Lọc theo trạng thái">
        <Link href="/admin/orders" aria-current={!filter ? "page" : undefined}>
          Tất cả
        </Link>
        {Object.entries(ORDER_STATUS).map(([key, s]) => (
          <Link key={key} href={`/admin/orders?status=${key}`} aria-current={filter === key ? "page" : undefined}>
            {s.label}
          </Link>
        ))}
      </nav>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Ngày đặt</th>
              <th>Khách hàng</th>
              <th>Điện thoại</th>
              <th className="num">Số món</th>
              <th>Trạng thái</th>
              <th className="num">Tổng</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan={7}>Không có đơn hàng nào{filter ? " ở trạng thái này" : ""}.</td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link href={`/admin/orders/${o.id}`}>{o.code}</Link>
                </td>
                <td>{formatDate(o.createdAt, "vi", true)}</td>
                <td>{o.customerName}</td>
                <td>{o.phone}</td>
                <td className="num">{o._count.items}</td>
                <td>
                  <Badge map={ORDER_STATUS} value={o.status} />
                </td>
                <td className="num">{formatPrice(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
