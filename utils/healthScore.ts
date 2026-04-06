import type {
  Home,
  FilterLocation,
  HVACTask,
  DryerVentConfig,
} from "@/types";
import { predictFilter } from "./filterPredictor";
import { predictHVACTask } from "./hvacScheduler";
import { predictDryerVent } from "./dryerVentPredictor";

export interface HomeHealthData {
  score: number;
  overdueCount: number;
  dueSoonCount: number;
  okCount: number;
}

export function calculateHomeHealth(
  home: Home,
  filters: FilterLocation[],
  hvacTasks: HVACTask[],
  dryerVents: DryerVentConfig[]
): HomeHealthData {
  const homeFilters = filters.filter((f) => f.homeId === home.id);
  const homeHvac = hvacTasks.filter((t) => t.homeId === home.id);
  const homeDryer = dryerVents.filter((d) => d.homeId === home.id);

  let totalTasks = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;
  let okCount = 0;

  for (const filter of homeFilters) {
    totalTasks++;
    const pred = predictFilter(filter);
    if (pred.urgencyLevel === "red") overdueCount++;
    else if (pred.urgencyLevel === "yellow") dueSoonCount++;
    else okCount++;
  }

  for (const task of homeHvac) {
    totalTasks++;
    const pred = predictHVACTask(task);
    if (pred.isOverdue) overdueCount++;
    else if (pred.urgencyLevel === "yellow") dueSoonCount++;
    else okCount++;
  }

  for (const vent of homeDryer) {
    totalTasks++;
    const pred = predictDryerVent(vent);
    if (pred.isOverdue) overdueCount++;
    else if (pred.urgencyLevel === "yellow") dueSoonCount++;
    else okCount++;
  }

  if (totalTasks === 0) {
    return { score: 100, overdueCount: 0, dueSoonCount: 0, okCount: 0 };
  }

  const score = Math.round((okCount / totalTasks) * 100);

  return { score, overdueCount, dueSoonCount, okCount };
}
