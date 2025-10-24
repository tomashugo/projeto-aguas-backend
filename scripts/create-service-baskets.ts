import { prisma } from "../src/infra/db/postgresql/helpers/prisma-client";
import * as readline from "readline";

interface OrderWithoutBasket {
  id: string;
  contractId: string;
  createdAt: Date;
}

interface ServiceBasketResult {
  id: string;
  ordersCount: number;
  contractId: string;
}

interface ScriptSummary {
  totalOrdersFound: number;
  basketsCreated: number;
  ordersProcessed: number;
  sobras: number;
  executionTime: number;
  basketsByContract: Record<string, number>;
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

function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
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

async function createServiceBaskets(plannedDate: Date): Promise<ScriptSummary> {
  const startTime = Date.now();

  console.log("🚀 Iniciando criação de service baskets...");
  console.log(`📅 Data planejada: ${formatDate(plannedDate)}`);
  console.log(
    "🔍 Buscando orders sem serviceBasketId e com status 'Aberto'...\n"
  );

  // Create service baskets with accountId: null (unassigned)

  // 1. Find all orders without serviceBasketId and with status "Aberto"
  const ordersWithoutBasket = (await prisma.order.findMany({
    where: {
      serviceBasketId: {
        equals: null,
      },
      status: {
        name: "Aberto",
      },
    },
    orderBy: {
      createdAt: "asc",
    },
    select: {
      id: true,
      contractId: true,
      createdAt: true,
    },
  })) as OrderWithoutBasket[];

  if (ordersWithoutBasket.length === 0) {
    console.log(
      "⚠️  Nenhuma order encontrada sem serviceBasketId e com status 'Aberto'"
    );
    return {
      totalOrdersFound: 0,
      basketsCreated: 0,
      ordersProcessed: 0,
      sobras: 0,
      executionTime: Date.now() - startTime,
      basketsByContract: {},
    };
  }

  console.log(
    `📊 Encontradas ${ordersWithoutBasket.length} orders sem basket e com status 'Aberto'`
  );

  // 2. Group orders by contractId first, then batch
  const ordersByContract: Record<string, OrderWithoutBasket[]> = {};
  for (const order of ordersWithoutBasket) {
    if (!ordersByContract[order.contractId]) {
      ordersByContract[order.contractId] = [];
    }
    ordersByContract[order.contractId]!.push(order);
  }

  // 3. Calculate batches and sobras
  let totalBasketsToCreate = 0;
  let totalOrdersToProcess = 0;
  const sobrasByContract: Record<string, number> = {};

  for (const [contractId, orders] of Object.entries(ordersByContract)) {
    const completeBatches = Math.floor(orders.length / 12);
    const sobras = orders.length % 12;

    totalBasketsToCreate += completeBatches;
    totalOrdersToProcess += completeBatches * 12;
    sobrasByContract[contractId] = sobras;
  }

  const totalSobras = Object.values(sobrasByContract).reduce(
    (sum, sobras) => sum + sobras,
    0
  );

  console.log(
    `📦 Serão criados ${totalBasketsToCreate} service baskets (${totalOrdersToProcess} orders)`
  );
  if (totalSobras > 0) {
    console.log(`⚠️  Sobras: ${totalSobras} orders`);
  }
  console.log("");

  // 4. Ask for confirmation
  const confirmed = await askConfirmation("Deseja continuar?");
  if (!confirmed) {
    console.log("❌ Operação cancelada pelo usuário");
    return {
      totalOrdersFound: ordersWithoutBasket.length,
      basketsCreated: 0,
      ordersProcessed: 0,
      sobras: totalSobras,
      executionTime: Date.now() - startTime,
      basketsByContract: {},
    };
  }

  console.log("\n✅ Criando service baskets...");

  // 5. Create service baskets with transactions
  const basketsByContract: Record<string, number> = {};
  let basketsCreated = 0;

  for (const [contractId, orders] of Object.entries(ordersByContract)) {
    const batches = chunkArray(orders, 12);
    basketsByContract[contractId] = 0;

    for (const batch of batches) {
      if (batch.length === 12) {
        try {
          await prisma.$transaction(async (tx) => {
            // Create service basket
            const serviceBasket = await tx.serviceBasket.create({
              data: {
                plannedDate: plannedDate,
                accountId: null, // Unassigned service baskets
                contractId: contractId,
              },
            });

            // Update orders with serviceBasketId
            await tx.order.updateMany({
              where: {
                id: { in: batch.map((order) => order.id) },
              },
              data: {
                serviceBasketId: serviceBasket.id,
              },
            });
          });

          basketsCreated++;
          basketsByContract[contractId]++;

          // Display progress
          const progressBar = createProgressBar(
            basketsCreated,
            totalBasketsToCreate
          );
          process.stdout.write(`\r${progressBar}`);
        } catch (error) {
          console.error(
            `\n❌ Erro ao criar service basket para contract ${contractId}:`,
            error
          );
          throw error;
        }
      }
    }
  }

  console.log("\n");

  // 6. Display summary
  const executionTime = Date.now() - startTime;
  const summary: ScriptSummary = {
    totalOrdersFound: ordersWithoutBasket.length,
    basketsCreated,
    ordersProcessed: totalOrdersToProcess,
    sobras: totalSobras,
    executionTime,
    basketsByContract,
  };

  console.log("✨ Resumo:");
  console.log(`- Orders encontradas: ${summary.totalOrdersFound}`);
  console.log(`- Orders processadas: ${summary.ordersProcessed}`);
  console.log(`- Service baskets criados: ${summary.basketsCreated}`);
  console.log(`- Orders por basket: 12`);
  console.log(`- Sobras: ${summary.sobras} orders`);
  console.log(
    `- Tempo de execução: ${(summary.executionTime / 1000).toFixed(1)}s`
  );

  if (Object.keys(summary.basketsByContract).length > 1) {
    console.log("\n📊 Baskets por contrato:");
    for (const [contractId, count] of Object.entries(
      summary.basketsByContract
    )) {
      console.log(`- Contrato ${contractId}: ${count} baskets`);
    }
  }

  console.log("\n✅ Processo concluído com sucesso!");
  return summary;
}

async function main() {
  try {
    // Parse command line arguments
    const args = process.argv.slice(2);

    if (args.length === 0) {
      console.error("❌ Erro: Data planejada é obrigatória");
      console.log("Uso: npm run create-baskets <YYYY-MM-DD>");
      console.log("Exemplo: npm run create-baskets 2025-10-25");
      process.exit(1);
    }

    const plannedDateString = args[0]!;
    const plannedDate = parseDate(plannedDateString);

    // Execute main function
    await createServiceBaskets(plannedDate);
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
