-- CreateTable
CREATE TABLE "bases" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "street" TEXT,
    "number" TEXT,
    "complement" TEXT,
    "zipCode" TEXT,
    "neighborhood" TEXT,
    "city" TEXT,
    "state" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "contractId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bases_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bases_contractId_idx" ON "bases"("contractId");

-- AddForeignKey
ALTER TABLE "bases" ADD CONSTRAINT "bases_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
