interface ComputingTimes {
  loading: number
  solving: number
}

interface Summary {
  cost: number
  routes: number
  unassigned: number
  delivery: number[]
  amount: number[]
  pickup: number[]
  setup: number
  service: number
  duration: number
  waiting_time: number
  priority: number
  violations: number[]
  computing_times: ComputingTimes
}

interface Unassigned {
  id: number
  location: number[]
  type: string
  description: string
}

interface Step {
  type: string
  location: number[]
  setup: number
  service: number
  waiting_time: number
  load: number[]
  arrival: number
  duration: number
  violations: any[]
}

interface Route {
  vehicle: number
  cost: number
  delivery: number[]
  amount: number[]
  pickup: number[]
  setup: number
  service: number
  duration: number
  waiting_time: number
  priority: number
  steps: Step[]
  violations: any[]
}

interface Body {
  code: number
  summary: Summary
  unassigned: Unassigned[]
  routes: Route[]
}

export interface MultiRouterModel {
  id: string
  uploadId: string
  body: Body
  createdAt: Date
}
