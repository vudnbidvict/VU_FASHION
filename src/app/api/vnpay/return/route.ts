import { NextResponse, type NextRequest } from "next/server";
import { connection } from "next/server";
import { applyVnpayResult } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/site";
import { verifyReturn } from "@/lib/vnpay";

// The customer's browser lands here after paying on VNPay.
// The IPN endpoint is the authoritative confirmation; this handler applies the
// same (idempotent) update so the customer sees the result immediately.
export async function GET(request: NextRequest) {
  await connection();
  const result = verifyReturn(request.nextUrl.searchParams);
  const order = result.orderCode
    ? await prisma.order.findUnique({ where: { code: result.orderCode }, select: { code: true, locale: true } })
    : null;

  if (!order) return NextResponse.redirect(`${siteUrl()}/vi`);
  if (result.valid) await applyVnpayResult(result);

  return NextResponse.redirect(`${siteUrl()}/${order.locale}/order/${order.code}`);
}
