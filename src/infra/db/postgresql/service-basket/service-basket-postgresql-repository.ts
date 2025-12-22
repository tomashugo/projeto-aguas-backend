import { prisma } from "../helpers/prisma-client";
import { ServiceBasketModel } from "../../../../domain/models/service-basket";
import { LoadServiceBasketByAccountAndDateRepository } from "../../../../data/protocols/db/service-basket/load-service-basket-by-account-and-date-repository";
import { LoadUnassignedServiceBasketRepository } from "../../../../data/protocols/db/service-basket/load-unassigned-service-basket-repository";
import { AssignServiceBasketToAccountRepository } from "../../../../data/protocols/db/service-basket/assign-service-basket-to-account-repository";
import { ListServiceBasketRepository } from "../../../../data/protocols/db/service-basket/list-service-basket-repository";
import { LoadServiceBasketRepository } from "../../../../data/protocols/db/service-basket/load-service-basket-repository";
import {
  CheckPlateInUseRepository,
  PlateInUseResult,
} from "../../../../data/protocols/db/service-basket/check-plate-in-use-repository";
import { CheckShiftStartedRepository } from "../../../../data/protocols/db/service-basket/check-shift-started-repository";

export class ServiceBasketPostgresqlRepository
  implements
    LoadServiceBasketByAccountAndDateRepository,
    LoadUnassignedServiceBasketRepository,
    AssignServiceBasketToAccountRepository,
    ListServiceBasketRepository,
    CheckPlateInUseRepository,
    CheckShiftStartedRepository
{
  async load(
    accountId: string,
    date: Date,
    carPlate: string
  ): Promise<ServiceBasketModel | null> {
    // Compare exact date (YYYY-MM-DD) using PostgreSQL DATE() function
    const serviceBasket = await prisma.serviceBasket.findFirst({
      where: {
        accountId,
        plannedDate: {
          equals: date,
        },
        team: {
          carPlate: {
            equals: carPlate,
          },
        },
      },
      include: {
        orders: {
          include: {
            contract: {
              include: {
                bases: true,
              },
            },
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
        team: true,
      },
    });

    return serviceBasket as unknown as ServiceBasketModel | null;
  }

  async loadOldestUnassigned(
    date: Date,
    carPlate: string
  ): Promise<ServiceBasketModel | null> {
    const serviceBasket = await prisma.serviceBasket.findFirst({
      where: {
        accountId: null,
        plannedDate: {
          equals: date,
        },
        team: {
          carPlate: {
            equals: carPlate,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        orders: {
          include: {
            contract: {
              include: {
                bases: true,
              },
            },
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
        team: true,
      },
    });

    return serviceBasket as unknown as ServiceBasketModel | null;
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
            contract: {
              include: {
                bases: true,
              },
            },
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

    return serviceBasket as unknown as ServiceBasketModel;
  }

  async list(contractId?: string): Promise<ServiceBasketModel[]> {
    const whereClause = contractId ? { contractId } : {};
    const serviceBaskets = await prisma.serviceBasket.findMany({
      where: whereClause,
      include: {
        orders: {
          include: {
            contract: {
              include: {
                bases: true,
              },
            },
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        contract: {
          select: {
            id: true,
            number: true,
            contractor: true,
          },
        },
        team: true,
      },
      orderBy: {
        plannedDate: "desc",
      },
    });

    return serviceBaskets as unknown as ServiceBasketModel[];
  }

  async loadById(id: string): Promise<ServiceBasketModel | null> {
    const serviceBasket = await prisma.serviceBasket.findUnique({
      where: { id },
      include: {
        orders: {
          include: {
            contract: {
              include: {
                bases: true,
              },
            },
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        contract: {
          select: {
            id: true,
            number: true,
            contractor: true,
          },
        },
        team: true,
      },
    });

    return serviceBasket as unknown as ServiceBasketModel | null;
  }

  async checkPlateInUse(
    date: Date,
    carPlate: string
  ): Promise<PlateInUseResult | null> {
    const serviceBasket = await prisma.serviceBasket.findFirst({
      where: {
        accountId: {
          not: null,
        },
        plannedDate: {
          equals: date,
        },
        team: {
          carPlate: {
            equals: carPlate,
          },
        },
      },
      select: {
        id: true,
        accountId: true,
      },
    });

    if (serviceBasket && serviceBasket.accountId) {
      return {
        accountId: serviceBasket.accountId,
        serviceBasketId: serviceBasket.id,
      };
    }

    return null;
  }

  async checkShiftStarted(
    accountId: string,
    date: Date
  ): Promise<ServiceBasketModel | null> {
    const serviceBasket = await prisma.serviceBasket.findFirst({
      where: {
        accountId,
        plannedDate: {
          equals: date,
        },
      },
      include: {
        orders: {
          include: {
            contract: {
              include: {
                bases: true,
              },
            },
            consumerUnit: {
              include: {
                partner: true,
              },
            },
            serviceType: true,
            status: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        contract: {
          select: {
            id: true,
            number: true,
            contractor: true,
          },
        },
        team: true,
      },
    });

    return serviceBasket as unknown as ServiceBasketModel | null;
  }
}
