import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";
import {
  type ListLocationAlarmFilters,
  type ListLocationAlarmResult,
} from "../../../../domain/usecases/list-location-alarm";

export interface ListLocationAlarmRepository {
  list(filters?: ListLocationAlarmFilters): Promise<ListLocationAlarmResult>;
}

