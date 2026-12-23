import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/server/firebase-admin";
import { validWebhookSignature, verifyPayment } from "@/lib/server/checkout/payments";

export async function POST(request: Request) {
  const rawBody = await request.text(); try { if (!validWebhookSignature("paystack", rawBody, request.headers.get("x-paystack-signature"))) return NextResponse.json({ error: "Invalid signature" }, { status: 401 }); const event = JSON.parse(rawBody) as { event?: string; data?: { reference?: string; metadata?: { quoteId?: string; customerId?: string } } }; if (event.event !== "charge.success" || !event.data?.reference || !event.data.metadata?.quoteId || !event.data.metadata.customerId) return NextResponse.json({ received: true }); const result = await verifyPayment(event.data.metadata.customerId, event.data.metadata.quoteId, "paystack", event.data.reference); await getAdminDb().collection("payments").doc(event.data.reference).set({ webhookReceivedAt: new Date().toISOString() }, { merge: true }); return NextResponse.json({ received: true, ...result }); } catch { return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 }); }
}
