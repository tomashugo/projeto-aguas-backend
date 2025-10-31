export interface VroomInputVehicle {
  id: number;
  start: [number, number];
  end: [number, number];
  capacity: number[];
  skills: number[];
}

export interface VroomInputJob {
  id: number;
  service: number;
  delivery: number[];
  priority: number;
  location: [number, number];
  skills: number[];
}

export interface VroomInput {
  vehicles: VroomInputVehicle[];
  jobs: VroomInputJob[];
}

export interface VroomRouteStep {
  type: string;
  location?: [number, number];
  id?: number;
  job?: number;
  setup: number;
  service: number;
  waiting_time: number;
  load: number[];
  arrival: number;
  duration: number;
  violations: any[];
  distance: number;
}

export interface VroomRoute {
  vehicle: number;
  cost: number;
  setup: number;
  service: number;
  duration: number;
  waiting_time: number;
  priority: number;
  distance: number;
  steps: VroomRouteStep[];
  violations: any[];
  geometry: string;
}

export interface VroomSummary {
  cost: number;
  routes: number;
  unassigned: number;
  delivery: number[];
  pickup: number[];
  setup: number;
  service: number;
  duration: number;
  waiting_time: number;
  priority: number;
  distance: number;
  violations: any[];
}

export interface VroomResponse {
  code: number;
  summary: VroomSummary;
  unassigned: any[];
  routes: VroomRoute[];
}

export interface SimplifiedStep {
  type: string;
  location: [number, number];
  id?: string; // Only present for job type steps
}

export interface SimplifiedRoute {
  vehicle: string;
  distance: number;
  steps: SimplifiedStep[];
  geometry?: string;
}

export interface SimplifiedRouteResponse {
  routes: SimplifiedRoute[];
}

export interface RouteMultiSkillModel {
  contractId: string;
}

export interface RouteMultiSkill {
  route(model: RouteMultiSkillModel): Promise<SimplifiedRouteResponse>;
}
