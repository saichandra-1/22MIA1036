import { Vehicle } from './types';
import { Log } from '../../logging_middleware/dist/index';

// 0/1 Knapsack optimization using dynamic programming
export function optimizeSchedule(vehicles: Vehicle[], capacity: number): Vehicle[] {
  const n = vehicles.length;
  const dp: number[][] = Array(n + 1).fill(0).map(() => Array(capacity + 1).fill(0));

  // Build DP table
  for (let i = 1; i <= n; i++) {
    const vehicle = vehicles[i - 1];
    for (let w = 0; w <= capacity; w++) {
      if (vehicle.Duration <= w) {
        dp[i][w] = Math.max(
          dp[i - 1][w],
          dp[i - 1][w - vehicle.Duration] + vehicle.Impact
        );
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Backtrack to find selected vehicles
  const selected: Vehicle[] = [];
  let w = capacity;
  for (let i = n; i > 0 && w > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      const vehicle = vehicles[i - 1];
      selected.push(vehicle);
      w -= vehicle.Duration;
    }
  }

  Log('backend', 'info', 'service', `Optimized schedule: ${selected.length} tasks selected with total impact ${dp[n][capacity]}`);
  
  return selected;
}
