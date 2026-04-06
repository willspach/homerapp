import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { COLORS } from "@/constants";
import type { UrgencyLevel } from "@/types";

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  urgencyLevel: UrgencyLevel;
  label?: string;
}

const URGENCY_COLORS: Record<UrgencyLevel, string> = {
  green: COLORS.green,
  yellow: COLORS.yellow,
  red: COLORS.red,
};

export function ProgressRing({
  percent,
  size = 120,
  strokeWidth = 10,
  urgencyLevel,
  label,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const remaining = 100 - Math.min(percent, 100);
  const strokeDashoffset = (remaining / 100) * circumference;
  const color = URGENCY_COLORS[urgencyLevel];

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.navy[700]}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: COLORS.white,
            fontSize: size * 0.2,
            fontWeight: "700",
          }}
        >
          {Math.round(remaining)}%
        </Text>
        {label && (
          <Text
            style={{
              color: COLORS.gray[400],
              fontSize: size * 0.1,
              marginTop: 2,
            }}
          >
            {label}
          </Text>
        )}
      </View>
    </View>
  );
}
