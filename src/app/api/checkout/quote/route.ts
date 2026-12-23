import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/server/authorization";
import { createCheckoutQuote } from "@/lib/server/checkout/engine";
import { CheckoutError } from "@/lib/server/checkout/errors";
import type { CheckoutQuoteInput } from "@/lib/server/checkout/types";

export async function POST(request: Request) {
  const user = await getServerUser(); if (!user) return NextResponse.json({ error: "Sign in before checkout." }, { status: 401 });
  try { const input = await request.json() as CheckoutQuoteInput; return NextResponse.json(await createCheckoutQuote(user.uid, input), { status: 201 }); }
  catch (error) { if (error instanceof CheckoutError) return NextResponse.json({ error: error.message, code: error.code, details: error.details }, { status: error.status }); return NextResponse.json({ error: "Unable to create checkout quote." }, { status: 500 }); }
}
