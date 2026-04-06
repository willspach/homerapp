import React, { useEffect, useRef } from "react";
import { View, Animated } from "react-native";
import { COLORS } from "@/constants";

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export function SkeletonLoader({
  width = "100%",
  height = 20,
  borderRadius = 8,
  style,
}: SkeletonLoaderProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: COLORS.navy[700],
          opacity,
        },
        style,
      ]}
    />
  );
}

export function CardSkeleton() {
  return (
    <View
      style={{
        backgroundColor: COLORS.navy[800],
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
      }}
    >
      <SkeletonLoader height={24} width="60%" />
      <View style={{ height: 12 }} />
      <SkeletonLoader height={16} width="40%" />
      <View style={{ height: 16 }} />
      <SkeletonLoader height={80} />
    </View>
  );
}
