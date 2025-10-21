import { MongoHelper } from "../src/infra/db/mongodb/helpers/mongo-helper";
import { prisma } from "../src/infra/db/postgresql/helpers/prisma-client";

interface MongoAccount {
  _id: any;
  email: string;
}

async function validateMigration() {
  console.log("🔍 Validando migração...");

  const mongoUrl =
    process.env.MONGO_URL || "mongodb://localhost:27017/aguas-do-rio";
  await MongoHelper.connect(mongoUrl);

  try {
    const accountCollection = await MongoHelper.getCollection("accounts");
    if (!accountCollection) {
      console.log("⚠️ Coleção accounts não encontrada no MongoDB");
      const postgresAccounts = await prisma.account.findMany();
      console.log(`📊 PostgreSQL: ${postgresAccounts.length} contas`);
      return;
    }

    const mongoAccounts = (await accountCollection
      .find({})
      .toArray()) as unknown as MongoAccount[];
    const postgresAccounts = await prisma.account.findMany();

    console.log(`📊 MongoDB: ${mongoAccounts.length} contas`);
    console.log(`📊 PostgreSQL: ${postgresAccounts.length} contas`);

    // Validar contas críticas
    for (const mongoAccount of mongoAccounts) {
      const postgresAccount = await prisma.account.findUnique({
        where: { email: mongoAccount.email },
      });

      if (!postgresAccount) {
        console.error(
          `❌ Conta não encontrada no PostgreSQL: ${mongoAccount.email}`
        );
      } else {
        console.log(`✅ Conta validada: ${mongoAccount.email}`);
      }
    }
  } catch (error) {
    console.error("❌ Erro na validação:", error);
  } finally {
    await MongoHelper.disconnect();
    await prisma.$disconnect();
  }
}

validateMigration().catch(console.error);
