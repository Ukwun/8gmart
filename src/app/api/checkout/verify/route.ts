import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/server/authorization";
import { verifyPayment } from "@/lib/server/checkout/payments";
import { CheckoutError } from "@/lib/server/checkout/errors";
import type { PaymentProvider } from "@/lib/server/checkout/types";

export async function POST(request: Request) {
  const user = await getServerUser(); if (!user) return NextResponse.json({ error: "Sign in before payment." }, { status: 401 });
  try { const body = await request.json() as { quoteId?: string; provider?: PaymentProvider; reference?: string }; if (!body.quoteId || !body.reference || (body.provider !== "paystack" && body.provider !== "flutterwave")) throw new CheckoutError("INVALID_PAYMENT", "Missing payment verification details."); return NextResponse.json(await verifyPayment(user.uid, body.quoteId, body.provider, body.reference)); }
  catch (error) { if (error instanceof CheckoutError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.status }); return NextResponse.json({ error: "Unable to verify payment." }, { status: 502 }); }
}
