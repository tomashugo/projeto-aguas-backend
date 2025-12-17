import { ServiceBasketModel } from "../../../domain/models/service-basket";
import { LoadServiceBasketByAccountAndDate } from "../../../domain/usecases/load-service-basket-by-account-and-date";
import { LoadServiceBasketByAccountAndDateRepository } from "../../protocols/db/service-basket/load-service-basket-by-account-and-date-repository";
import { LoadUnassignedServiceBasketRepository } from "../../protocols/db/service-basket/load-unassigned-service-basket-repository";
import { AssignServiceBasketToAccountRepository } from "../../protocols/db/service-basket/assign-service-basket-to-account-repository";
import { CheckPlateInUseRepository } from "../../protocols/db/service-basket/check-plate-in-use-repository";
import { CheckShiftStartedRepository } from "../../protocols/db/service-basket/check-shift-started-repository";
import { PlateInUseError } from "../../../presentation/errors/plate-in-use-error";
import { ServiceBasketAlreadyAssignedError } from "../../../presentation/errors/service-basket-already-assigned-error";

export class DbLoadServiceBasketByAccountAndDate
  implements LoadServiceBasketByAccountAndDate
{
  constructor(
    private readonly loadServiceBasketByAccountAndDateRepository: LoadServiceBasketByAccountAndDateRepository,
    private readonly loadUnassignedServiceBasketRepository: LoadUnassignedServiceBasketRepository,
    private readonly assignServiceBasketToAccountRepository: AssignServiceBasketToAccountRepository,
    private readonly checkPlateInUseRepository: CheckPlateInUseRepository,
    private readonly checkShiftStartedRepository: CheckShiftStartedRepository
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

    // IMPORTANTE: Verificar se o usuário já tem uma cesta vinculada na data (independente da placa)
    // Isso previne que o usuário vincule múltiplas cestas na mesma data
    const existingBasketForUser =
      await this.checkShiftStartedRepository.checkShiftStarted(accountId, date);

    if (existingBasketForUser) {
      // Usuário já tem uma cesta vinculada nesta data, não deve vincular outra
      throw new ServiceBasketAlreadyAssignedError(existingBasketForUser.id);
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
