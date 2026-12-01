import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCartOnPaid } from "@/components/cart/ClearCartOnPaid";
import { RefreshWhilePending } from "@/components/cart/RefreshWhilePending";
import { getDictionary } from "@/dictionaries";
import { formatPrice } from "@/lib/format";
import { isLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import styles from "./order.module.css";

export const metadata: Metadata = { robots: { index: false } };

export default function OrderPage({ params }: PageProps<"/[lang]/order/[code]">) {
  return (
    <Suspense fallback={<div className="wrap section" style={{ minHeight: "60vh" }} aria-busy="true" />}>
      <OrderPageContent params={params} />
    </Suspense>
  );
}

async function OrderPageContent({ params }: Pick<PageProps<"/[lang]/order/[code]">, "params">) {
  const { lang, code } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang).order;

  // Deliberately limited fields: the order number is the only key here.
  const order = await prisma.order.findUnique({
    where: { code },
    select: {
      code: true,
      status: true,
      subtotal: true,
      shippingFee: true,
      total: true,
      items: { select: { id: true, name: true, size: true, quantity: true, price: true } },
    },
  });

  if (!order) {
    return (
      <div className="wrap section">
        <h1 className="display title-lg">{t.notFound}</h1>
      </div>
    );
  }

  const paid = ["PAID", "SHIPPED", "COMPLETED"].includes(order.status);
  const body = paid ? t.paidBody : order.status === "PENDING" ? t.pendingBody : t.failedBody;

  return (
    <div className={`wrap section ${styles.page}`}>
      {paid && <ClearCartOnPaid />}
      {order.status === "PENDING" && <RefreshWhilePending />}
      <p className={styles.code}>
        {t.code} {order.code}
      </p>
      <h1 className="display title-xl">{t.statuses[order.status] ?? order.status}</h1>
      <p className="lead">{body}</p>

      <ul className={styles.items}>
        {order.items.map((i) => (
          <li key={i.id}>
            <span>
              {i.name} · {i.size} × {i.quantity}
            </span>
            <span>{formatPrice(i.price * i.quantity)}</span>
          </li>
        ))}
        <li className={styles.total}>
          <span>{lang === "vi" ? "Tổng cộng" : "Total"}</span>
          <span>{formatPrice(order.total)}</span>
        </li>
      </ul>

      <div className={styles.actions}>
        {paid ? (
          <Link href={`/${lang}/shop`} className="btn">
            {t.continue}
          </Link>
        ) : (
          <Link href={`/${lang}/cart`} className="btn">
            {t.retry}
          </Link>
        )}
      </div>
    </div>
  );
}
