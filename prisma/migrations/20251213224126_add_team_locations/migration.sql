-- CreateTable
CREATE TABLE "team_locations" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "team_locations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "team_locations_accountId_idx" ON "team_locations"("accountId");

-- CreateIndex
CREATE INDEX "team_locations_timestamp_idx" ON "team_locations"("timestamp");

-- AddForeignKey
ALTER TABLE "team_locations" ADD CONSTRAINT "team_locations_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
