import { addDays, differenceInDays, parseISO } from "date-fns";
import type { FilterLocation, FilterPrediction, UrgencyLevel } from "@/types";
import {
  FILTER_BASE_INTERVALS,
  PET_ADJUSTMENT_DAYS,
  ALLERGY_ADJUSTMENT_DAYS,
} from "@/constants";

export function getAdjustedInterval(filter: FilterLocation): number {
  let interval = FILTER_BASE_INTERVALS[filter.filterType];
  if (filter.hasPets) {
    interval += PET_ADJUSTMENT_DAYS;
  }
  if (filter.allergyHousehold) {
    interval += ALLERGY_ADJUSTMENT_DAYS;
  }
  return Math.max(interval, 7);
}

export function getUrgencyLevel(percentUsed: number): UrgencyLevel {
  if (percentUsed < 50) return "green";
  if (percentUsed <= 80) return "yellow";
  return "red";
}

export function predictFilter(filter: FilterLocation): FilterPrediction {
  const baseInterval = FILTER_BASE_INTERVALS[filter.filterType];
  const adjustedInterval = getAdjustedInterval(filter);
  const lastReplaced = parseISO(filter.lastReplacedDate);
  const nextReplacement = addDays(lastReplaced, adjustedInterval);
  const today = new Date();
  const daysRemaining = differenceInDays(nextReplacement, today);
  const daysSinceReplaced = differenceInDays(today, lastReplaced);
  const percentUsed = Math.min(
    Math.max(Math.round((daysSinceReplaced / adjustedInterval) * 100), 0),
    100
  );

  return {
    daysRemaining: Math.max(daysRemaining, 0),
    percentUsed,
    urgencyLevel: getUrgencyLevel(percentUsed),
    nextReplacementDate: nextReplacement.toISOString(),
    baseIntervalDays: baseInterval,
    adjustedIntervalDays: adjustedInterval,
  };
}

export function buildAmazonFilterUrl(dimensions: string): string {
  const query = encodeURIComponent(`${dimensions} air filter`);
  return `https://www.amazon.com/s?k=${query}`;
}
