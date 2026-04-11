import React from "react";
import { format, parseISO } from "date-fns";
import { COLORS } from "@/constants";

interface WebDatePickerProps {
  label: string;
  value: string | null;
  onChange: (isoDate: string) => void;
}

/**
 * Web-only date picker using the native HTML <input type="date"> element.
 * Only rendered when Platform.OS === "web".
 */
export function WebDatePicker({ label, value, onChange }: WebDatePickerProps) {
  const webValue = value ? format(parseISO(value), "yyyy-MM-dd") : "";
  const today = format(new Date(), "yyyy-MM-dd");

  // Using React.createElement with "div"/"input" so this file type-checks
  // against react-native-web's global JSX namespace without conflicts.
  return React.createElement(
    "div",
    { style: { marginBottom: 16 } },
    React.createElement(
      "label",
      {
        style: {
          color: COLORS.gray[300],
          fontSize: 14,
          fontWeight: "500",
          marginBottom: 6,
          display: "block",
        },
      },
      label
    ),
    React.createElement("input", {
      type: "date",
      value: webValue,
      max: today,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (val) {
          const [year, month, day] = val.split("-").map(Number);
          const localDate = new Date(year, month - 1, day);
          onChange(localDate.toISOString());
        }
      },
      style: {
        backgroundColor: COLORS.navy[700],
        borderRadius: 12,
        padding: 14,
        color: COLORS.white,
        fontSize: 16,
        minHeight: 48,
        border: "none",
        outline: "none",
        width: "100%",
        boxSizing: "border-box",
        colorScheme: "dark",
      },
    })
  );
}
