import React from "react";
import { View, Text } from "react-native";
import { COLORS } from "@/constants";
import type { UrgencyLevel } from "@/types";

interface UrgencyBadgeProps {
  level: UrgencyLevel;
  label?: string;
}

const BADGE_CONFIG: Record<UrgencyLevel, { bg: string; text: string; defaultLabel: string }> = {
  green: { bg: "#166534", text: COLORS.green, defaultLabel: "On Track" },
  yellow: { bg: "#854d0e", text: COLORS.yellow, defaultLabel: "Due Soon" },
  red: { bg: "#991b1b", text: COLORS.red, defaultLabel: "Overdue" },
};

export function UrgencyBadge({ level, label }: UrgencyBadgeProps) {
  const config = BADGE_CONFIG[level];
  return (
    <View
      style={{
        backgroundColor: config.bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: "flex-start",
      }}
    >
      <Text style={{ color: config.text, fontSize: 12, fontWeight: "600" }}>
        {label ?? config.defaultLabel}
      </Text>
    </View>
  );
}
