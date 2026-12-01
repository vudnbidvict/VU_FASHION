import { connection, type NextRequest } from "next/server";
import { applyVnpayResult } from "@/lib/orders";
import { verifyReturn } from "@/lib/vnpay";

// Server-to-server payment notification (IPN) from VNPay.
// Register this URL in the VNPay merchant portal: https://<domain>/api/vnpay/ipn
// Response codes follow the VNPay specification.
export async function GET(request: NextRequest) {
  await connection();
  try {
    const result = verifyReturn(request.nextUrl.searchParams);
    switch (await applyVnpayResult(result)) {
      case "bad_signature":
        return Response.json({ RspCode: "97", Message: "Invalid signature" });
      case "not_found":
        return Response.json({ RspCode: "01", Message: "Order not found" });
      case "bad_amount":
        return Response.json({ RspCode: "04", Message: "Invalid amount" });
      case "already":
        return Response.json({ RspCode: "02", Message: "Order already confirmed" });
      default:
        return Response.json({ RspCode: "00", Message: "Confirm Success" });
    }
  } catch (err) {
    console.error("[vnpay ipn]", err);
    return Response.json({ RspCode: "99", Message: "Unknown error" });
  }
}
