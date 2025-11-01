-- CreateTable
CREATE TABLE "materiais" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "unit" TEXT,
    "contractId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materiais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "almoxarifados" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "contractId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "almoxarifados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materiais_ordem" (
    "id" TEXT NOT NULL,
    "quantity" DECIMAL(12,2) NOT NULL,
    "orderId" TEXT NOT NULL,
    "materialId" TEXT NOT NULL,
    "warehouseId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materiais_ordem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_MaterialToServiceType" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_MaterialToServiceType_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "materiais_contractId_idx" ON "materiais"("contractId");

-- CreateIndex
CREATE INDEX "almoxarifados_contractId_idx" ON "almoxarifados"("contractId");

-- CreateIndex
CREATE INDEX "materiais_ordem_orderId_idx" ON "materiais_ordem"("orderId");

-- CreateIndex
CREATE INDEX "materiais_ordem_materialId_idx" ON "materiais_ordem"("materialId");

-- CreateIndex
CREATE INDEX "materiais_ordem_warehouseId_idx" ON "materiais_ordem"("warehouseId");

-- CreateIndex
CREATE INDEX "_MaterialToServiceType_B_index" ON "_MaterialToServiceType"("B");

-- AddForeignKey
ALTER TABLE "materiais" ADD CONSTRAINT "materiais_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "almoxarifados" ADD CONSTRAINT "almoxarifados_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materiais_ordem" ADD CONSTRAINT "materiais_ordem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ordens_servico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materiais_ordem" ADD CONSTRAINT "materiais_ordem_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "materiais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materiais_ordem" ADD CONSTRAINT "materiais_ordem_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "almoxarifados"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MaterialToServiceType" ADD CONSTRAINT "_MaterialToServiceType_A_fkey" FOREIGN KEY ("A") REFERENCES "materiais"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MaterialToServiceType" ADD CONSTRAINT "_MaterialToServiceType_B_fkey" FOREIGN KEY ("B") REFERENCES "tipos_servico"("id") ON DELETE CASCADE ON UPDATE CASCADE;
