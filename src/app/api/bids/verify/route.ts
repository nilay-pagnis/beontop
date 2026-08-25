import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = verifyPaymentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment payload" }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const ok = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!ok) {
    db.audit("signature_failed", { orderId: razorpay_order_id });
    return NextResponse.json({ error: "Payment signature verification failed" }, { status: 400 });
  }

  const pending = db.getPendingOrder(razorpay_order_id);
  if (!pending) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  try {
    const result = db.commitBid({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amountPaise: pending.amountPaise,
    });
    return NextResponse.json({
      ok: true,
      rank: result.listing.rank,
      slug: result.listing.slug,
      title: result.listing.title,
      amountPaise: result.listing.currentBidPaise,
    });
  } catch (e) {
    db.audit("commit_failed", {
      orderId: razorpay_order_id,
      error: e instanceof Error ? e.message : "unknown",
    });
    return NextResponse.json({ error: "Failed to commit bid" }, { status: 500 });
  }
}
