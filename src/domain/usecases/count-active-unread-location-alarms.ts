export interface CountActiveUnreadLocationAlarms {
  count(contractId?: string): Promise<number>;
}

