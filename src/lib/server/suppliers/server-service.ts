import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";
import { SupplierService } from "./service";
import type { SupplierPriceSnapshot } from "./types";

export class ServerSupplierService extends SupplierService {
  constructor() {
    super(undefined, undefined, undefined, async (snapshot: SupplierPriceSnapshot) => {
      const ref = getAdminDb().collection("supplierPriceSnapshots").doc();
      await ref.set({ ...snapshot, createdAt: FieldValue.serverTimestamp() });
      return ref.id;
    });
  }
}
export const supplierService = new ServerSupplierService();
