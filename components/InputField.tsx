import React from "react";
import { View, Text, TextInput, type KeyboardTypeOptions } from "react-native";
import { COLORS } from "@/constants";

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  maxLength?: number;
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  multiline = false,
  maxLength,
}: InputFieldProps) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          color: COLORS.gray[300],
          fontSize: 14,
          fontWeight: "500",
          marginBottom: 6,
        }}
      >
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.gray[500]}
        keyboardType={keyboardType}
        multiline={multiline}
        maxLength={maxLength}
        style={{
          backgroundColor: COLORS.navy[700],
          borderRadius: 12,
          padding: 14,
          color: COLORS.white,
          fontSize: 16,
          minHeight: multiline ? 80 : 48,
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
}
