import React from "react";
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { COLORS } from "@/constants";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "outline";
  disabled?: boolean;
  loading?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  size = "md",
}: ButtonProps) {
  const bgColors: Record<string, string> = {
    primary: COLORS.teal[600],
    secondary: COLORS.navy[600],
    danger: COLORS.red,
    outline: "transparent",
  };

  const heights: Record<string, number> = {
    sm: 40,
    md: 48,
    lg: 56,
  };

  const fontSizes: Record<string, number> = {
    sm: 14,
    md: 16,
    lg: 18,
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={{
        backgroundColor: disabled ? COLORS.gray[600] : bgColors[variant],
        borderRadius: 12,
        minHeight: heights[size],
        paddingHorizontal: 20,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: variant === "outline" ? 1 : 0,
        borderColor: COLORS.teal[600],
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.white} />
      ) : (
        <Text
          style={{
            color:
              variant === "outline" ? COLORS.teal[500] : COLORS.white,
            fontSize: fontSizes[size],
            fontWeight: "600",
          }}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
