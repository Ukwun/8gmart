import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/server/firebase-admin";
import { validWebhookSignature, verifyPayment } from "@/lib/server/checkout/payments";

export async function POST(request: Request) {
  const rawBody = await request.text(); try { if (!validWebhookSignature("flutterwave", rawBody, request.headers.get("verif-hash"))) return NextResponse.json({ error: "Invalid signature" }, { status: 401 }); const event = JSON.parse(rawBody) as { data?: { status?: string; tx_ref?: string; id?: number; meta?: { quoteId?: string; customerId?: string } } }; if (String(event.data?.status).toLowerCase() !== "successful" || !event.data?.tx_ref || !event.data.meta?.quoteId || !event.data.meta.customerId || !event.data.id) return NextResponse.json({ received: true }); const result = await verifyPayment(event.data.meta.customerId, event.data.meta.quoteId, "flutterwave", String(event.data.id)); await getAdminDb().collection("payments").doc(event.data.tx_ref).set({ webhookReceivedAt: new Date().toISOString() }, { merge: true }); return NextResponse.json({ received: true, ...result }); } catch { return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 }); }
}
