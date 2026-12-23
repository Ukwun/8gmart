import { UnavailableSupplierAdapter } from "./unavailable";
export class TemuAdapter extends UnavailableSupplierAdapter { constructor() { super("temu", "Temu"); } }
export const temuAdapter = new TemuAdapter();
