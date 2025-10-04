-- CreateTable
CREATE TABLE "status" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,

    CONSTRAINT "status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipos_contato" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "tipos_contato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contratos" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "contractor" TEXT,
    "cnpj" TEXT,
    "cpf" TEXT,
    "alias" TEXT,
    "startValidity" TIMESTAMP(3),
    "endValidity" TIMESTAMP(3),
    "plan" TEXT,
    "statusText" TEXT,

    CONSTRAINT "contratos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contatos" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "nickname" TEXT,
    "note" TEXT,
    "contractId" TEXT NOT NULL,
    "typeId" TEXT,

    CONSTRAINT "contatos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "setup" (
    "id" TEXT NOT NULL,
    "step" TEXT,
    "contractId" TEXT NOT NULL,

    CONSTRAINT "setup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipes" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "carPlate" TEXT,
    "skillId" TEXT,
    "contractId" TEXT NOT NULL,

    CONSTRAINT "equipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipos_servico" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "estimatedTimeMin" INTEGER,
    "estimatedCost" DECIMAL(12,2),
    "estimatedMaterial" TEXT,
    "contractId" TEXT NOT NULL,
    "skillId" TEXT,

    CONSTRAINT "tipos_servico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ordens_servico" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "openedAt" TIMESTAMP(3),
    "openedHour" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "closedHour" TIMESTAMP(3),
    "origin" TEXT,
    "note" TEXT,
    "attachments" TEXT[],
    "contractId" TEXT NOT NULL,
    "consumerUnitId" TEXT,
    "serviceTypeId" TEXT,
    "statusId" TEXT,

    CONSTRAINT "ordens_servico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unidade_consumidora" (
    "id" TEXT NOT NULL,
    "installation" TEXT NOT NULL,
    "address" TEXT,
    "cep" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "meter" TEXT,
    "contractId" TEXT NOT NULL,
    "partnerId" TEXT,

    CONSTRAINT "unidade_consumidora_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parceiro_negocio" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cpf" TEXT,
    "cnpj" TEXT,
    "birthDate" TIMESTAMP(3),
    "address" TEXT,
    "cep" TEXT,
    "createdAt" TIMESTAMP(3),
    "email" TEXT,
    "phone" TEXT,
    "contractId" TEXT NOT NULL,

    CONSTRAINT "parceiro_negocio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "status_contractId_idx" ON "status"("contractId");

-- CreateIndex
CREATE INDEX "skills_contractId_idx" ON "skills"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "contratos_number_key" ON "contratos"("number");

-- CreateIndex
CREATE INDEX "contatos_contractId_idx" ON "contatos"("contractId");

-- CreateIndex
CREATE INDEX "contatos_typeId_idx" ON "contatos"("typeId");

-- CreateIndex
CREATE INDEX "setup_contractId_idx" ON "setup"("contractId");

-- CreateIndex
CREATE INDEX "equipes_skillId_idx" ON "equipes"("skillId");

-- CreateIndex
CREATE INDEX "equipes_contractId_idx" ON "equipes"("contractId");

-- CreateIndex
CREATE INDEX "tipos_servico_contractId_idx" ON "tipos_servico"("contractId");

-- CreateIndex
CREATE INDEX "tipos_servico_skillId_idx" ON "tipos_servico"("skillId");

-- CreateIndex
CREATE INDEX "ordens_servico_contractId_idx" ON "ordens_servico"("contractId");

-- CreateIndex
CREATE INDEX "ordens_servico_consumerUnitId_idx" ON "ordens_servico"("consumerUnitId");

-- CreateIndex
CREATE INDEX "ordens_servico_serviceTypeId_idx" ON "ordens_servico"("serviceTypeId");

-- CreateIndex
CREATE INDEX "ordens_servico_statusId_idx" ON "ordens_servico"("statusId");

-- CreateIndex
CREATE INDEX "unidade_consumidora_contractId_idx" ON "unidade_consumidora"("contractId");

-- CreateIndex
CREATE INDEX "unidade_consumidora_partnerId_idx" ON "unidade_consumidora"("partnerId");

-- CreateIndex
CREATE UNIQUE INDEX "unidade_consumidora_contractId_installation_key" ON "unidade_consumidora"("contractId", "installation");

-- CreateIndex
CREATE INDEX "parceiro_negocio_contractId_idx" ON "parceiro_negocio"("contractId");

-- AddForeignKey
ALTER TABLE "status" ADD CONSTRAINT "status_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skills" ADD CONSTRAINT "skills_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contatos" ADD CONSTRAINT "contatos_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contatos" ADD CONSTRAINT "contatos_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "tipos_contato"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "setup" ADD CONSTRAINT "setup_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipes" ADD CONSTRAINT "equipes_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "skills"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipes" ADD CONSTRAINT "equipes_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tipos_servico" ADD CONSTRAINT "tipos_servico_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tipos_servico" ADD CONSTRAINT "tipos_servico_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "skills"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_consumerUnitId_fkey" FOREIGN KEY ("consumerUnitId") REFERENCES "unidade_consumidora"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_serviceTypeId_fkey" FOREIGN KEY ("serviceTypeId") REFERENCES "tipos_servico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "status"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unidade_consumidora" ADD CONSTRAINT "unidade_consumidora_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unidade_consumidora" ADD CONSTRAINT "unidade_consumidora_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "parceiro_negocio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parceiro_negocio" ADD CONSTRAINT "parceiro_negocio_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
