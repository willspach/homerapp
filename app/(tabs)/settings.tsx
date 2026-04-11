import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { isWeb } from "@/utils/platform";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";
import { useHomeContext } from "@/context/HomeContext";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField } from "@/components/InputField";
import { SelectField } from "@/components/SelectField";
import { ToggleField } from "@/components/ToggleField";
import { COLORS, HOME_TYPE_LABELS, STORAGE_KEY } from "@/constants";
import type { Home, HomeType, Units } from "@/types";

const HOME_TYPE_OPTIONS = Object.entries(HOME_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

const UNIT_OPTIONS = [
  { value: "inches", label: "Inches" },
  { value: "cm", label: "Centimeters" },
];

export default function SettingsScreen() {
  const { state, dispatch } = useHomeContext();
  const [showHomeForm, setShowHomeForm] = useState(false);
  const [editingHome, setEditingHome] = useState<Home | null>(null);

  // Home form state
  const [homeName, setHomeName] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [homeSqFt, setHomeSqFt] = useState("");
  const [homeType, setHomeType] = useState<HomeType>("single_family");

  const resetHomeForm = () => {
    setHomeName("");
    setHomeAddress("");
    setHomeSqFt("");
    setHomeType("single_family");
    setEditingHome(null);
    setShowHomeForm(false);
  };

  const startEditHome = (home: Home) => {
    setHomeName(home.name);
    setHomeAddress(home.address);
    setHomeSqFt(home.squareFootage.toString());
    setHomeType(home.homeType);
    setEditingHome(home);
    setShowHomeForm(true);
  };

  const handleSaveHome = () => {
    if (!homeName.trim()) {
      Alert.alert("Missing info", "Please enter a home name.");
      return;
    }

    if (editingHome) {
      dispatch({
        type: "UPDATE_HOME",
        payload: {
          ...editingHome,
          name: homeName.trim(),
          address: homeAddress.trim(),
          squareFootage: parseInt(homeSqFt, 10) || 0,
          homeType,
        },
      });
    } else {
      const newHome: Home = {
        id: uuidv4(),
        name: homeName.trim(),
        address: homeAddress.trim(),
        squareFootage: parseInt(homeSqFt, 10) || 0,
        homeType,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: "ADD_HOME", payload: newHome });
    }
    resetHomeForm();
  };

  const handleDeleteHome = (home: Home) => {
    Alert.alert(
      "Delete Home",
      `Delete "${home.name}" and all its maintenance data? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => dispatch({ type: "DELETE_HOME", payload: home.id }),
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const { isLoading: _, ...data } = state;
      const json = JSON.stringify(data, null, 2);

      if (isWeb) {
        // Browser download via Blob + anchor
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "homekeep-export.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      }

      const file = new File(Paths.cache, "homekeep-export.json");
      file.create();
      file.write(json);
      await Sharing.shareAsync(file.uri, {
        mimeType: "application/json",
        dialogTitle: "Export HomeKeep Data",
      });
    } catch {
      Alert.alert("Export Failed", "Could not export data. Please try again.");
    }
  };

  const handleResetAll = () => {
    Alert.alert(
      "Reset All Data",
      "This will permanently delete all homes, tasks, and settings. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Everything",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem(STORAGE_KEY);
            dispatch({
              type: "SET_STATE",
              payload: {
                homes: [],
                filterLocations: [],
                hvacTasks: [],
                dryerVentConfigs: [],
                settings: {
                  units: "inches",
                  notificationPreferences: {
                    airFilters: true,
                    hvac: true,
                    dryerVent: true,
                  },
                  notificationsPermissionGranted:
                    state.settings.notificationsPermissionGranted,
                },
              },
            });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <Text
          style={{
            color: COLORS.white,
            fontSize: 28,
            fontWeight: "800",
            marginBottom: 20,
          }}
        >
          Settings
        </Text>

        {/* Manage Homes */}
        <Card title="Manage Homes">
          {state.homes.map((home) => (
            <View
              key={home.id}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.navy[700],
                minHeight: 48,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: COLORS.white,
                    fontSize: 16,
                    fontWeight: "500",
                  }}
                >
                  {home.name}
                </Text>
                <Text
                  style={{
                    color: COLORS.gray[400],
                    fontSize: 13,
                    marginTop: 2,
                  }}
                >
                  {home.address}
                  {home.squareFootage
                    ? ` • ${home.squareFootage.toLocaleString()} sq ft`
                    : ""}
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={() => startEditHome(home)}
                  style={{ minHeight: 48, justifyContent: "center", paddingHorizontal: 4 }}
                >
                  <Text style={{ color: COLORS.teal[500], fontSize: 14 }}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteHome(home)}
                  style={{ minHeight: 48, justifyContent: "center", paddingHorizontal: 4 }}
                >
                  <Text style={{ color: COLORS.red, fontSize: 14 }}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {state.homes.length === 0 && (
            <Text
              style={{
                color: COLORS.gray[400],
                fontSize: 14,
                textAlign: "center",
                paddingVertical: 16,
              }}
            >
              No homes added yet.
            </Text>
          )}

          <View style={{ marginTop: 12 }}>
            {showHomeForm ? (
              <View>
                <InputField
                  label="Home Name"
                  value={homeName}
                  onChangeText={setHomeName}
                  placeholder="e.g., Main House"
                />
                <InputField
                  label="Address"
                  value={homeAddress}
                  onChangeText={setHomeAddress}
                  placeholder="123 Main St, City, State"
                />
                <InputField
                  label="Square Footage"
                  value={homeSqFt}
                  onChangeText={setHomeSqFt}
                  placeholder="2000"
                  keyboardType="numeric"
                />
                <SelectField
                  label="Home Type"
                  value={homeType}
                  options={HOME_TYPE_OPTIONS}
                  onSelect={(v) => setHomeType(v as HomeType)}
                />
                <View style={{ flexDirection: "row", gap: 12, marginTop: 4 }}>
                  <View style={{ flex: 1 }}>
                    <Button
                      title="Cancel"
                      onPress={resetHomeForm}
                      variant="secondary"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button
                      title={editingHome ? "Update Home" : "Add Home"}
                      onPress={handleSaveHome}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <Button
                title="+ Add Home"
                onPress={() => setShowHomeForm(true)}
                variant="outline"
              />
            )}
          </View>
        </Card>

        {/* Notification Preferences */}
        <Card title="Notification Preferences">
          <ToggleField
            label="Air Filter Reminders"
            value={state.settings.notificationPreferences.airFilters}
            onValueChange={(v) =>
              dispatch({
                type: "UPDATE_SETTINGS",
                payload: {
                  notificationPreferences: {
                    ...state.settings.notificationPreferences,
                    airFilters: v,
                  },
                },
              })
            }
          />
          <ToggleField
            label="HVAC Maintenance Reminders"
            value={state.settings.notificationPreferences.hvac}
            onValueChange={(v) =>
              dispatch({
                type: "UPDATE_SETTINGS",
                payload: {
                  notificationPreferences: {
                    ...state.settings.notificationPreferences,
                    hvac: v,
                  },
                },
              })
            }
          />
          <ToggleField
            label="Dryer Vent Reminders"
            value={state.settings.notificationPreferences.dryerVent}
            onValueChange={(v) =>
              dispatch({
                type: "UPDATE_SETTINGS",
                payload: {
                  notificationPreferences: {
                    ...state.settings.notificationPreferences,
                    dryerVent: v,
                  },
                },
              })
            }
          />
        </Card>

        {/* Units */}
        <Card title="Units">
          <SelectField
            label="Filter Dimensions"
            value={state.settings.units}
            options={UNIT_OPTIONS}
            onSelect={(v) =>
              dispatch({
                type: "UPDATE_SETTINGS",
                payload: { units: v as Units },
              })
            }
          />
        </Card>

        {/* Data Management */}
        <Card title="Data Management">
          <View style={{ gap: 12 }}>
            <Button
              title="Export Data as JSON"
              onPress={handleExportData}
              variant="secondary"
            />
            <Button
              title="Reset All Data"
              onPress={handleResetAll}
              variant="danger"
            />
          </View>
        </Card>

        {/* App info */}
        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <Text style={{ color: COLORS.gray[500], fontSize: 13 }}>
            HomeKeep v1.0.0
          </Text>
          <Text style={{ color: COLORS.gray[600], fontSize: 12, marginTop: 4 }}>
            Keep your home running smoothly
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
