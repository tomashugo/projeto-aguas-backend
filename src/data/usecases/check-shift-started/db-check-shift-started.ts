import {
  CheckShiftStarted,
  CheckShiftStartedResult,
} from "../../../domain/usecases/check-shift-started";
import { CheckShiftStartedRepository } from "../../protocols/db/service-basket/check-shift-started-repository";

export class DbCheckShiftStarted implements CheckShiftStarted {
  constructor(
    private readonly checkShiftStartedRepository: CheckShiftStartedRepository
  ) {}

  async check(accountId: string, date: Date): Promise<CheckShiftStartedResult> {
    const serviceBasket =
      await this.checkShiftStartedRepository.checkShiftStarted(accountId, date);

    if (serviceBasket) {
      return {
        shiftStarted: true,
        serviceBasket,
      };
    }

    return {
      shiftStarted: false,
      serviceBasket: null,
    };
  }
}
