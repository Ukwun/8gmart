import { UnavailableSupplierAdapter } from "./unavailable";
export class AlibabaAdapter extends UnavailableSupplierAdapter { constructor() { super("alibaba", "Alibaba"); } }
export const alibabaAdapter = new AlibabaAdapter();
