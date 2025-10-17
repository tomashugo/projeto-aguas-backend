/*
  Warnings:

  - You are about to drop the column `closedAt` on the `ordens_servico` table. All the data in the column will be lost.
  - You are about to drop the column `closedHour` on the `ordens_servico` table. All the data in the column will be lost.
  - You are about to drop the column `openedAt` on the `ordens_servico` table. All the data in the column will be lost.
  - You are about to drop the column `openedHour` on the `ordens_servico` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ordens_servico" DROP COLUMN "closedAt",
DROP COLUMN "closedHour",
DROP COLUMN "openedAt",
DROP COLUMN "openedHour";
