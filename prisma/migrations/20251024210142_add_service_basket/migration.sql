/*
  Warnings:

  - You are about to drop the column `contractId` on the `status` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."status" DROP CONSTRAINT "status_contractId_fkey";

-- DropIndex
DROP INDEX "public"."status_contractId_idx";

-- AlterTable
ALTER TABLE "ordens_servico" ADD COLUMN     "serviceBasketId" TEXT;

-- AlterTable
ALTER TABLE "status" DROP COLUMN "contractId";

-- CreateTable
CREATE TABLE "service_baskets" (
    "id" TEXT NOT NULL,
    "plannedDate" TIMESTAMP(3) NOT NULL,
    "accountId" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_baskets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "service_baskets_accountId_idx" ON "service_baskets"("accountId");

-- CreateIndex
CREATE INDEX "service_baskets_contractId_idx" ON "service_baskets"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "service_baskets_accountId_plannedDate_key" ON "service_baskets"("accountId", "plannedDate");

-- CreateIndex
CREATE INDEX "ordens_servico_serviceBasketId_idx" ON "ordens_servico"("serviceBasketId");

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_serviceBasketId_fkey" FOREIGN KEY ("serviceBasketId") REFERENCES "service_baskets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_baskets" ADD CONSTRAINT "service_baskets_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_baskets" ADD CONSTRAINT "service_baskets_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
