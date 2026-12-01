import "server-only";
import { randomInt } from "node:crypto";
import { formatPrice } from "./format";
import { emailLayout, escapeHtml, sendMail } from "./mail";
import { prisma } from "./prisma";
import { siteUrl } from "./site";
import type { VnpayResult } from "./vnpay";

export function newOrderCode(): string {
  const d = new Date(Date.now() + 7 * 3600 * 1000);
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `VU${ymd}${randomInt(100000, 999999)}`;
}

export type ApplyOutcome = "paid" | "failed" | "already" | "not_found" | "bad_amount" | "bad_signature";

/**
 * Applies a verified VNPay result to an order. Idempotent: only the first
 * PENDING -> PAID/FAILED transition updates stock and sends emails.
 */
export async function applyVnpayResult(r: VnpayResult): Promise<ApplyOutcome> {
  if (!r.valid) return "bad_signature";
  const order = await prisma.order.findUnique({ where: { code: r.orderCode }, include: { items: true } });
  if (!order) return "not_found";
  if (order.total !== r.amount) return "bad_amount";
  if (order.status !== "PENDING") return "already";

  if (!r.success) {
    await prisma.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: { status: "FAILED", vnpResponseCode: r.responseCode, vnpBankCode: r.bankCode },
    });
    return "failed";
  }

  const changed = await prisma.$transaction(async (tx) => {
    const res = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: {
        status: "PAID",
        paidAt: new Date(),
        vnpTransactionNo: r.transactionNo,
        vnpResponseCode: r.responseCode,
        vnpBankCode: r.bankCode,
      },
    });
    if (res.count === 0) return false;
    for (const item of order.items) {
      if (item.productId) {
        await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }
    return true;
  });
  if (!changed) return "already";

  await sendOrderEmails(order.id);
  return "paid";
}

async function sendOrderEmails(orderId: number) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;
  const vi = order.locale === "vi";
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${escapeHtml(i.name)} — ${escapeHtml(i.size)} × ${i.quantity}</td><td align="right">${formatPrice(i.price * i.quantity)}</td></tr>`,
    )
    .join("");
  const table = `<table width="100%" style="font-size:14px;border-collapse:collapse">${rows}
<tr><td style="padding-top:12px;border-top:1px solid #d6d9d2">${vi ? "Phí giao hàng" : "Delivery"}</td><td align="right" style="padding-top:12px;border-top:1px solid #d6d9d2">${formatPrice(order.shippingFee)}</td></tr>
<tr><td style="padding-top:6px"><b>${vi ? "Tổng cộng" : "Total"}</b></td><td align="right"><b>${formatPrice(order.total)}</b></td></tr></table>`;

  const link = `${siteUrl()}/${order.locale}/order/${order.code}`;
  await sendMail({
    to: order.email,
    subject: vi ? `Xác nhận đơn hàng ${order.code}` : `Order confirmation ${order.code}`,
    html: emailLayout(
      vi ? "Cảm ơn bạn đã đặt hàng" : "Thank you for your order",
      `<p style="font-size:14px;line-height:1.6">${vi ? "Chúng tôi đã nhận thanh toán cho đơn" : "We've received payment for order"} <b>${order.code}</b>. ${vi ? "Nhà mốt sẽ gọi để hẹn giờ giao hàng." : "The house will call to arrange delivery."}</p>${table}
<p style="font-size:14px;line-height:1.6;margin-top:20px">${vi ? "Giao tới" : "Delivering to"}: ${escapeHtml(order.customerName)}, ${escapeHtml(order.address)}, ${escapeHtml(order.city)}</p>
<p style="margin-top:20px"><a href="${link}" style="color:#1d2a23">${vi ? "Xem đơn hàng" : "View your order"}</a></p>`,
    ),
  });

  const notify = process.env.STORE_NOTIFY_EMAIL;
  if (notify) {
    await sendMail({
      to: notify,
      replyTo: order.email,
      subject: `[Đơn mới] ${order.code} — ${formatPrice(order.total)}`,
      html: emailLayout(
        `Đơn hàng mới ${order.code}`,
        `<p style="font-size:14px;line-height:1.6">${escapeHtml(order.customerName)} · ${escapeHtml(order.phone)} · ${escapeHtml(order.email)}<br>${escapeHtml(order.address)}, ${escapeHtml(order.city)}</p>${table}
${order.note ? `<p style="font-size:14px">Ghi chú: ${escapeHtml(order.note)}</p>` : ""}
<p><a href="${siteUrl()}/admin/orders/${order.id}" style="color:#1d2a23">Mở trong trang quản trị</a></p>`,
      ),
    });
  }
}
