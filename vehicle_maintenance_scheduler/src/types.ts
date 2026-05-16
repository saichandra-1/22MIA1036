export interface Vehicle {
  TaskID: string;
  Duration: number;
  Impact: number;
}

export interface Depot {
  ID: number;
  MechanicHours: number;
}

export interface ScheduleResult {
  depotID: number;
  mechanicHours: number;
  selectedTasks: Vehicle[];
  totalDuration: number;
  totalImpact: number;
}
