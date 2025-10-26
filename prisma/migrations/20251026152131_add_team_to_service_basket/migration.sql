-- DropIndex
DROP INDEX "public"."service_baskets_accountId_plannedDate_key";

-- AlterTable
ALTER TABLE "service_baskets" ADD COLUMN     "teamId" TEXT,
ALTER COLUMN "accountId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "service_baskets_teamId_idx" ON "service_baskets"("teamId");

-- AddForeignKey
ALTER TABLE "service_baskets" ADD CONSTRAINT "service_baskets_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "equipes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
