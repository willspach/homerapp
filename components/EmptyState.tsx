import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { COLORS } from "@/constants";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
      }}
    >
      <Text
        style={{
          color: COLORS.white,
          fontSize: 22,
          fontWeight: "700",
          textAlign: "center",
          marginBottom: 12,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          color: COLORS.gray[400],
          fontSize: 16,
          textAlign: "center",
          lineHeight: 24,
          marginBottom: 24,
        }}
      >
        {description}
      </Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          style={{
            backgroundColor: COLORS.teal[600],
            paddingHorizontal: 28,
            paddingVertical: 14,
            borderRadius: 12,
            minHeight: 48,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: COLORS.white, fontSize: 16, fontWeight: "600" }}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
