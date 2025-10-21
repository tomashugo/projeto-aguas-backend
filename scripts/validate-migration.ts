import { MongoHelper } from '../src/infra/db/mongodb/helpers/mongo-helper';
import { prisma } from '../src/infra/db/postgresql/helpers/prisma-client';

async function validateMigration() {
  console.log('🔍 Validando migração...');
  
  await MongoHelper.connect(process.env.MONGO_URL!);
  
  try {
    const accountCollection = await MongoHelper.getCollection('accounts');
    const mongoAccounts = await accountCollection.find({}).toArray();
    const postgresAccounts = await prisma.account.findMany();
    
    console.log(`📊 MongoDB: ${mongoAccounts.length} contas`);
    console.log(`📊 PostgreSQL: ${postgresAccounts.length} contas`);
    
    // Validar contas críticas
    for (const mongoAccount of mongoAccounts) {
      const postgresAccount = await prisma.account.findUnique({
        where: { email: mongoAccount.email }
      });
      
      if (!postgresAccount) {
        console.error(`❌ Conta não encontrada no PostgreSQL: ${mongoAccount.email}`);
      } else {
        console.log(`✅ Conta validada: ${mongoAccount.email}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Erro na validação:', error);
  } finally {
    await MongoHelper.disconnect();
    await prisma.$disconnect();
  }
}

validateMigration().catch(console.error);
