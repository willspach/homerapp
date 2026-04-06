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
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Button } from "@/components/Button";
import { HomePicker } from "@/components/HomePicker";
import { SelectField } from "@/components/SelectField";
import { DatePickerField } from "@/components/DatePickerField";
import { ToggleField } from "@/components/ToggleField";
import {
  predictDryerVent,
  buildDryerVentKitUrl,
  buildDryerVentServiceUrl,
} from "@/utils/dryerVentPredictor";
import { COLORS, DRYER_VENT_TYPE_LABELS, DIY_DRYER_VENT_STEPS } from "@/constants";
import type { DryerVentConfig, DryerVentType } from "@/types";

const VENT_OPTIONS = Object.entries(DRYER_VENT_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

export default function DryerVentScreen() {
  const { state, dispatch } = useHomeContext();
  const [selectedHomeId, setSelectedHomeId] = useState<string | null>(
    state.homes[0]?.id ?? null
  );
  const [showForm, setShowForm] = useState(false);
  const [ventType, setVentType] = useState<DryerVentType>("short_straight");
  const [highUse, setHighUse] = useState(false);
  const [lastCleanedDate, setLastCleanedDate] = useState<string | null>(null);
  const [diyExpanded, setDiyExpanded] = useState(false);

  const homeConfig = state.dryerVentConfigs.find(
    (d) => d.homeId === selectedHomeId
  );

  const handleSave = () => {
    if (!selectedHomeId) return;

    if (homeConfig) {
      dispatch({
        type: "UPDATE_DRYER_VENT_CONFIG",
        payload: {
          ...homeConfig,
          ventType,
          highUse,
          lastCleanedDate,
        },
      });
    } else {
      const config: DryerVentConfig = {
        id: uuidv4(),
        homeId: selectedHomeId,
        ventType,
        highUse,
        lastCleanedDate,
      };
      dispatch({ type: "ADD_DRYER_VENT_CONFIG", payload: config });
    }
    setShowForm(false);
  };

  const handleMarkCleaned = async () => {
    if (!homeConfig) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    dispatch({
      type: "UPDATE_DRYER_VENT_CONFIG",
      payload: { ...homeConfig, lastCleanedDate: new Date().toISOString() },
    });
  };

  const startEdit = () => {
    if (homeConfig) {
      setVentType(homeConfig.ventType);
      setHighUse(homeConfig.highUse);
      setLastCleanedDate(homeConfig.lastCleanedDate);
    }
    setShowForm(true);
  };

  if (state.isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.navy[900] }}>
        <View style={{ padding: 20 }}>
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
            Dryer Vent
          </Text>
        </View>
        <EmptyState
          title="No Homes Yet"
          description="Add a home in Settings to start tracking dryer vent cleaning."
        />
      </SafeAreaView>
    );
  }

  const prediction = homeConfig ? predictDryerVent(homeConfig) : null;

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
          Dryer Vent
        </Text>

        <View style={{ marginBottom: 16 }}>
          <HomePicker
            selectedHomeId={selectedHomeId}
            onSelect={setSelectedHomeId}
          />
        </View>

        {/* Fire risk warning */}
        {prediction?.isFireRisk && (
          <View
            style={{
              backgroundColor: "#991b1b",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
              borderWidth: 2,
              borderColor: COLORS.red,
            }}
          >
            <Text
              style={{
                color: COLORS.white,
                fontSize: 18,
                fontWeight: "800",
                textAlign: "center",
              }}
            >
              ⚠️ WARNING — FIRE RISK
            </Text>
            <Text
              style={{
                color: COLORS.gray[200],
                fontSize: 14,
                textAlign: "center",
                marginTop: 8,
              }}
            >
              Your dryer vent is overdue by more than 30 days. Clogged dryer
              vents are a serious fire hazard.
            </Text>
          </View>
        )}

        {showForm ? (
          <Card title={homeConfig ? "Edit Dryer Vent Config" : "Set Up Dryer Vent Tracking"}>
            <SelectField
              label="Vent Type"
              value={ventType}
              options={VENT_OPTIONS}
              onSelect={(v) => setVentType(v as DryerVentType)}
            />
            <ToggleField
              label="High Use (Family of 4+)"
              value={highUse}
              onValueChange={setHighUse}
              description="Subtracts 3 months from cleaning interval"
            />
            <DatePickerField
              label="Last Cleaned Date"
              value={lastCleanedDate}
              onChange={setLastCleanedDate}
            />
            <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  title="Cancel"
                  onPress={() => setShowForm(false)}
                  variant="secondary"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button title="Save" onPress={handleSave} />
              </View>
            </View>
          </Card>
        ) : !homeConfig && selectedHomeId ? (
          <EmptyState
            title="No Dryer Vent Config"
            description="Set up dryer vent cleaning tracking for this home to get reminders and fire safety alerts."
            actionLabel="Set Up Tracking"
            onAction={() => setShowForm(true)}
          />
        ) : null}

        {homeConfig && prediction && !showForm && (
          <>
            {/* Status card */}
            <Card title="Cleaning Status">
              <View style={{ alignItems: "center", paddingVertical: 8 }}>
                <UrgencyBadge
                  level={prediction.urgencyLevel}
                  label={
                    prediction.isOverdue
                      ? "Overdue — Clean Now!"
                      : prediction.daysRemaining === 0
                        ? "Due today"
                        : `${prediction.daysRemaining} days remaining`
                  }
                />
                <Text
                  style={{
                    color: COLORS.gray[300],
                    fontSize: 14,
                    marginTop: 12,
                  }}
                >
                  Vent Type: {DRYER_VENT_TYPE_LABELS[homeConfig.ventType]}
                </Text>
                <Text
                  style={{
                    color: COLORS.gray[400],
                    fontSize: 13,
                    marginTop: 4,
                  }}
                >
                  {homeConfig.lastCleanedDate
                    ? `Last cleaned: ${format(parseISO(homeConfig.lastCleanedDate), "MMM d, yyyy")}`
                    : "Never cleaned"}
                </Text>
                <Text
                  style={{
                    color: COLORS.gray[400],
                    fontSize: 13,
                    marginTop: 2,
                  }}
                >
                  Next due:{" "}
                  {format(
                    parseISO(prediction.nextCleaningDate),
                    "MMM d, yyyy"
                  )}
                </Text>
              </View>

              <View style={{ gap: 8, marginTop: 16 }}>
                <Button
                  title="Mark Cleaned Today"
                  onPress={handleMarkCleaned}
                />
                <Button
                  title="Edit Configuration"
                  onPress={startEdit}
                  variant="secondary"
                />
              </View>
            </Card>

            {/* Safety tip */}
            <Card>
              <View
                style={{
                  backgroundColor: COLORS.navy[700],
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <Text
                  style={{
                    color: COLORS.yellow,
                    fontSize: 14,
                    fontWeight: "700",
                    marginBottom: 4,
                  }}
                >
                  🔥 Safety Tip
                </Text>
                <Text
                  style={{
                    color: COLORS.gray[300],
                    fontSize: 14,
                    lineHeight: 20,
                  }}
                >
                  Clogged dryer vents cause 2,900 house fires per year. Regular
                  cleaning is essential for home safety.
                </Text>
              </View>
            </Card>

            {/* DIY vs Professional */}
            <Card title="DIY vs Professional">
              <TouchableOpacity
                onPress={() => Linking.openURL(buildDryerVentKitUrl())}
                style={{
                  backgroundColor: "#ff9900",
                  borderRadius: 12,
                  padding: 14,
                  alignItems: "center",
                  marginBottom: 8,
                  minHeight: 48,
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ color: "#000", fontWeight: "700", fontSize: 14 }}
                >
                  Buy Cleaning Kit on Amazon
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => Linking.openURL(buildDryerVentServiceUrl())}
                style={{
                  backgroundColor: COLORS.navy[600],
                  borderRadius: 12,
                  padding: 14,
                  alignItems: "center",
                  marginBottom: 16,
                  minHeight: 48,
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: COLORS.teal[500],
                    fontWeight: "600",
                    fontSize: 14,
                  }}
                >
                  🔍 Find Dryer Vent Cleaner Near Me
                </Text>
              </TouchableOpacity>

              {/* DIY accordion */}
              <TouchableOpacity
                onPress={() => setDiyExpanded(!diyExpanded)}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 14,
                  backgroundColor: COLORS.navy[700],
                  borderRadius: 12,
                  minHeight: 48,
                }}
              >
                <Text style={{ color: COLORS.white, fontSize: 15, fontWeight: "600" }}>
                  DIY Cleaning Steps
                </Text>
                <Text style={{ color: COLORS.gray[400], fontSize: 18 }}>
                  {diyExpanded ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>
              {diyExpanded && (
                <View style={{ paddingTop: 12 }}>
                  {DIY_DRYER_VENT_STEPS.map((step, index) => (
                    <View
                      key={index}
                      style={{
                        flexDirection: "row",
                        paddingVertical: 8,
                        borderBottomWidth:
                          index < DIY_DRYER_VENT_STEPS.length - 1 ? 1 : 0,
                        borderBottomColor: COLORS.navy[700],
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: COLORS.teal[700],
                          borderRadius: 12,
                          width: 24,
                          height: 24,
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: 12,
                          flexShrink: 0,
                        }}
                      >
                        <Text
                          style={{
                            color: COLORS.white,
                            fontSize: 12,
                            fontWeight: "700",
                          }}
                        >
                          {index + 1}
                        </Text>
                      </View>
                      <Text
                        style={{
                          color: COLORS.gray[300],
                          fontSize: 14,
                          lineHeight: 20,
                          flex: 1,
                        }}
                      >
                        {step}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </Card>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
