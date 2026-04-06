import React from "react";
import { View, Text, Switch } from "react-native";
import { COLORS } from "@/constants";

interface ToggleFieldProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  description?: string;
}

export function ToggleField({
  label,
  value,
  onValueChange,
  description,
}: ToggleFieldProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        minHeight: 48,
      }}
    >
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={{ color: COLORS.white, fontSize: 16 }}>{label}</Text>
        {description && (
          <Text style={{ color: COLORS.gray[400], fontSize: 13, marginTop: 2 }}>
            {description}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.navy[600], true: COLORS.teal[700] }}
        thumbColor={value ? COLORS.teal[500] : COLORS.gray[400]}
      />
    </View>
  );
}
