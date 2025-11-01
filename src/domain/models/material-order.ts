export interface MaterialOrderModel {
  id: string;
  quantity: number;
  orderId: string;
  materialId: string;
  warehouseId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MaterialOrderWithRelations extends MaterialOrderModel {
  order: {
    contractId: string;
    number: string;
    contract: {
      number: string;
      contractor: string | null;
    };
  };
  material: {
    name: string;
    unit: string | null;
  };
  warehouse: {
    name: string;
    address: string | null;
  } | null;
}
