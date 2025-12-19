-- CreateTable
CREATE TABLE "checklist_templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "triggerMoment" TEXT NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "contractId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checklist_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklist_template_fields" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "fieldType" TEXT NOT NULL,
    "options" TEXT[],
    "order" INTEGER NOT NULL DEFAULT 0,
    "checklistTemplateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checklist_template_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklist_responses" (
    "id" TEXT NOT NULL,
    "checklistTemplateId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "orderId" TEXT,
    "serviceBasketId" TEXT,
    "contractId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checklist_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklist_field_responses" (
    "id" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "checklistResponseId" TEXT NOT NULL,
    "checklistTemplateFieldId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checklist_field_responses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "checklist_templates_contractId_idx" ON "checklist_templates"("contractId");

-- CreateIndex
CREATE INDEX "checklist_templates_triggerMoment_idx" ON "checklist_templates"("triggerMoment");

-- CreateIndex
CREATE INDEX "checklist_template_fields_checklistTemplateId_idx" ON "checklist_template_fields"("checklistTemplateId");

-- CreateIndex
CREATE INDEX "checklist_responses_checklistTemplateId_idx" ON "checklist_responses"("checklistTemplateId");

-- CreateIndex
CREATE INDEX "checklist_responses_accountId_idx" ON "checklist_responses"("accountId");

-- CreateIndex
CREATE INDEX "checklist_responses_orderId_idx" ON "checklist_responses"("orderId");

-- CreateIndex
CREATE INDEX "checklist_responses_serviceBasketId_idx" ON "checklist_responses"("serviceBasketId");

-- CreateIndex
CREATE INDEX "checklist_responses_contractId_idx" ON "checklist_responses"("contractId");

-- CreateIndex
CREATE INDEX "checklist_responses_createdAt_idx" ON "checklist_responses"("createdAt");

-- CreateIndex
CREATE INDEX "checklist_field_responses_checklistResponseId_idx" ON "checklist_field_responses"("checklistResponseId");

-- CreateIndex
CREATE INDEX "checklist_field_responses_checklistTemplateFieldId_idx" ON "checklist_field_responses"("checklistTemplateFieldId");

-- AddForeignKey
ALTER TABLE "checklist_templates" ADD CONSTRAINT "checklist_templates_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_template_fields" ADD CONSTRAINT "checklist_template_fields_checklistTemplateId_fkey" FOREIGN KEY ("checklistTemplateId") REFERENCES "checklist_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_responses" ADD CONSTRAINT "checklist_responses_checklistTemplateId_fkey" FOREIGN KEY ("checklistTemplateId") REFERENCES "checklist_templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_responses" ADD CONSTRAINT "checklist_responses_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_responses" ADD CONSTRAINT "checklist_responses_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ordens_servico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_responses" ADD CONSTRAINT "checklist_responses_serviceBasketId_fkey" FOREIGN KEY ("serviceBasketId") REFERENCES "service_baskets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_responses" ADD CONSTRAINT "checklist_responses_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "contratos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_field_responses" ADD CONSTRAINT "checklist_field_responses_checklistResponseId_fkey" FOREIGN KEY ("checklistResponseId") REFERENCES "checklist_responses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklist_field_responses" ADD CONSTRAINT "checklist_field_responses_checklistTemplateFieldId_fkey" FOREIGN KEY ("checklistTemplateFieldId") REFERENCES "checklist_template_fields"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
