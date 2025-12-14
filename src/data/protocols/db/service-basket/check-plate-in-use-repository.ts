export interface PlateInUseResult {
  accountId: string;
  serviceBasketId: string;
}

export interface CheckPlateInUseRepository {
  checkPlateInUse(
    date: Date,
    carPlate: string
  ): Promise<PlateInUseResult | null>;
}
