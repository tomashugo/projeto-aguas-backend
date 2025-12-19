export interface CountActiveUnreadLocationAlarmsRepository {
  count(contractId?: string): Promise<number>;
}

