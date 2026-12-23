import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/server/authorization";
import { requestRefund } from "@/lib/server/refunds";
export async function POST(request: Request) { const user = await getServerUser(); if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 }); try { const body = await request.json() as { orderId?: string; amountKobo?: number; reason?: string; idempotencyKey?: string }; return NextResponse.json(await requestRefund(body.orderId ?? "", user.uid, body.amountKobo ?? 0, body.reason ?? "", body.idempotencyKey ?? ""), { status: 201 }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to request refund." }, { status: 400 }); } }
