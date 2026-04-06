import { addDays, differenceInDays, parseISO } from "date-fns";
import type { HVACTask, HVACTaskPrediction, UrgencyLevel } from "@/types";
import { HVAC_INTERVAL_DAYS } from "@/constants";

export function predictHVACTask(task: HVACTask): HVACTaskPrediction {
  const intervalDays = HVAC_INTERVAL_DAYS[task.interval];

  if (!task.lastDoneDate) {
    return {
      daysRemaining: 0,
      nextDueDate: new Date().toISOString(),
      isOverdue: true,
      urgencyLevel: "red",
      intervalDays,
    };
  }

  const lastDone = parseISO(task.lastDoneDate);
  const nextDue = addDays(lastDone, intervalDays);
  const today = new Date();
  const daysRemaining = differenceInDays(nextDue, today);
  const isOverdue = daysRemaining < 0;

  let urgencyLevel: UrgencyLevel = "green";
  if (isOverdue) {
    urgencyLevel = "red";
  } else if (daysRemaining <= 30) {
    urgencyLevel = "yellow";
  }

  return {
    daysRemaining: Math.max(daysRemaining, 0),
    nextDueDate: nextDue.toISOString(),
    isOverdue,
    urgencyLevel,
    intervalDays,
  };
}

export function getAnnualCosts(tasks: HVACTask[]): number {
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  return tasks.reduce((sum, task) => {
    if (
      task.cost &&
      task.lastDoneDate &&
      parseISO(task.lastDoneDate) >= yearStart
    ) {
      return sum + task.cost;
    }
    return sum;
  }, 0);
}
