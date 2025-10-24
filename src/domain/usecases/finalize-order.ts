export interface FinalizeOrderModel {
  id: string;
  contractId: string;
  note?: string | null;
  attachments?: string[] | null;
  closedAt?: Date | null;
  workDone?: string | null;
  materials?: string | null;
  timeSpent?: number | null;
}

export interface FinalizeOrder {
  finalize(orderData: FinalizeOrderModel): Promise<FinalizeOrderModel>;
}
