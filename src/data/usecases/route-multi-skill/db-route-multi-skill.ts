import {
  RouteMultiSkill,
  RouteMultiSkillModel,
  SimplifiedRouteResponse,
  VroomRoute,
} from "../../../domain/usecases/route-multi-skill";
import { prisma } from "../../../infra/db/postgresql/helpers/prisma-client";
import { ListTeamRepository } from "../../protocols/db/team/list-team-repository";
import { ListServiceTypeRepository } from "../../protocols/db/service-type/list-service-type-repository";
import axios from "axios";
import env from "../../../main/config/env";

export class DbRouteMultiSkill implements RouteMultiSkill {
  constructor(
    private readonly listTeamRepository: ListTeamRepository,
    private readonly listServiceTypeRepository: ListServiceTypeRepository
  ) {}

  async route(model: RouteMultiSkillModel): Promise<SimplifiedRouteResponse> {
    const { contractId } = model;

    // 1. Fetch contract with bases
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { bases: true },
    });

    // 2. Fetch teams
    const teams = await this.listTeamRepository.list(contractId);

    // 3. Fetch service types
    const serviceTypes = await this.listServiceTypeRepository.list(contractId);

    // 4. Fetch open orders with required data
    const orders = await prisma.order.findMany({
      where: {
        contractId,
        serviceBasketId: null, // Only orders not yet assigned to a basket
        status: {
          name: "Aberto",
        },
      },
      include: {
        consumerUnit: true,
        serviceType: true,
        status: true,
      },
    });

    // 5. Filter valid data
    const validTeams = teams.filter((team) => team.skillId !== null);

    const validOrders = orders.filter((order) => {
      return (
        order.consumerUnit?.latitude !== null &&
        order.consumerUnit?.longitude !== null &&
        order.serviceTypeId !== null &&
        order.serviceType?.estimatedTimeMin !== null
      );
    });

    if (validTeams.length === 0) {
      throw new Error("No valid teams found for this contract");
    }

    if (validOrders.length === 0) {
      throw new Error("No valid orders found for this contract");
    }

    // 6. Determine base coordinates (fallback to hardcoded if no bases)
    const defaultCoordinates: [number, number] = [-43.2839889, -22.8384917];
    let startCoordinates: [number, number] = defaultCoordinates;
    let endCoordinates: [number, number] = defaultCoordinates;

    if (contract?.bases && contract.bases.length > 0) {
      // Use first base for start and end
      const firstBase = contract.bases[0];
      if (
        firstBase.latitude !== null &&
        firstBase.longitude !== null
      ) {
        startCoordinates = [
          firstBase.longitude,
          firstBase.latitude,
        ] as [number, number];
        endCoordinates = [
          firstBase.longitude,
          firstBase.latitude,
        ] as [number, number];

        // If there are multiple bases, use the last one for end
        if (contract.bases.length > 1) {
          const lastBase = contract.bases[contract.bases.length - 1];
          if (
            lastBase.latitude !== null &&
            lastBase.longitude !== null
          ) {
            endCoordinates = [
              lastBase.longitude,
              lastBase.latitude,
            ] as [number, number];
          }
        }
      }
    }

    // 7. Create ID mappings
    const teamIdToVehicleId = new Map<string, number>();
    const vehicleIdToTeamId = new Map<number, string>();
    validTeams.forEach((team, index) => {
      const vehicleId = index + 1;
      teamIdToVehicleId.set(team.id, vehicleId);
      vehicleIdToTeamId.set(vehicleId, team.id);
    });

    const orderIdToJobId = new Map<string, number>();
    const jobIdToOrderId = new Map<number, string>();
    validOrders.forEach((order, index) => {
      const jobId = index + 1;
      orderIdToJobId.set(order.id, jobId);
      jobIdToOrderId.set(jobId, order.id);
    });

    // Map service types to skill IDs
    const skillIdToInt = new Map<string, number>();
    serviceTypes.forEach((serviceType, index) => {
      if (serviceType.skillId) {
        skillIdToInt.set(serviceType.skillId, index + 1);
      }
    });

    // 8. Build VROOM input
    const vehicles = validTeams.map((team) => ({
      id: teamIdToVehicleId.get(team.id)!,
      start: startCoordinates,
      end: endCoordinates,
      capacity: [12],
      skills: team.skillId ? [skillIdToInt.get(team.skillId) || 0] : [],
    }));

    const jobs = validOrders.map((order) => {
      const serviceType = order.serviceType!;
      const consumerUnit = order.consumerUnit!;

      return {
        id: orderIdToJobId.get(order.id)!,
        service: serviceType.estimatedTimeMin! * 60,
        delivery: [1],
        priority: serviceType.priority,
        location: [consumerUnit.longitude!, consumerUnit.latitude!] as [
          number,
          number
        ],
        skills: serviceType.skillId
          ? [skillIdToInt.get(serviceType.skillId) || 0]
          : [],
      };
    });

    const vroomInput = {
      vehicles,
      jobs,
    };

    // Count coordinates being sent
    const vehicleCoordinates = vehicles.length * 2; // start + end for each vehicle
    const jobCoordinates = jobs.length; // location for each job
    const totalCoordinates = vehicleCoordinates + jobCoordinates;
    
    console.log(`📊 Estatísticas da requisição VROOM:`);
    console.log(`   - Veículos: ${vehicles.length}`);
    console.log(`   - Jobs/Orders: ${jobs.length}`);
    console.log(`   - Coordenadas de veículos (start+end): ${vehicleCoordinates}`);
    console.log(`   - Coordenadas de jobs: ${jobCoordinates}`);
    console.log(`   - Total de coordenadas: ${totalCoordinates}`);

    // 9. Call VROOM API
    let vroomResponse;
    try {
      const response = await axios.post(
        env.vroomApiUrl,
        vroomInput,
        {
          headers: {
            "X-API-Key": env.vroomApiKey,
          },
        }
      );
      vroomResponse = response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `VROOM API error: ${error.message} - ${JSON.stringify(
            error.response?.data
          )}`
        );
      }
      throw error;
    }

    // 10. Transform response - map IDs back to real IDs
    const transformedRoutes = vroomResponse.routes.map((route: any) => {
      const realTeamId = vehicleIdToTeamId.get(route.vehicle);

      const transformedSteps = route.steps.map((step: any) => {
        if (step.job !== undefined) {
          const realOrderId = jobIdToOrderId.get(step.job);
          return {
            ...step,
            job: realOrderId,
            id: realOrderId,
          };
        }
        return step;
      });

      return {
        ...route,
        vehicle: realTeamId,
        steps: transformedSteps,
      };
    });

    // Transform to simplified response format
    const simplifiedRoutes = transformedRoutes.map((route: any) => ({
      vehicle: route.vehicle,
      distance: route.distance,
      steps: route.steps.map((step: any) => {
        const simplifiedStep: any = {
          type: step.type,
          location: step.location,
        };

        // Only include id for job type steps
        if (step.type === "job" && step.id) {
          simplifiedStep.id = step.id;
        }

        return simplifiedStep;
      }),
      geometry: route.geometry,
    }));

    return {
      routes: simplifiedRoutes,
    };
  }
}
