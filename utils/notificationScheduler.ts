import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { differenceInSeconds, parseISO, subDays } from "date-fns";
import type { AppState } from "@/types";
import { predictFilter, buildAmazonFilterUrl } from "./filterPredictor";
import { predictHVACTask } from "./hvacScheduler";
import { predictDryerVent } from "./dryerVentPredictor";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  // Notifications not supported on web in Expo Go / browser context
  if (Platform.OS === "web") {
    return false;
  }

  if (!Device.isDevice) {
    return false;
  }

  try {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "HomeKeep Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    return finalStatus === "granted";
  } catch {
    return false;
  }
}

async function scheduleNotification(
  title: string,
  body: string,
  triggerDate: Date,
  data: Record<string, string>
): Promise<string | null> {
  const now = new Date();
  const secondsUntil = differenceInSeconds(triggerDate, now);
  if (secondsUntil <= 0) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: secondsUntil,
    },
  });
}

export async function rescheduleAllNotifications(
  state: AppState
): Promise<void> {
  if (Platform.OS === "web") return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    return;
  }

  const { settings, homes, filterLocations, hvacTasks, dryerVentConfigs } =
    state;
  const prefs = settings.notificationPreferences;

  if (!settings.notificationsPermissionGranted) return;

  const now = new Date();

  if (prefs.airFilters) {
    for (const filter of filterLocations) {
      const home = homes.find((h) => h.id === filter.homeId);
      if (!home) continue;

      const prediction = predictFilter(filter);
      const nextDate = parseISO(prediction.nextReplacementDate);

      const sevenDaysBefore = subDays(nextDate, 7);
      if (sevenDaysBefore > now) {
        await scheduleNotification(
          "Air Filter Reminder",
          `${filter.label} at ${home.name} is due for replacement in 7 days`,
          sevenDaysBefore,
          {
            type: "air_filter",
            filterId: filter.id,
            homeId: filter.homeId,
            amazonUrl: filter.autoOrderReminder
              ? buildAmazonFilterUrl(filter.dimensions)
              : "",
          }
        );
      }

      const oneDayBefore = subDays(nextDate, 1);
      if (oneDayBefore > now) {
        await scheduleNotification(
          "Air Filter Due Tomorrow",
          `${filter.label} at ${home.name} needs replacement tomorrow`,
          oneDayBefore,
          { type: "air_filter", filterId: filter.id, homeId: filter.homeId }
        );
      }
    }
  }

  if (prefs.hvac) {
    for (const task of hvacTasks) {
      const home = homes.find((h) => h.id === task.homeId);
      if (!home) continue;

      const prediction = predictHVACTask(task);
      const nextDate = parseISO(prediction.nextDueDate);

      const sevenDaysBefore = subDays(nextDate, 7);
      if (sevenDaysBefore > now) {
        await scheduleNotification(
          "HVAC Maintenance Reminder",
          `${task.name} at ${home.name} is due in 7 days`,
          sevenDaysBefore,
          { type: "hvac", taskId: task.id, homeId: task.homeId }
        );
      }

      const oneDayBefore = subDays(nextDate, 1);
      if (oneDayBefore > now) {
        await scheduleNotification(
          "HVAC Task Due Tomorrow",
          `${task.name} at ${home.name} needs attention tomorrow`,
          oneDayBefore,
          { type: "hvac", taskId: task.id, homeId: task.homeId }
        );
      }
    }
  }

  if (prefs.dryerVent) {
    for (const config of dryerVentConfigs) {
      const home = homes.find((h) => h.id === config.homeId);
      if (!home) continue;

      const prediction = predictDryerVent(config);
      const nextDate = parseISO(prediction.nextCleaningDate);

      const sevenDaysBefore = subDays(nextDate, 7);
      if (sevenDaysBefore > now) {
        await scheduleNotification(
          "Dryer Vent Cleaning Reminder",
          `Dryer vent at ${home.name} is due for cleaning in 7 days`,
          sevenDaysBefore,
          { type: "dryer_vent", configId: config.id, homeId: config.homeId }
        );
      }
    }
  }
}
