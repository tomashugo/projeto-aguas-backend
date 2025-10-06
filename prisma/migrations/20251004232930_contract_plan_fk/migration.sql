/*
  Warnings:

  - You are about to drop the column `plan` on the `contratos` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "contratos" DROP COLUMN "plan",
ADD COLUMN     "planId" TEXT;

-- CreateTable
CREATE TABLE "plans" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plans_name_key" ON "plans"("name");

-- CreateIndex
CREATE INDEX "contratos_planId_idx" ON "contratos"("planId");

-- AddForeignKey
ALTER TABLE "contratos" ADD CONSTRAINT "contratos_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;
