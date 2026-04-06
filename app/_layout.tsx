import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { HomeProvider, useHomeContext } from "@/context/HomeContext";
import {
  requestNotificationPermissions,
  rescheduleAllNotifications,
} from "@/utils/notificationScheduler";
import "../global.css";

function NotificationSetup() {
  const { state, dispatch, refreshNotifications } = useHomeContext();

  useEffect(() => {
    async function setup() {
      const granted = await requestNotificationPermissions();
      dispatch({
        type: "UPDATE_SETTINGS",
        payload: { notificationsPermissionGranted: granted },
      });
    }
    setup();
  }, [dispatch]);

  useEffect(() => {
    if (!state.isLoading) {
      rescheduleAllNotifications(state);
    }
  }, [state.isLoading]);

  return null;
}

export default function RootLayout() {
  return (
    <HomeProvider>
      <NotificationSetup />
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0f172a" },
        }}
      />
    </HomeProvider>
  );
}
