import { prisma } from "../src/infra/db/postgresql/helpers/prisma-client";

/**
 * Script para migrar contas existentes adicionando o campo userType
 * Este script deve ser executado após a migração do banco de dados
 */
async function migrateUserTypes() {
  try {
    console.log("Verificando tipos de usuário...");

    // Verificar contas existentes
    const allAccounts = await prisma.account.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        userType: true,
        root: true,
      },
    });

    console.log(`Total de contas encontradas: ${allAccounts.length}`);

    // Mostrar todas as contas
    if (allAccounts.length > 0) {
      console.log("\nContas encontradas:");
      allAccounts.forEach((account) => {
        console.log(
          `- ${account.name} (${account.email}) - userType: ${account.userType} - root: ${account.root}`
        );
      });
    }

    // Verificar se existem contas root
    const rootAccounts = allAccounts.filter((account) => account.root);
    if (rootAccounts.length > 0) {
      console.log(`\nContas root: ${rootAccounts.length}`);
    }

    // Mostrar estatísticas finais
    const adminCount = allAccounts.filter(
      (account) => account.userType === "ADMIN"
    ).length;
    const operationalCount = allAccounts.filter(
      (account) => account.userType === "OPERATIONAL"
    ).length;

    console.log(`\nEstatísticas finais:`);
    console.log(`- Usuários ADMIN: ${adminCount}`);
    console.log(`- Usuários OPERATIONAL: ${operationalCount}`);
    console.log(`- Total: ${allAccounts.length}`);
  } catch (error) {
    console.error("Erro durante a migração:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar migração se o script for chamado diretamente
if (require.main === module) {
  migrateUserTypes();
}

export { migrateUserTypes };
