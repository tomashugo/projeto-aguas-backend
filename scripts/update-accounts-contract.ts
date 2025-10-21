import { prisma } from '../src/infra/db/postgresql/helpers/prisma-client';

async function updateAccountsWithContract() {
  console.log('🔄 Atualizando contas com contractId...');
  
  try {
    // Buscar contas sem contractId
    const accountsWithoutContract = await prisma.account.findMany({
      where: { contractId: null }
    });
    
    console.log(`📊 Encontradas ${accountsWithoutContract.length} contas sem contractId`);
    
    // Buscar primeiro contrato disponível
    const firstContract = await prisma.contract.findFirst();
    
    if (!firstContract) {
      console.log('⚠️ Nenhum contrato encontrado. Criando contrato padrão...');
      
      const defaultContract = await prisma.contract.create({
        data: {
          number: 'DEFAULT-001',
          contractor: 'Sistema Padrão',
          statusText: 'Ativo'
        }
      });
      
      // Atualizar todas as contas com o contrato padrão
      await prisma.account.updateMany({
        where: { contractId: null },
        data: { contractId: defaultContract.id }
      });
      
      console.log(`✅ Todas as contas vinculadas ao contrato padrão: ${defaultContract.id}`);
    } else {
      // Atualizar contas com o primeiro contrato
      await prisma.account.updateMany({
        where: { contractId: null },
        data: { contractId: firstContract.id }
      });
      
      console.log(`✅ Contas vinculadas ao contrato: ${firstContract.id}`);
    }
    
  } catch (error) {
    console.error('❌ Erro ao atualizar contas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAccountsWithContract().catch(console.error);
