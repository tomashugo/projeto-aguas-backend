import { MongoHelper } from '../src/infra/db/mongodb/helpers/mongo-helper';
import { prisma } from '../src/infra/db/postgresql/helpers/prisma-client';

interface MongoAccount {
  _id: any;
  name: string;
  email: string;
  password: string;
  tokenVersion?: number;
  accessToken?: string;
  createdAt?: Date;
}

async function migrateAccounts() {
  console.log('🚀 Iniciando migração de contas...');
  
  // Conectar ao MongoDB
  const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/backend-aguas';
  await MongoHelper.connect(mongoUrl);
  
  try {
    const accountCollection = await MongoHelper.getCollection('accounts');
    if (!accountCollection) {
      throw new Error('Não foi possível conectar à coleção accounts');
    }
    
    const mongoAccounts = await accountCollection.find({}).toArray() as unknown as MongoAccount[];
    
    console.log(`📊 Encontradas ${mongoAccounts.length} contas no MongoDB`);
    
    let migrated = 0;
    let errors = 0;
    
    for (const account of mongoAccounts) {
      try {
        // Mapear dados do MongoDB para PostgreSQL
        const accountData = {
          id: account._id.toString(),
          name: account.name,
          email: account.email,
          password: account.password,
          tokenVersion: account.tokenVersion || 0,
          accessToken: account.accessToken || null,
          root: false, // Valor padrão para contas existentes
          contractId: null, // Valor padrão - pode ser atualizado posteriormente
          createdAt: account.createdAt || new Date(),
          updatedAt: new Date()
        };
        
        await prisma.account.upsert({
          where: { email: account.email },
          update: {
            name: accountData.name,
            password: accountData.password,
            tokenVersion: accountData.tokenVersion,
            accessToken: accountData.accessToken,
            updatedAt: accountData.updatedAt
          },
          create: accountData
        });
        
        migrated++;
        console.log(`✅ Migrada conta: ${account.email}`);
        
      } catch (error) {
        errors++;
        console.error(`❌ Erro ao migrar conta ${account.email}:`, error);
      }
    }
    
    console.log(`\n📈 Resumo da migração:`);
    console.log(`✅ Contas migradas: ${migrated}`);
    console.log(`❌ Erros: ${errors}`);
    console.log(`📊 Total processado: ${mongoAccounts.length}`);
    
  } catch (error) {
    console.error('❌ Erro durante migração:', error);
  } finally {
    await MongoHelper.disconnect();
    await prisma.$disconnect();
  }
}

// Executar migração
migrateAccounts().catch(console.error);
