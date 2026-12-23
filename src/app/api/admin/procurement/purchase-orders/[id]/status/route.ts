import { NextResponse } from "next/server";
import { getAdminApiContext } from "@/lib/server/admin-api";
import { updatePurchaseOrderStatus } from "@/lib/server/procurement";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { const context = await getAdminApiContext(["owner", "admin", "operations"]); if (!context) return NextResponse.json({ error: "Administrator authorization required." }, { status: 403 }); try { return NextResponse.json(await updatePurchaseOrderStatus((await params).id, await request.json(), context.user.uid)); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update purchase order." }, { status: 400 }); } }
