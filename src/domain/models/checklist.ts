// Enums para tipos de checklist
export enum TriggerMoment {
  SHIFT_START = "SHIFT_START",
  BEFORE_SERVICE = "BEFORE_SERVICE",
  AFTER_SERVICE = "AFTER_SERVICE",
}

export enum FieldType {
  BOOLEAN = "BOOLEAN",
  LIST = "LIST",
  TEXT = "TEXT",
}

// Modelo de campo do template
export interface ChecklistTemplateFieldModel {
  id: string;
  label: string;
  fieldType: string;
  options: string[];
  order: number;
  checklistTemplateId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Modelo de template de checklist
export interface ChecklistTemplateModel {
  id: string;
  name: string;
  triggerMoment: string;
  isRequired: boolean;
  contractId: string;
  createdAt: Date;
  updatedAt: Date;
  fields?: ChecklistTemplateFieldModel[];
}

// Modelo de resposta de campo
export interface ChecklistFieldResponseModel {
  id: string;
  value: string;
  checklistResponseId: string;
  checklistTemplateFieldId: string;
  createdAt: Date;
  updatedAt: Date;
  checklistTemplateField?: {
    id: string;
    label: string;
    fieldType: string;
    order: number;
  };
}

// Modelo de resposta de checklist
export interface ChecklistResponseModel {
  id: string;
  checklistTemplateId: string;
  accountId: string;
  orderId: string | null;
  serviceBasketId: string | null;
  contractId: string;
  createdAt: Date;
  updatedAt: Date;
  checklistTemplate?: {
    id: string;
    name: string;
    triggerMoment: string;
    isRequired?: boolean;
  };
  account?: {
    id: string;
    name: string;
    email: string;
  };
  order?: {
    id: string;
    number: string;
  } | null;
  serviceBasket?: {
    id: string;
    plannedDate: Date;
    team?: {
      id: string;
      identifier: string;
      carPlate: string | null;
    } | null;
  } | null;
  fieldResponses?: ChecklistFieldResponseModel[];
}

