import React, { useState } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { format, parseISO } from "date-fns";
import { COLORS } from "@/constants";
import { WebDatePicker } from "./WebDatePicker";

interface DatePickerFieldProps {
  label: string;
  value: string | null;
  onChange: (isoDate: string) => void;
}

export function DatePickerField({
  label,
  value,
  onChange,
}: DatePickerFieldProps) {
  const [show, setShow] = useState(false);
  const dateValue = value ? parseISO(value) : new Date();

  const handleNativeChange = (
    _event: DateTimePickerEvent,
    selectedDate?: Date
  ) => {
    if (Platform.OS === "android") {
      setShow(false);
    }
    if (selectedDate) {
      onChange(selectedDate.toISOString());
    }
  };

  // On web, use a native HTML date input for best UX
  if (Platform.OS === "web") {
    return <WebDatePicker label={label} value={value} onChange={onChange} />;
  }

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
      <TouchableOpacity
        onPress={() => setShow(true)}
        style={{
          backgroundColor: COLORS.navy[700],
          borderRadius: 12,
          padding: 14,
          minHeight: 48,
          justifyContent: "center",
        }}
      >
        <Text style={{ color: COLORS.white, fontSize: 16 }}>
          {value ? format(parseISO(value), "MMM d, yyyy") : "Select date..."}
        </Text>
      </TouchableOpacity>
      {show && (
        <DateTimePicker
          value={dateValue}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleNativeChange}
          maximumDate={new Date()}
          themeVariant="dark"
        />
      )}
    </View>
  );
}
