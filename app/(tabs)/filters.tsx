import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Linking from "expo-linking";
import * as Haptics from "expo-haptics";
import { format, parseISO } from "date-fns";
import { v4 as uuidv4 } from "uuid";
import { useHomeContext } from "@/context/HomeContext";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { CardSkeleton } from "@/components/SkeletonLoader";
import { ProgressRing } from "@/components/ProgressRing";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Button } from "@/components/Button";
import { HomePicker } from "@/components/HomePicker";
import { InputField } from "@/components/InputField";
import { SelectField } from "@/components/SelectField";
import { DatePickerField } from "@/components/DatePickerField";
import { ToggleField } from "@/components/ToggleField";
import { predictFilter, buildAmazonFilterUrl } from "@/utils/filterPredictor";
import { COLORS, FILTER_TYPE_LABELS } from "@/constants";
import type { FilterLocation, FilterType } from "@/types";

const FILTER_OPTIONS = Object.entries(FILTER_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

export default function FiltersScreen() {
  const { state, dispatch } = useHomeContext();
  const [selectedHomeId, setSelectedHomeId] = useState<string | null>(
    state.homes[0]?.id ?? null
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFilter, setEditingFilter] = useState<FilterLocation | null>(null);

  // Form state
  const [label, setLabel] = useState("");
  const [dimLength, setDimLength] = useState("");
  const [dimWidth, setDimWidth] = useState("");
  const [dimDepth, setDimDepth] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("pleated");
  const [hasPets, setHasPets] = useState(false);
  const [allergyHousehold, setAllergyHousehold] = useState(false);
  const [lastReplacedDate, setLastReplacedDate] = useState<string>(
    new Date().toISOString()
  );
  const [autoOrderReminder, setAutoOrderReminder] = useState(false);

  const resetForm = () => {
    setLabel("");
    setDimLength("");
    setDimWidth("");
    setDimDepth("");
    setFilterType("pleated");
    setHasPets(false);
    setAllergyHousehold(false);
    setLastReplacedDate(new Date().toISOString());
    setAutoOrderReminder(false);
    setEditingFilter(null);
    setShowAddForm(false);
  };

  const startEdit = (filter: FilterLocation) => {
    const parts = filter.dimensions.split("x");
    setLabel(filter.label);
    setDimLength(parts[0] ?? "");
    setDimWidth(parts[1] ?? "");
    setDimDepth(parts[2] ?? "");
    setFilterType(filter.filterType);
    setHasPets(filter.hasPets);
    setAllergyHousehold(filter.allergyHousehold);
    setLastReplacedDate(filter.lastReplacedDate);
    setAutoOrderReminder(filter.autoOrderReminder);
    setEditingFilter(filter);
    setShowAddForm(true);
  };

  const handleSave = () => {
    if (!selectedHomeId || !label.trim()) {
      Alert.alert("Missing info", "Please fill in the location label.");
      return;
    }
    const dimensions = `${dimLength || "20"}x${dimWidth || "25"}x${dimDepth || "1"}`;

    if (editingFilter) {
      dispatch({
        type: "UPDATE_FILTER_LOCATION",
        payload: {
          ...editingFilter,
          label: label.trim(),
          dimensions,
          filterType,
          hasPets,
          allergyHousehold,
          lastReplacedDate,
          autoOrderReminder,
        },
      });
    } else {
      const newFilter: FilterLocation = {
        id: uuidv4(),
        homeId: selectedHomeId,
        label: label.trim(),
        dimensions,
        filterType,
        hasPets,
        allergyHousehold,
        lastReplacedDate,
        autoOrderReminder,
      };
      dispatch({ type: "ADD_FILTER_LOCATION", payload: newFilter });
    }
    resetForm();
  };

  const handleMarkReplaced = async (filter: FilterLocation) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    dispatch({
      type: "UPDATE_FILTER_LOCATION",
      payload: { ...filter, lastReplacedDate: new Date().toISOString() },
    });
  };

  const handleDelete = (filterId: string) => {
    Alert.alert("Delete Filter", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          dispatch({ type: "DELETE_FILTER_LOCATION", payload: filterId }),
      },
    ]);
  };

  if (state.isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
        <View style={{ padding: 20 }}>
          <CardSkeleton />
          <CardSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (state.homes.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
        <View style={{ padding: 20, paddingTop: 16 }}>
          <Text style={{ color: COLORS.white, fontSize: 28, fontWeight: "800" }}>
            Air Filters
          </Text>
        </View>
        <EmptyState
          title="No Homes Yet"
          description="Add a home in Settings first, then come back to set up your air filter tracking."
        />
      </SafeAreaView>
    );
  }

  const homeFilters = state.filterLocations.filter(
    (f) => f.homeId === selectedHomeId
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <Text
          style={{
            color: COLORS.white,
            fontSize: 28,
            fontWeight: "800",
            marginBottom: 16,
          }}
        >
          Air Filters
        </Text>

        <View style={{ marginBottom: 16 }}>
          <HomePicker
            selectedHomeId={selectedHomeId}
            onSelect={setSelectedHomeId}
          />
        </View>

        {showAddForm ? (
          <Card title={editingFilter ? "Edit Filter" : "Add Filter Location"}>
            <InputField
              label="Location Label"
              value={label}
              onChangeText={setLabel}
              placeholder="e.g., Master Bedroom"
            />
            <Text
              style={{
                color: COLORS.gray[300],
                fontSize: 14,
                fontWeight: "500",
                marginBottom: 6,
              }}
            >
              Filter Dimensions ({state.settings.units})
            </Text>
            <View
              style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}
            >
              <View style={{ flex: 1 }}>
                <InputField
                  label="Length"
                  value={dimLength}
                  onChangeText={setDimLength}
                  placeholder="20"
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <InputField
                  label="Width"
                  value={dimWidth}
                  onChangeText={setDimWidth}
                  placeholder="25"
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <InputField
                  label="Depth"
                  value={dimDepth}
                  onChangeText={setDimDepth}
                  placeholder="1"
                  keyboardType="numeric"
                />
              </View>
            </View>
            <SelectField
              label="Filter Type"
              value={filterType}
              options={FILTER_OPTIONS}
              onSelect={(v) => setFilterType(v as FilterType)}
            />
            <ToggleField
              label="Pets in Home"
              value={hasPets}
              onValueChange={setHasPets}
              description="Reduces filter life by 15 days"
            />
            <ToggleField
              label="Allergy Household"
              value={allergyHousehold}
              onValueChange={setAllergyHousehold}
              description="Reduces filter life by 15 days"
            />
            <DatePickerField
              label="Last Replaced Date"
              value={lastReplacedDate}
              onChange={setLastReplacedDate}
            />
            <ToggleField
              label="Auto-Order Reminder"
              value={autoOrderReminder}
              onValueChange={setAutoOrderReminder}
              description="Get notified 7 days before with Amazon link"
            />
            <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Button title="Cancel" onPress={resetForm} variant="secondary" />
              </View>
              <View style={{ flex: 1 }}>
                <Button title="Save" onPress={handleSave} />
              </View>
            </View>
          </Card>
        ) : (
          <Button
            title="+ Add Filter Location"
            onPress={() => setShowAddForm(true)}
            variant="outline"
          />
        )}

        {!showAddForm && homeFilters.length === 0 && selectedHomeId && (
          <View style={{ marginTop: 32 }}>
            <EmptyState
              title="No Filters Tracked"
              description="Add your first air filter location to start tracking replacement schedules and get timely reminders."
              actionLabel="Add Filter"
              onAction={() => setShowAddForm(true)}
            />
          </View>
        )}

        {homeFilters.map((filter) => {
          const prediction = predictFilter(filter);
          const amazonUrl = buildAmazonFilterUrl(filter.dimensions);

          return (
            <Card key={filter.id} style={{ marginTop: 16 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <View style={{ flex: 1, marginRight: 16 }}>
                  <Text
                    style={{
                      color: COLORS.white,
                      fontSize: 17,
                      fontWeight: "700",
                    }}
                  >
                    {filter.label}
                  </Text>
                  <Text
                    style={{
                      color: COLORS.gray[400],
                      fontSize: 13,
                      marginTop: 4,
                    }}
                  >
                    {filter.dimensions}" {FILTER_TYPE_LABELS[filter.filterType]}
                  </Text>
                  <View style={{ marginTop: 8 }}>
                    <UrgencyBadge
                      level={prediction.urgencyLevel}
                      label={
                        prediction.daysRemaining === 0
                          ? "Replace now!"
                          : `${prediction.daysRemaining} days left`
                      }
                    />
                  </View>
                  <Text
                    style={{
                      color: COLORS.gray[400],
                      fontSize: 12,
                      marginTop: 8,
                    }}
                  >
                    Next:{" "}
                    {format(
                      parseISO(prediction.nextReplacementDate),
                      "MMM d, yyyy"
                    )}
                  </Text>
                </View>
                <ProgressRing
                  percent={prediction.percentUsed}
                  size={90}
                  strokeWidth={8}
                  urgencyLevel={prediction.urgencyLevel}
                  label="remaining"
                />
              </View>

              {/* Actions */}
              <View style={{ marginTop: 16, gap: 8 }}>
                <Button
                  title="Mark Replaced Today"
                  onPress={() => handleMarkReplaced(filter)}
                  size="sm"
                />
                <TouchableOpacity
                  onPress={() => Linking.openURL(amazonUrl)}
                  style={{
                    backgroundColor: "#ff9900",
                    borderRadius: 12,
                    padding: 12,
                    alignItems: "center",
                    minHeight: 48,
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#000",
                      fontWeight: "700",
                      fontSize: 14,
                    }}
                  >
                    Find on Amazon
                  </Text>
                </TouchableOpacity>
                <Text
                  style={{
                    color: COLORS.teal[500],
                    fontSize: 13,
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  💡 Buying a 4-pack saves ~22%
                </Text>
              </View>

              {/* Edit / Delete */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 12,
                  borderTopWidth: 1,
                  borderTopColor: COLORS.navy[700],
                  paddingTop: 12,
                }}
              >
                <TouchableOpacity
                  onPress={() => startEdit(filter)}
                  style={{ minHeight: 48, justifyContent: "center", paddingHorizontal: 8 }}
                >
                  <Text style={{ color: COLORS.teal[500], fontSize: 14 }}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(filter.id)}
                  style={{ minHeight: 48, justifyContent: "center", paddingHorizontal: 8 }}
                >
                  <Text style={{ color: COLORS.red, fontSize: 14 }}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
