import React from "react";
import { Tabs } from "expo-router";
import { Text, View } from "react-native";
import { COLORS } from "@/constants";

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Dashboard: "🏠",
    "Air Filters": "🌬️",
    HVAC: "❄️",
    "Dryer Vent": "🔥",
    Settings: "⚙️",
  };

  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingTop: 4 }}>
      <Text style={{ fontSize: 22 }}>{icons[name] ?? "📋"}</Text>
      <Text
        style={{
          color: focused ? COLORS.teal[500] : COLORS.gray[500],
          fontSize: 10,
          fontWeight: focused ? "600" : "400",
          marginTop: 2,
        }}
      >
        {name}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.navy[900],
          borderTopColor: COLORS.navy[700],
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: COLORS.teal[500],
        tabBarInactiveTintColor: COLORS.gray[500],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Dashboard" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="filters"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Air Filters" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="hvac"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="HVAC" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="dryer-vent"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Dryer Vent" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Settings" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
