import { Request, Response } from 'express';
import { fetchDepots, fetchVehicles } from './api';
import { optimizeSchedule } from './scheduler';
import { ScheduleResult } from './types';
import { Log } from '../../logging_middleware/dist/index';

export async function scheduleVehicles(req: Request, res: Response): Promise<void> {
  try {
    Log('backend', 'info', 'controller', 'Processing vehicle scheduling request');

    const [depots, vehicles] = await Promise.all([fetchDepots(), fetchVehicles()]);

    const results: ScheduleResult[] = depots.map(depot => {
      Log('backend', 'debug', 'controller', `Processing depot ${depot.ID} with ${depot.MechanicHours} hours`);
      
      const selectedTasks = optimizeSchedule(vehicles, depot.MechanicHours);
      const totalDuration = selectedTasks.reduce((sum, v) => sum + v.Duration, 0);
      const totalImpact = selectedTasks.reduce((sum, v) => sum + v.Impact, 0);

      return {
        depotID: depot.ID,
        mechanicHours: depot.MechanicHours,
        selectedTasks,
        totalDuration,
        totalImpact
      };
    });

    Log('backend', 'info', 'controller', `Successfully scheduled vehicles for ${results.length} depots`);
    res.json({ success: true, schedules: results });
  } catch (error: any) {
    Log('backend', 'error', 'controller', `Scheduling failed: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
}
