import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// VNPay payment gateway v2.1.0.
// The encoding below mirrors VNPay's official Node.js sample: keys sorted,
// values URL-encoded with spaces as "+", signed with HMAC-SHA512.

type Params = Record<string, string>;

export function vnpayConfigured(): boolean {
  return Boolean(process.env.VNPAY_TMN_CODE && process.env.VNPAY_HASH_SECRET);
}

function encode(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, "+");
}

function canonical(params: Params): string {
  return Object.keys(params)
    .sort()
    .map((k) => `${encode(k)}=${encode(params[k])}`)
    .join("&");
}

function sign(data: string): string {
  const secret = process.env.VNPAY_HASH_SECRET ?? "";
  return createHmac("sha512", secret).update(Buffer.from(data, "utf-8")).digest("hex");
}

/** yyyyMMddHHmmss in Vietnam time (GMT+7), as VNPay expects. */
function vnTime(date: Date): string {
  const d = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    d.getUTCFullYear() +
    p(d.getUTCMonth() + 1) +
    p(d.getUTCDate()) +
    p(d.getUTCHours()) +
    p(d.getUTCMinutes()) +
    p(d.getUTCSeconds())
  );
}

export function buildPaymentUrl(input: {
  orderCode: string;
  amount: number; // VND
  orderInfo: string;
  ipAddr: string;
  locale: "vi" | "en";
  returnUrl: string;
}): string {
  const now = new Date();
  const params: Params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: process.env.VNPAY_TMN_CODE ?? "",
    vnp_Locale: input.locale === "en" ? "en" : "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: input.orderCode,
    // Plain ASCII keeps the signature stable across banks.
    vnp_OrderInfo: input.orderInfo.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d"),
    vnp_OrderType: "other",
    vnp_Amount: String(Math.round(input.amount) * 100),
    vnp_ReturnUrl: input.returnUrl,
    vnp_IpAddr: input.ipAddr || "127.0.0.1",
    vnp_CreateDate: vnTime(now),
    vnp_ExpireDate: vnTime(new Date(now.getTime() + 15 * 60 * 1000)),
  };
  const query = canonical(params);
  const base = process.env.VNPAY_PAYMENT_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
  return `${base}?${query}&vnp_SecureHash=${sign(query)}`;
}

export type VnpayResult = {
  valid: boolean;
  orderCode: string;
  amount: number; // VND
  responseCode: string;
  transactionStatus: string;
  transactionNo: string;
  bankCode: string;
  success: boolean;
};

/** Verifies the signature of a VNPay return/IPN query string. */
export function verifyReturn(search: URLSearchParams): VnpayResult {
  const params: Params = {};
  search.forEach((value, key) => {
    if (key.startsWith("vnp_") && key !== "vnp_SecureHash" && key !== "vnp_SecureHashType") {
      params[key] = value;
    }
  });
  const received = (search.get("vnp_SecureHash") ?? "").toLowerCase();
  const expected = sign(canonical(params));
  const valid =
    received.length === expected.length &&
    timingSafeEqual(Buffer.from(received, "utf-8"), Buffer.from(expected, "utf-8"));

  const responseCode = params.vnp_ResponseCode ?? "";
  const transactionStatus = params.vnp_TransactionStatus ?? "";
  return {
    valid,
    orderCode: params.vnp_TxnRef ?? "",
    amount: Math.round(Number(params.vnp_Amount ?? "0") / 100),
    responseCode,
    transactionStatus,
    transactionNo: params.vnp_TransactionNo ?? "",
    bankCode: params.vnp_BankCode ?? "",
    success: responseCode === "00" && transactionStatus === "00",
  };
}
