import 'dotenv/config';
import { prisma } from "../src/infra/db/postgresql/helpers/prisma-client";
import * as readline from "readline";
import { DbRouteMultiSkill } from "../src/data/usecases/route-multi-skill/db-route-multi-skill";
import { TeamPostgresqlRepository } from "../src/infra/db/postgresql/team/team-postgresql-repository";
import { ServiceTypePostgresqlRepository } from "../src/infra/db/postgresql/service-type/service-type-postgresql-repository";
import env from "../src/main/config/env";

interface ScriptSummary {
  totalOrdersFound: number;
  basketsCreated: number;
  ordersProcessed: number;
  executionTime: number;
  basketsByTeam: Record<string, number>;
  averageOrdersPerBasket: number;
}

function createProgressBar(
  current: number,
  total: number,
  width: number = 20
): string {
  const percentage = Math.round((current / total) * 100);
  const filled = Math.round((current / total) * width);
  const bar = "█".repeat(filled) + "░".repeat(width - filled);
  return `[${bar}] ${percentage}% | ${current}/${total} baskets criados`;
}

function parseDate(dateString: string): Date {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error(`Data inválida: ${dateString}. Use o formato YYYY-MM-DD`);
  }
  return date;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0]!;
}

async function askConfirmation(message: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(`${message} (y/n): `, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === "y" || answer.toLowerCase() === "yes");
    });
  });
}

async function createServiceBaskets(
  plannedDate: Date,
  contractId: string
): Promise<ScriptSummary> {
  const startTime = Date.now();

  console.log("🚀 Iniciando criação de service baskets...");
  console.log(`📅 Data planejada: ${formatDate(plannedDate)}`);
  console.log(`📋 Contrato: ${contractId}`);
  console.log(`🌐 API VROOM: ${env.vroomApiUrl}`);
  console.log("🧭 Chamando algoritmo de roteirização...\n");

  // Initialize route-multi-skill use case
  const teamRepository = new TeamPostgresqlRepository();
  const serviceTypeRepository = new ServiceTypePostgresqlRepository();
  const routeMultiSkill = new DbRouteMultiSkill(
    teamRepository,
    serviceTypeRepository
  );

  // Call route-multi-skill algorithm
  let routingResult;
  try {
    routingResult = await routeMultiSkill.route({ contractId });
  } catch (error) {
    console.error("❌ Erro ao chamar algoritmo de roteirização:", error);
    throw error;
  }

  if (!routingResult.routes || routingResult.routes.length === 0) {
    console.log("⚠️  Nenhuma rota gerada pelo algoritmo");
    return {
      totalOrdersFound: 0,
      basketsCreated: 0,
      ordersProcessed: 0,
      executionTime: Date.now() - startTime,
      basketsByTeam: {},
      averageOrdersPerBasket: 0,
    };
  }

  // Extract orders from routes
  const ordersInRoutes = new Set<string>();
  for (const route of routingResult.routes) {
    for (const step of route.steps) {
      if (step.type === "job" && step.id) {
        ordersInRoutes.add(step.id);
      }
    }
  }

  console.log(
    `📊 Algoritmo gerou ${routingResult.routes.length} rotas com ${ordersInRoutes.size} orders`
  );

  // 4. Ask for confirmation
  const confirmed = await askConfirmation("Deseja continuar?");
  if (!confirmed) {
    console.log("❌ Operação cancelada pelo usuário");
    return {
      totalOrdersFound: ordersInRoutes.size,
      basketsCreated: 0,
      ordersProcessed: 0,
      executionTime: Date.now() - startTime,
      basketsByTeam: {},
      averageOrdersPerBasket: 0,
    };
  }

  console.log("\n✅ Criando service baskets...");

  // 5. Create service baskets based on routes
  const basketsByTeam: Record<string, number> = {};
  let basketsCreated = 0;
  let totalOrdersProcessed = 0;

  for (const route of routingResult.routes) {
    const teamId = route.vehicle;

    // Extract order IDs and sequence numbers from route steps
    const orderSequences: Array<{ orderId: string; seq: number }> = [];
    let seqCounter = 1;
    for (const step of route.steps) {
      if (step.type === "job" && step.id) {
        orderSequences.push({ orderId: step.id, seq: seqCounter });
        seqCounter++;
      }
    }

    if (orderSequences.length === 0) {
      // Skip routes with no jobs
      continue;
    }

    try {
      await prisma.$transaction(async (tx) => {
        // Create service basket
        const serviceBasket = await tx.serviceBasket.create({
          data: {
            plannedDate: plannedDate,
            distance: route.distance, // Distance from vroom route
            geometry: route.geometry, // Geometry polyline encoded from vroom route
            accountId: null, // Unassigned service baskets
            contractId: contractId,
            teamId: teamId, // Assigned to team from route
          } as any, // Type assertion to bypass Prisma type check
        });

        // Update orders with serviceBasketId and sequence number
        for (const orderSeq of orderSequences) {
          await tx.order.update({
            where: { id: orderSeq.orderId },
            data: {
              serviceBasketId: serviceBasket.id,
              seq: orderSeq.seq,
            },
          });
        }
      });

      basketsCreated++;
      totalOrdersProcessed += orderSequences.length;

      // Track baskets by team
      if (!basketsByTeam[teamId]) {
        basketsByTeam[teamId] = 0;
      }
      basketsByTeam[teamId]++;

      // Display progress
      const progressBar = createProgressBar(
        basketsCreated,
        routingResult.routes.length
      );
      process.stdout.write(`\r${progressBar}`);
    } catch (error) {
      console.error(`\n❌ Erro ao criar service basket:`, error);
      throw error;
    }
  }

  console.log("\n");

  // 6. Display summary
  const executionTime = Date.now() - startTime;
  const averageOrdersPerBasket =
    basketsCreated > 0 ? totalOrdersProcessed / basketsCreated : 0;
  const summary: ScriptSummary = {
    totalOrdersFound: ordersInRoutes.size,
    basketsCreated,
    ordersProcessed: totalOrdersProcessed,
    executionTime,
    basketsByTeam,
    averageOrdersPerBasket,
  };

  console.log("✨ Resumo:");
  console.log(`- Orders encontradas: ${summary.totalOrdersFound}`);
  console.log(`- Orders processadas: ${summary.ordersProcessed}`);
  console.log(`- Service baskets criados: ${summary.basketsCreated}`);
  console.log(
    `- Média de orders por basket: ${summary.averageOrdersPerBasket.toFixed(1)}`
  );
  console.log(
    `- Tempo de execução: ${(summary.executionTime / 1000).toFixed(1)}s`
  );

  if (Object.keys(summary.basketsByTeam).length > 0) {
    console.log("\n📊 Baskets por equipe:");
    for (const [teamId, count] of Object.entries(summary.basketsByTeam)) {
      console.log(`- Equipe ${teamId}: ${count} baskets`);
    }
  }

  console.log("\n✅ Processo concluído com sucesso!");
  return summary;
}

async function main() {
  try {
    // Parse command line arguments
    const args = process.argv.slice(2);

    if (args.length < 2) {
      console.error("❌ Erro: Data planejada e Contract ID são obrigatórios");
      console.log("Uso: npm run create-baskets <YYYY-MM-DD> <contractId>");
      console.log("Exemplo: npm run create-baskets 2025-10-25 abc123");
      process.exit(1);
    }

    const plannedDateString = args[0]!;
    const contractId = args[1]!;
    const plannedDate = parseDate(plannedDateString);

    // Execute main function
    await createServiceBaskets(plannedDate, contractId);
  } catch (error) {
    console.error("❌ Erro durante a execução:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Execute if this file is run directly
if (require.main === module) {
  main();
}
