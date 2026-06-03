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

// http://4.224.186.213/evaluation-service/notifications

// {
//   "notifications": [
//     { "ID": "d146095a-0d86-4a34-9e69-3900a14576bc", "Type": "Result",    "Message": "mid-sem",                        "Timestamp": "2026-04-22 17:51:30" },
//     { "ID": "b283218f-ea5a-4b7c-93a9-1f2f240d64b0", "Type": "Placement", "Message": "CSX Corporation hiring",          "Timestamp": "2026-04-22 17:51:18" },
//     { "ID": "81589ada-0ad3-4f77-9554-f52fb558e09d", "Type": "Event",     "Message": "farewell",                       "Timestamp": "2026-04-22 17:51:06" },
//   ]
// }


// http://4.224.186.213/evaluation-service/depots
// {
//   "depots": [
//     { "ID": 1, "MechanicHours": 60  },
//     { "ID": 2, "MechanicHours": 135 },
//     { "ID": 3, "MechanicHours": 188 },
//     { "ID": 4, "MechanicHours": 97  },
//     { "ID": 5, "MechanicHours": 164 }
//   ]
// }


// http://4.224.186.213/evaluation-service/vehicles

// {
//   "vehicles": [
//     { "TaskID": "264e638f-1c7a-4d67-9f9c-53f3d1766d37", "Duration": 1, "Impact": 5  },
//     { "TaskID": "73ce9dca-1536-4a7a-9f1e-c67083afad61", "Duration": 6, "Impact": 2  },
//     { "TaskID": "4b6e22ee-b4ed-45a4-a6af-5294b0d69f37", "Duration": 1, "Impact": 3  },
//     { "TaskID": "d6372f32-852b-46a9-8e8c-e730fecc3c22", "Duration": 5, "Impact": 5  },
//     { "TaskID": "ec40b581-bdfc-43e0-a047-871fdafe8167", "Duration": 7, "Impact": 3  },
//     { "TaskID": "fb1e3165-67c9-4e96-a5c3-2d20085d293b", "Duration": 6, "Impact": 3  },
//     { "TaskID": "330065c0-3815-4e10-a18a-b93b117e30a8", "Duration": 5, "Impact": 1  },
//   ]
// }