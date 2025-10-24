import { prisma } from "../helpers/prisma-client";
import { ServiceBasketModel } from "../../../../domain/models/service-basket";
import { LoadServiceBasketByAccountAndDateRepository } from "../../../../data/protocols/db/service-basket/load-service-basket-by-account-and-date-repository";
import { LoadUnassignedServiceBasketRepository } from "../../../../data/protocols/db/service-basket/load-unassigned-service-basket-repository";
import { AssignServiceBasketToAccountRepository } from "../../../../data/protocols/db/service-basket/assign-service-basket-to-account-repository";

export class ServiceBasketPostgresqlRepository
  implements
    LoadServiceBasketByAccountAndDateRepository,
    LoadUnassignedServiceBasketRepository,
    AssignServiceBasketToAccountRepository
{
  async load(
    accountId: string,
    date: Date
  ): Promise<ServiceBasketModel | null> {
    // Get start and end of the day for proper date comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const serviceBasket = await prisma.serviceBasket.findFirst({
      where: {
        accountId,
        plannedDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        orders: {
          include: {
            contract: true,
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
      },
    });

    return serviceBasket as ServiceBasketModel | null;
  }

  async loadOldestUnassigned(): Promise<ServiceBasketModel | null> {
    const serviceBasket = await prisma.serviceBasket.findFirst({
      where: {
        accountId: null,
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        orders: {
          include: {
            contract: true,
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
      },
    });

    return serviceBasket as ServiceBasketModel | null;
  }

  async assignToAccount(
    serviceBasketId: string,
    accountId: string
  ): Promise<ServiceBasketModel> {
    const serviceBasket = await prisma.serviceBasket.update({
      where: { id: serviceBasketId },
      data: { accountId },
      include: {
        orders: {
          include: {
            contract: true,
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
      },
    });

    return serviceBasket as ServiceBasketModel;
  }
}
