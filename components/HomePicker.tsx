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
import { useHomeContext } from "@/context/HomeContext";

interface HomePickerProps {
  selectedHomeId: string | null;
  onSelect: (homeId: string) => void;
}

export function HomePicker({ selectedHomeId, onSelect }: HomePickerProps) {
  const { state } = useHomeContext();
  const [visible, setVisible] = useState(false);
  const selectedHome = state.homes.find((h) => h.id === selectedHomeId);

  return (
    <View>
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
        <Text style={{ color: selectedHome ? COLORS.white : COLORS.gray[400], fontSize: 16 }}>
          {selectedHome?.name ?? "Select a home..."}
        </Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide">
        <Pressable
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}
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
              Select Home
            </Text>
            <FlatList
              data={state.homes}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onSelect(item.id);
                    setVisible(false);
                  }}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    backgroundColor:
                      item.id === selectedHomeId
                        ? COLORS.teal[700]
                        : COLORS.navy[700],
                    marginBottom: 8,
                    minHeight: 48,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: COLORS.white, fontSize: 16, fontWeight: "500" }}>
                    {item.name}
                  </Text>
                  <Text style={{ color: COLORS.gray[400], fontSize: 13, marginTop: 2 }}>
                    {item.address}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={{ color: COLORS.gray[400], textAlign: "center", padding: 20 }}>
                  No homes added yet. Add a home in Settings first.
                </Text>
              }
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
