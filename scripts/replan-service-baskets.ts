import { prisma } from "../src/infra/db/postgresql/helpers/prisma-client";
import * as readline from "readline";

interface ServiceBasketToUpdate {
  id: string;
  plannedDate: Date;
  contractId: string;
  ordersCount: number;
}

interface ScriptSummary {
  totalBasketsFound: number;
  basketsUpdated: number;
  executionTime: number;
  basketsByContract: Record<string, number>;
}

function getTodayInSaoPaulo(): Date {
  // Get current system date (UTC)
  const now = new Date();

  // Get the date in São Paulo timezone (what day it is in São Paulo right now)
  const saoPauloDateString = now.toLocaleDateString("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  // Parse the date string to get YYYY-MM-DD format
  const [month, day, year] = saoPauloDateString.split("/");
  const dateString = `${year}-${month}-${day}`;

  // Create date at midnight UTC for that São Paulo date
  // Example: If system time is 2025-10-26T00:00:00.000Z (which is 2025-10-25 21h in São Paulo),
  // and São Paulo date is 2025-10-25, we want 2025-10-25T00:00:00.000Z
  const today = new Date(`${dateString}T00:00:00.000Z`);

  return today;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0]!;
}

function createProgressBar(
  current: number,
  total: number,
  width: number = 20
): string {
  const percentage = Math.round((current / total) * 100);
  const filled = Math.round((current / total) * width);
  const bar = "█".repeat(filled) + "░".repeat(width - filled);
  return `[${bar}] ${percentage}% | ${current}/${total} baskets atualizados`;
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

async function replanServiceBaskets(): Promise<ScriptSummary> {
  const startTime = Date.now();

  console.log("🚀 Iniciando replanejamento de service baskets...\n");

  // Get today's date in São Paulo timezone (UTC-3)
  const todayDate = getTodayInSaoPaulo();
  console.log(`📅 Data de hoje (São Paulo): ${formatDate(todayDate)}\n`);

  console.log(
    "🔍 Buscando service-baskets com accountId = null e plannedDate < hoje...\n"
  );

  // Find service-baskets with accountId = null and plannedDate < today
  const basketsToUpdate = await prisma.serviceBasket.findMany({
    where: {
      accountId: null,
      plannedDate: {
        lt: todayDate,
      },
    },
    include: {
      orders: {
        select: {
          id: true,
        },
      },
      contract: {
        select: {
          id: true,
          number: true,
          contractor: true,
        },
      },
    },
    orderBy: {
      plannedDate: "asc",
    },
  });

  if (basketsToUpdate.length === 0) {
    console.log("✅ Nenhuma service-basket encontrada para atualizar");
    return {
      totalBasketsFound: 0,
      basketsUpdated: 0,
      executionTime: Date.now() - startTime,
      basketsByContract: {},
    };
  }

  console.log(
    `📊 Encontradas ${basketsToUpdate.length} service-baskets para atualizar\n`
  );

  // Group by contract and show breakdown
  const basketsByContract: Record<string, number> = {};
  const uniqueDates = new Set<string>();

  for (const basket of basketsToUpdate) {
    const contractId = basket.contractId;
    basketsByContract[contractId] = (basketsByContract[contractId] || 0) + 1;
    uniqueDates.add(formatDate(basket.plannedDate));
  }

  console.log("📋 Detalhes:");
  if (Object.keys(basketsByContract).length > 0) {
    console.log("  Baskets por contrato:");
    for (const basket of basketsToUpdate) {
      const contract = basket.contract;
      const contractInfo = contract
        ? `Contrato ${contract.number} (${contract.contractor})`
        : `Contrato ${basket.contractId}`;
      console.log(
        `    - ${contractInfo}: ${basketsByContract[basket.contractId]} baskets`
      );
    }
    console.log();
  }

  if (uniqueDates.size > 0) {
    console.log("  Datas a serem atualizadas:");
    Array.from(uniqueDates)
      .sort()
      .forEach((date) => {
        const count = basketsToUpdate.filter(
          (b) => formatDate(b.plannedDate) === date
        ).length;
        console.log(`    - ${date}: ${count} baskets`);
      });
    console.log();
  }

  console.log(
    `📌 Nova plannedDate: ${formatDate(
      todayDate
    )} (${todayDate.toISOString()})\n`
  );

  // Ask for confirmation
  const confirmed = await askConfirmation(
    "Deseja continuar e atualizar essas service-baskets?"
  );
  if (!confirmed) {
    console.log("❌ Operação cancelada pelo usuário");
    return {
      totalBasketsFound: basketsToUpdate.length,
      basketsUpdated: 0,
      executionTime: Date.now() - startTime,
      basketsByContract: {},
    };
  }

  console.log("\n✅ Atualizando service-baskets...");

  // Update all service-baskets
  let basketsUpdated = 0;
  const updateCountByContract: Record<string, number> = {};

  for (const basket of basketsToUpdate) {
    try {
      await prisma.serviceBasket.update({
        where: { id: basket.id },
        data: { plannedDate: todayDate },
      });

      basketsUpdated++;
      const contractId = basket.contractId;
      updateCountByContract[contractId] =
        (updateCountByContract[contractId] || 0) + 1;

      // Display progress
      const progressBar = createProgressBar(
        basketsUpdated,
        basketsToUpdate.length
      );
      process.stdout.write(`\r${progressBar}`);
    } catch (error) {
      console.error(
        `\n❌ Erro ao atualizar service basket ${basket.id}:`,
        error
      );
      throw error;
    }
  }

  console.log("\n");

  // Display summary
  const executionTime = Date.now() - startTime;
  const summary: ScriptSummary = {
    totalBasketsFound: basketsToUpdate.length,
    basketsUpdated,
    executionTime,
    basketsByContract: updateCountByContract,
  };

  console.log("✨ Resumo:");
  console.log(`- Service-baskets encontradas: ${summary.totalBasketsFound}`);
  console.log(`- Service-baskets atualizadas: ${summary.basketsUpdated}`);
  console.log(`- Nova plannedDate: ${formatDate(todayDate)}`);
  console.log(
    `- Tempo de execução: ${(summary.executionTime / 1000).toFixed(1)}s`
  );

  if (Object.keys(summary.basketsByContract).length > 0) {
    console.log("\n📊 Baskets atualizados por contrato:");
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
    await replanServiceBaskets();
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
