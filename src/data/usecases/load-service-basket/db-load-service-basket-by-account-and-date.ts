import { ServiceBasketModel } from "../../../domain/models/service-basket";
import { LoadServiceBasketByAccountAndDate } from "../../../domain/usecases/load-service-basket-by-account-and-date";
import { LoadServiceBasketByAccountAndDateRepository } from "../../protocols/db/service-basket/load-service-basket-by-account-and-date-repository";
import { LoadUnassignedServiceBasketRepository } from "../../protocols/db/service-basket/load-unassigned-service-basket-repository";
import { AssignServiceBasketToAccountRepository } from "../../protocols/db/service-basket/assign-service-basket-to-account-repository";
import { CheckPlateInUseRepository } from "../../protocols/db/service-basket/check-plate-in-use-repository";
import { PlateInUseError } from "../../../presentation/errors/plate-in-use-error";

export class DbLoadServiceBasketByAccountAndDate
  implements LoadServiceBasketByAccountAndDate
{
  constructor(
    private readonly loadServiceBasketByAccountAndDateRepository: LoadServiceBasketByAccountAndDateRepository,
    private readonly loadUnassignedServiceBasketRepository: LoadUnassignedServiceBasketRepository,
    private readonly assignServiceBasketToAccountRepository: AssignServiceBasketToAccountRepository,
    private readonly checkPlateInUseRepository: CheckPlateInUseRepository
  ) {}

  async load(
    accountId: string,
    date: Date,
    carPlate: string
  ): Promise<ServiceBasketModel | null> {
    // First, try to find a service basket for the user on the given date
    const userServiceBasket =
      await this.loadServiceBasketByAccountAndDateRepository.load(
        accountId,
        date,
        carPlate
      );

    if (userServiceBasket) {
      return userServiceBasket;
    }

    // Check if the plate is already in use by another user
    const plateInUse =
      await this.checkPlateInUseRepository.checkPlateInUse(date, carPlate);

    if (plateInUse && plateInUse.accountId !== accountId) {
      throw new PlateInUseError(carPlate);
    }

    // If no service basket found for the user, look for an unassigned one for today
    const unassignedServiceBasket =
      await this.loadUnassignedServiceBasketRepository.loadOldestUnassigned(
        date,
        carPlate
      );

    if (unassignedServiceBasket) {
      // Assign the unassigned service basket to the user
      return await this.assignServiceBasketToAccountRepository.assignToAccount(
        unassignedServiceBasket.id,
        accountId
      );
    }

    // No service basket available (neither assigned nor unassigned)
    return null;
  }
}
