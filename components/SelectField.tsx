import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
} from "react-native";
import { COLORS } from "@/constants";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectOption[];
  onSelect: (value: string) => void;
}

export function SelectField({
  label,
  value,
  options,
  onSelect,
}: SelectFieldProps) {
  const [visible, setVisible] = useState(false);
  const selectedOption = options.find((o) => o.value === value);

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
        onPress={() => setVisible(true)}
        style={{
          backgroundColor: COLORS.navy[700],
          borderRadius: 12,
          padding: 14,
          minHeight: 48,
          justifyContent: "center",
        }}
      >
        <Text style={{ color: COLORS.white, fontSize: 16 }}>
          {selectedOption?.label ?? "Select..."}
        </Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide">
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
          onPress={() => setVisible(false)}
        >
          <View
            style={{
              backgroundColor: COLORS.navy[800],
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 20,
              maxHeight: "60%",
            }}
          >
            <Text
              style={{
                color: COLORS.white,
                fontSize: 18,
                fontWeight: "700",
                marginBottom: 16,
              }}
            >
              {label}
            </Text>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onSelect(item.value);
                    setVisible(false);
                  }}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    backgroundColor:
                      item.value === value
                        ? COLORS.teal[700]
                        : COLORS.navy[700],
                    marginBottom: 8,
                    minHeight: 48,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: COLORS.white, fontSize: 16 }}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
