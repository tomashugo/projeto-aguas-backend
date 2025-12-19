-- CreateTable
CREATE TABLE "location_alarms" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "operatorName" TEXT NOT NULL,
    "basketIds" TEXT[],
    "teamNames" TEXT[],
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "minutesSinceLastUpdate" INTEGER,
    "minDistanceFromRoutesKm" DOUBLE PRECISION,
    "contractId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "location_alarms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "location_alarms_accountId_idx" ON "location_alarms"("accountId");

-- CreateIndex
CREATE INDEX "location_alarms_type_idx" ON "location_alarms"("type");

-- CreateIndex
CREATE INDEX "location_alarms_endedAt_idx" ON "location_alarms"("endedAt");

-- CreateIndex
CREATE INDEX "location_alarms_isRead_idx" ON "location_alarms"("isRead");

-- CreateIndex
CREATE INDEX "location_alarms_contractId_idx" ON "location_alarms"("contractId");

-- CreateIndex
CREATE INDEX "location_alarms_startedAt_idx" ON "location_alarms"("startedAt");
