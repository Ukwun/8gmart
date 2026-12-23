import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/server/authorization";
import { initializePayment } from "@/lib/server/checkout/payments";
import { CheckoutError } from "@/lib/server/checkout/errors";
import type { PaymentProvider } from "@/lib/server/checkout/types";

export async function POST(request: Request) {
  const user = await getServerUser(); if (!user) return NextResponse.json({ error: "Sign in before payment." }, { status: 401 });
  try { const body = await request.json() as { quoteId?: string; provider?: PaymentProvider; confirmedTotalKobo?: number }; if (!body.quoteId || (body.provider !== "paystack" && body.provider !== "flutterwave") || typeof body.confirmedTotalKobo !== "number") throw new CheckoutError("INVALID_PAYMENT_PROVIDER", "Choose a supported payment provider and confirm the checkout total."); return NextResponse.json(await initializePayment(user.uid, body.quoteId, body.provider, body.confirmedTotalKobo)); }
  catch (error) { if (error instanceof CheckoutError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.status }); return NextResponse.json({ error: "Unable to initialize payment." }, { status: 502 }); }
}
