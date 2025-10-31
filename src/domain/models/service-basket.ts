import { OrderModel } from "./order";
import { AccountModel } from "./account";
import { TeamModel } from "./team";

export interface ServiceBasketModel {
  id: string;
  plannedDate: Date;
  distance: number | null;
  geometry: string | null;
  accountId: string | null;
  contractId: string;
  teamId: string | null;
  orders: OrderModel[];
  account: AccountModel | null;
  contract: {
    id: string;
    number: string;
    contractor: string | null;
  };
  team: TeamModel | null;
  createdAt: Date;
  updatedAt: Date;
}
