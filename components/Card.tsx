import React, { type ReactNode } from "react";
import { View, Text } from "react-native";
import { COLORS } from "@/constants";

interface CardProps {
  children: ReactNode;
  title?: string;
  style?: object;
}

export function Card({ children, title, style }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: COLORS.navy[800],
          borderRadius: 16,
          padding: 20,
          marginBottom: 16,
        },
        style,
      ]}
    >
      {title && (
        <Text
          style={{
            color: COLORS.white,
            fontSize: 18,
            fontWeight: "700",
            marginBottom: 12,
          }}
        >
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}
