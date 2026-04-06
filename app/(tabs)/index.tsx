import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useHomeContext } from "@/context/HomeContext";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { CardSkeleton } from "@/components/SkeletonLoader";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { calculateHomeHealth } from "@/utils/healthScore";
import { predictFilter } from "@/utils/filterPredictor";
import { predictHVACTask } from "@/utils/hvacScheduler";
import { predictDryerVent } from "@/utils/dryerVentPredictor";
import { COLORS } from "@/constants";
import type { UrgencyLevel } from "@/types";

interface UrgentTask {
  id: string;
  name: string;
  homeName: string;
  urgencyLevel: UrgencyLevel;
  daysRemaining: number;
  type: "filter" | "hvac" | "dryer";
}

export default function DashboardScreen() {
  const { state, refreshNotifications } = useHomeContext();
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshNotifications();
    setRefreshing(false);
  }, [refreshNotifications]);

  if (state.isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
        <View style={{ padding: 20 }}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (state.homes.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
        <View style={{ padding: 20, paddingTop: 16 }}>
          <Text
            style={{ color: COLORS.white, fontSize: 28, fontWeight: "800" }}
          >
            HomeKeep
          </Text>
        </View>
        <EmptyState
          title="Welcome to HomeKeep"
          description="Start by adding your first home. We'll help you track air filters, HVAC maintenance, dryer vents, and more."
          actionLabel="Add Your First Home"
          onAction={() => router.push("/settings")}
        />
      </SafeAreaView>
    );
  }

  // Calculate global stats
  let totalOverdue = 0;
  let totalDueSoon = 0;
  let totalOk = 0;

  const homeHealthMap = state.homes.map((home) => {
    const health = calculateHomeHealth(
      home,
      state.filterLocations,
      state.hvacTasks,
      state.dryerVentConfigs
    );
    totalOverdue += health.overdueCount;
    totalDueSoon += health.dueSoonCount;
    totalOk += health.okCount;
    return { home, health };
  });

  // Gather urgent tasks across all homes
  const urgentTasks: UrgentTask[] = [];

  for (const filter of state.filterLocations) {
    const pred = predictFilter(filter);
    const home = state.homes.find((h) => h.id === filter.homeId);
    if (home && pred.urgencyLevel !== "green") {
      urgentTasks.push({
        id: filter.id,
        name: `Replace filter: ${filter.label}`,
        homeName: home.name,
        urgencyLevel: pred.urgencyLevel,
        daysRemaining: pred.daysRemaining,
        type: "filter",
      });
    }
  }

  for (const task of state.hvacTasks) {
    const pred = predictHVACTask(task);
    const home = state.homes.find((h) => h.id === task.homeId);
    if (home && pred.urgencyLevel !== "green") {
      urgentTasks.push({
        id: task.id,
        name: task.name,
        homeName: home.name,
        urgencyLevel: pred.urgencyLevel,
        daysRemaining: pred.daysRemaining,
        type: "hvac",
      });
    }
  }

  for (const config of state.dryerVentConfigs) {
    const pred = predictDryerVent(config);
    const home = state.homes.find((h) => h.id === config.homeId);
    if (home && pred.urgencyLevel !== "green") {
      urgentTasks.push({
        id: config.id,
        name: "Clean dryer vent",
        homeName: home.name,
        urgencyLevel: pred.urgencyLevel,
        daysRemaining: pred.daysRemaining,
        type: "dryer",
      });
    }
  }

  urgentTasks.sort((a, b) => a.daysRemaining - b.daysRemaining);
  const topUrgent = urgentTasks.slice(0, 3);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.teal[500]}
          />
        }
      >
        <Text
          style={{
            color: COLORS.white,
            fontSize: 28,
            fontWeight: "800",
            marginBottom: 20,
          }}
        >
          HomeKeep
        </Text>

        {/* Global Summary */}
        <Card title="All Homes Summary">
          <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
            <View style={{ alignItems: "center" }}>
              <Text
                style={{
                  color: COLORS.red,
                  fontSize: 28,
                  fontWeight: "800",
                }}
              >
                {totalOverdue}
              </Text>
              <Text style={{ color: COLORS.gray[400], fontSize: 12 }}>
                Overdue
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text
                style={{
                  color: COLORS.yellow,
                  fontSize: 28,
                  fontWeight: "800",
                }}
              >
                {totalDueSoon}
              </Text>
              <Text style={{ color: COLORS.gray[400], fontSize: 12 }}>
                Due Soon
              </Text>
            </View>
            <View style={{ alignItems: "center" }}>
              <Text
                style={{
                  color: COLORS.green,
                  fontSize: 28,
                  fontWeight: "800",
                }}
              >
                {totalOk}
              </Text>
              <Text style={{ color: COLORS.gray[400], fontSize: 12 }}>
                On Track
              </Text>
            </View>
          </View>
        </Card>

        {/* Urgent tasks */}
        {topUrgent.length > 0 && (
          <Card title="Most Urgent">
            {topUrgent.map((task) => (
              <TouchableOpacity
                key={task.id}
                onPress={() => {
                  if (task.type === "filter") router.push("/filters");
                  else if (task.type === "hvac") router.push("/hvac");
                  else router.push("/dryer-vent");
                }}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.navy[700],
                  minHeight: 48,
                }}
              >
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text
                    style={{
                      color: COLORS.white,
                      fontSize: 15,
                      fontWeight: "500",
                    }}
                  >
                    {task.name}
                  </Text>
                  <Text
                    style={{
                      color: COLORS.gray[400],
                      fontSize: 13,
                      marginTop: 2,
                    }}
                  >
                    {task.homeName}
                  </Text>
                </View>
                <UrgencyBadge
                  level={task.urgencyLevel}
                  label={
                    task.daysRemaining === 0
                      ? "Overdue"
                      : `${task.daysRemaining}d left`
                  }
                />
              </TouchableOpacity>
            ))}
          </Card>
        )}

        {/* Per-home cards */}
        {homeHealthMap.map(({ home, health }) => (
          <Card key={home.id}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: COLORS.white,
                    fontSize: 18,
                    fontWeight: "700",
                  }}
                >
                  {home.name}
                </Text>
                <Text
                  style={{
                    color: COLORS.gray[400],
                    fontSize: 13,
                    marginTop: 2,
                  }}
                >
                  {home.address}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor:
                    health.score >= 80
                      ? "#166534"
                      : health.score >= 50
                        ? "#854d0e"
                        : "#991b1b",
                  borderRadius: 20,
                  width: 56,
                  height: 56,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: COLORS.white,
                    fontSize: 18,
                    fontWeight: "800",
                  }}
                >
                  {health.score}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {health.overdueCount > 0 && (
                <UrgencyBadge
                  level="red"
                  label={`${health.overdueCount} overdue`}
                />
              )}
              {health.dueSoonCount > 0 && (
                <UrgencyBadge
                  level="yellow"
                  label={`${health.dueSoonCount} due soon`}
                />
              )}
              {health.okCount > 0 && (
                <UrgencyBadge
                  level="green"
                  label={`${health.okCount} on track`}
                />
              )}
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
