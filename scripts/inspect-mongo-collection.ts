import { MongoHelper } from "../src/infra/db/mongodb/helpers/mongo-helper";

async function inspectMongoCollection() {
  console.log("🔍 Inspecionando collection aguas-do-rio...");

  const mongoUrl =
    process.env.MONGO_URL || "mongodb://localhost:27017/backend-aguas";
  await MongoHelper.connect(mongoUrl);

  try {
    const collection = await MongoHelper.getCollection("aguas-do-rio");
    if (!collection) {
      console.log("❌ Collection aguas-do-rio não encontrada");
      return;
    }

    // Contar documentos
    const count = await collection.countDocuments();
    console.log(`📊 Total de documentos: ${count}`);

    // Buscar alguns documentos para ver a estrutura
    const documents = await collection.find({}).limit(5).toArray();
    console.log("\n📋 Primeiros 5 documentos:");
    documents.forEach((doc, index) => {
      console.log(`\n--- Documento ${index + 1} ---`);
      console.log(JSON.stringify(doc, null, 2));
    });

    // Verificar se há documentos com campos de conta
    const accountLikeDocs = await collection
      .find({
        $or: [
          { email: { $exists: true } },
          { name: { $exists: true } },
          { password: { $exists: true } },
        ],
      })
      .limit(3)
      .toArray();

    console.log(`\n👤 Documentos com campos de conta: ${accountLikeDocs.length}`);
    accountLikeDocs.forEach((doc, index) => {
      console.log(`\n--- Conta ${index + 1} ---`);
      console.log(JSON.stringify(doc, null, 2));
    });
  } catch (error) {
    console.error("❌ Erro ao inspecionar collection:", error);
  } finally {
    await MongoHelper.disconnect();
  }
}

inspectMongoCollection().catch(console.error);
