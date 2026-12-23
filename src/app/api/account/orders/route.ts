import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/server/authorization";
import { getAdminDb } from "@/lib/server/firebase-admin";

function isoDate(value: unknown): string | null {
  if (!value || typeof value !== "object" || !("toDate" in value) || typeof value.toDate !== "function") return null;
  return value.toDate().toISOString();
}

export async function GET() {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: "Sign in to view your orders." }, { status: 401 });

  try {
    const snapshot = await getAdminDb()
      .collection("orders")
      .where("customerId", "==", user.uid)
      .orderBy("createdAt", "desc")
      .limit(25)
      .get();

    const orders = await Promise.all(snapshot.docs.map(async (order) => {
      const data = order.data();
      const items = await getAdminDb()
        .collection("orderItems")
        .where("orderId", "==", order.id)
        .limit(100)
        .get();

      return {
        id: order.id,
        orderNumber: String(data.orderNumber ?? order.id),
        status: String(data.status ?? "PROCESSING"),
        paymentStatus: String(data.paymentStatus ?? "PENDING"),
        totalKobo: Number(data.totalKobo ?? 0),
        createdAt: isoDate(data.createdAt),
        items: items.docs.map((item) => {
          const itemData = item.data();
          return {
            id: item.id,
            name: String(itemData.nameSnapshot ?? "Order item"),
            quantity: Number(itemData.quantity ?? 0),
            lineTotalKobo: Number(itemData.lineTotalKobo ?? 0),
          };
        }),
      };
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Unable to load customer orders.", error);
    return NextResponse.json({ error: "Unable to load your orders right now." }, { status: 500 });
  }
}
