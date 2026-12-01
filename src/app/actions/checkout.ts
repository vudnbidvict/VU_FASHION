"use server";

import { z } from "zod";
import { shippingFee, parseSizes } from "@/lib/format";
import { isLocale } from "@/lib/i18n";
import { newOrderCode } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { clientIp, siteUrl } from "@/lib/site";
import { buildPaymentUrl, vnpayConfigured } from "@/lib/vnpay";

export type CheckoutState =
  | { status: "idle" }
  | {
      status: "error";
      fieldErrors: Partial<Record<FieldName, true>>;
      formError?: "cart" | "payment";
      values: Record<string, string>;
    }
  | { status: "redirect"; url: string };

type FieldName = "name" | "email" | "phone" | "address" | "city";

const itemSchema = z.object({
  productId: z.number().int().positive(),
  size: z.string().min(1).max(10),
  qty: z.number().int().min(1).max(5),
});

const schema = z.object({
  lang: z.string(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s.()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{9,11}$/)),
  address: z.string().trim().min(5).max(400),
  city: z.string().trim().min(2).max(80),
  note: z.string().trim().max(1000).optional().default(""),
  items: z.array(itemSchema).min(1).max(20),
});

export async function checkout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    items = [];
  }

  const values = Object.fromEntries(
    ["name", "email", "phone", "address", "city", "note"].map((k) => [k, String(formData.get(k) ?? "")]),
  );

  const parsed = schema.safeParse({
    lang: formData.get("lang"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    city: formData.get("city"),
    note: formData.get("note") ?? "",
    items,
  });

  if (!parsed.success) {
    const fieldErrors: Partial<Record<FieldName, true>> = {};
    let cartError = false;
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "items") cartError = true;
      else if (typeof key === "string" && ["name", "email", "phone", "address", "city"].includes(key)) {
        fieldErrors[key as FieldName] = true;
      }
    }
    return { status: "error", fieldErrors, formError: cartError ? "cart" : undefined, values };
  }

  const data = parsed.data;
  const lang = isLocale(data.lang) ? data.lang : "vi";

  // Re-price everything from the database: never trust prices from the client.
  const products = await prisma.product.findMany({
    where: { id: { in: data.items.map((i) => i.productId) }, published: true },
  });
  const lines = [];
  for (const item of data.items) {
    const p = products.find((x) => x.id === item.productId);
    if (!p || p.stock < item.qty || !parseSizes(p.sizes).includes(item.size)) {
      return { status: "error", fieldErrors: {}, formError: "cart", values };
    }
    lines.push({ product: p, size: item.size, qty: item.qty });
  }

  if (!vnpayConfigured()) {
    console.error("[checkout] VNPAY_TMN_CODE / VNPAY_HASH_SECRET are not set.");
    return { status: "error", fieldErrors: {}, formError: "payment", values };
  }

  const subtotal = lines.reduce((n, l) => n + l.product.price * l.qty, 0);
  const fee = shippingFee(subtotal);
  const code = newOrderCode();

  await prisma.order.create({
    data: {
      code,
      customerName: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      note: data.note,
      locale: lang,
      subtotal,
      shippingFee: fee,
      total: subtotal + fee,
      items: {
        create: lines.map((l) => ({
          productId: l.product.id,
          name: lang === "vi" ? l.product.nameVi : l.product.nameEn,
          size: l.size,
          price: l.product.price,
          quantity: l.qty,
        })),
      },
    },
  });

  const url = buildPaymentUrl({
    orderCode: code,
    amount: subtotal + fee,
    orderInfo: `Thanh toan don hang ${code}`,
    ipAddr: await clientIp(),
    locale: lang,
    returnUrl: `${siteUrl()}/api/vnpay/return`,
  });

  return { status: "redirect", url };
}
