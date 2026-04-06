import { addDays, differenceInDays, parseISO } from "date-fns";
import type { DryerVentConfig, DryerVentPrediction, UrgencyLevel } from "@/types";
import {
  DRYER_VENT_BASE_INTERVALS,
  DRYER_VENT_HIGH_USE_ADJUSTMENT_DAYS,
} from "@/constants";

export function getDryerVentInterval(config: DryerVentConfig): number {
  let interval = DRYER_VENT_BASE_INTERVALS[config.ventType];
  if (config.highUse) {
    interval += DRYER_VENT_HIGH_USE_ADJUSTMENT_DAYS;
  }
  return Math.max(interval, 30);
}

export function predictDryerVent(config: DryerVentConfig): DryerVentPrediction {
  const intervalDays = getDryerVentInterval(config);

  if (!config.lastCleanedDate) {
    return {
      daysRemaining: 0,
      nextCleaningDate: new Date().toISOString(),
      isOverdue: true,
      urgencyLevel: "red",
      isFireRisk: true,
      intervalDays,
    };
  }

  const lastCleaned = parseISO(config.lastCleanedDate);
  const nextCleaning = addDays(lastCleaned, intervalDays);
  const today = new Date();
  const daysRemaining = differenceInDays(nextCleaning, today);
  const isOverdue = daysRemaining < 0;
  const isFireRisk = isOverdue && Math.abs(daysRemaining) > 30;

  let urgencyLevel: UrgencyLevel = "green";
  if (isOverdue) {
    urgencyLevel = "red";
  } else if (daysRemaining <= 30) {
    urgencyLevel = "yellow";
  }

  return {
    daysRemaining: Math.max(daysRemaining, 0),
    nextCleaningDate: nextCleaning.toISOString(),
    isOverdue,
    urgencyLevel,
    isFireRisk,
    intervalDays,
  };
}

export function buildDryerVentKitUrl(): string {
  return "https://www.amazon.com/s?k=dryer+vent+cleaning+kit";
}

export function buildDryerVentServiceUrl(): string {
  return "https://www.google.com/search?q=dryer+vent+cleaning+service+near+me";
}
