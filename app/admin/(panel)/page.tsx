import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { APPT_STATUS, Badge, ORDER_STATUS } from "./labels";

export default async function Dashboard() {
  const [pendingOrders, paidOrders, revenue, newAppts, products, lowStock, recentOrders, upcoming] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: { in: ["PAID", "SHIPPED"] } } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { in: ["PAID", "SHIPPED", "COMPLETED"] } } }),
    prisma.appointment.count({ where: { status: "NEW" } }),
    prisma.product.count({ where: { published: true } }),
    prisma.product.count({ where: { published: true, stock: { lte: 1 } } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.appointment.findMany({
      where: { status: { in: ["NEW", "CONFIRMED"] } },
      orderBy: [{ date: "asc" }, { timeSlot: "asc" }],
      take: 6,
    }),
  ]);

  return (
    <>
      <div className="admin-head">
        <h1>Tổng quan</h1>
      </div>

      <div className="admin-cards">
        <Link href="/admin/orders?status=PAID" className="admin-card">
          <strong>{paidOrders}</strong>
          <span>Đơn cần xử lý (đã thanh toán / đang giao)</span>
        </Link>
        <Link href="/admin/appointments?status=NEW" className="admin-card">
          <strong>{newAppts}</strong>
          <span>Lịch hẹn mới cần gọi xác nhận</span>
        </Link>
        <div className="admin-card">
          <strong>{formatPrice(revenue._sum.total ?? 0)}</strong>
          <span>Doanh thu đã thanh toán</span>
        </div>
        <Link href="/admin/products" className="admin-card">
          <strong>{products}</strong>
          <span>
            Sản phẩm đang bán{lowStock > 0 ? ` · ${lowStock} sắp hết hàng` : ""}
          </span>
        </Link>
        <Link href="/admin/orders?status=PENDING" className="admin-card">
          <strong>{pendingOrders}</strong>
          <span>Đơn đang chờ thanh toán</span>
        </Link>
      </div>

      <div style={{ display: "grid", gap: 32 }}>
        <section>
          <div className="admin-head">
            <h2 style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600 }}>Đơn hàng gần đây</h2>
            <Link href="/admin/orders" className="text-link">
              Tất cả đơn hàng
            </Link>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày</th>
                  <th>Trạng thái</th>
                  <th className="num">Tổng</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5}>Chưa có đơn hàng.</td>
                  </tr>
                )}
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`}>{o.code}</Link>
                    </td>
                    <td>{o.customerName}</td>
                    <td>{formatDate(o.createdAt, "vi", true)}</td>
                    <td>
                      <Badge map={ORDER_STATUS} value={o.status} />
                    </td>
                    <td className="num">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <div className="admin-head">
            <h2 style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600 }}>Lịch hẹn sắp tới</h2>
            <Link href="/admin/appointments" className="text-link">
              Tất cả lịch hẹn
            </Link>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ngày giờ</th>
                  <th>Khách</th>
                  <th>Nhà mốt</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.length === 0 && (
                  <tr>
                    <td colSpan={4}>Chưa có lịch hẹn.</td>
                  </tr>
                )}
                {upcoming.map((a) => (
                  <tr key={a.id}>
                    <td>
                      {formatDate(a.date, "vi")} · {a.timeSlot}
                    </td>
                    <td>
                      {a.name} · {a.phone}
                    </td>
                    <td>{a.boutique === "hanoi" ? "Hà Nội" : "TP. HCM"}</td>
                    <td>
                      <Badge map={APPT_STATUS} value={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
