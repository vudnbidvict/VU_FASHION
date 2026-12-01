import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setOrderStatus } from "@/app/actions/admin";
import { formatDate, formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { Badge, ORDER_STATUS } from "../../labels";

export const metadata: Metadata = { title: "Chi tiết đơn hàng" };

export default async function OrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id: Number(id) || 0 }, include: { items: true } });
  if (!order) notFound();

  return (
    <>
      <div className="admin-head">
        <h1>Đơn {order.code}</h1>
        <Link href="/admin/orders" className="text-link">
          Quay lại danh sách
        </Link>
      </div>

      <div className="admin-form">
        <section className="admin-panel">
          <h2>Trạng thái</h2>
          <div className="admin-actions">
            <Badge map={ORDER_STATUS} value={order.status} />
            <form action={setOrderStatus} className="inline-form">
              <input type="hidden" name="id" value={order.id} />
              <label htmlFor="status" className="visually-hidden">
                Đổi trạng thái
              </label>
              <select id="status" name="status" defaultValue={order.status}>
                {Object.entries(ORDER_STATUS).map(([key, s]) => (
                  <option key={key} value={key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-small">
                Cập nhật
              </button>
            </form>
          </div>
          <p className="admin-hint">
            Đặt lúc {formatDate(order.createdAt, "vi", true)}
            {order.paidAt && ` · Thanh toán lúc ${formatDate(order.paidAt, "vi", true)}`}
            {order.vnpTransactionNo && ` · Mã GD VNPay ${order.vnpTransactionNo}`}
            {order.vnpBankCode && ` · Ngân hàng ${order.vnpBankCode}`}
            {order.vnpResponseCode && order.vnpResponseCode !== "00" && ` · Mã lỗi VNPay ${order.vnpResponseCode}`}
          </p>
        </section>

        <section className="admin-panel">
          <h2>Khách hàng và giao hàng</h2>
          <dl style={{ margin: 0, display: "grid", gap: 6 }}>
            <div>
              <dt className="admin-hint">Họ tên</dt>
              <dd style={{ margin: 0 }}>{order.customerName}</dd>
            </div>
            <div>
              <dt className="admin-hint">Liên hệ</dt>
              <dd style={{ margin: 0 }}>
                <a href={`tel:${order.phone}`}>{order.phone}</a> · <a href={`mailto:${order.email}`}>{order.email}</a>
              </dd>
            </div>
            <div>
              <dt className="admin-hint">Địa chỉ</dt>
              <dd style={{ margin: 0 }}>
                {order.address}, {order.city}
              </dd>
            </div>
            {order.note && (
              <div>
                <dt className="admin-hint">Ghi chú</dt>
                <dd style={{ margin: 0, whiteSpace: "pre-wrap" }}>{order.note}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="admin-panel">
          <h2>Sản phẩm</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Size</th>
                  <th className="num">SL</th>
                  <th className="num">Đơn giá</th>
                  <th className="num">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.productId ? <Link href={`/admin/products/${i.productId}`}>{i.name}</Link> : i.name}</td>
                    <td>{i.size}</td>
                    <td className="num">{i.quantity}</td>
                    <td className="num">{formatPrice(i.price)}</td>
                    <td className="num">{formatPrice(i.price * i.quantity)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={4}>Phí giao hàng</td>
                  <td className="num">{formatPrice(order.shippingFee)}</td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <strong>Tổng cộng</strong>
                  </td>
                  <td className="num">
                    <strong>{formatPrice(order.total)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
