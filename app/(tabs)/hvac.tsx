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
import { InputField } from "@/components/InputField";
import { DatePickerField } from "@/components/DatePickerField";
import { predictHVACTask, getAnnualCosts } from "@/utils/hvacScheduler";
import {
  COLORS,
  DEFAULT_HVAC_TASKS,
  HVAC_INTERVAL_LABELS,
} from "@/constants";
import type { HVACTask } from "@/types";

export default function HVACScreen() {
  const { state, dispatch } = useHomeContext();
  const [selectedHomeId, setSelectedHomeId] = useState<string | null>(
    state.homes[0]?.id ?? null
  );
  const [editingTask, setEditingTask] = useState<HVACTask | null>(null);
  const [notes, setNotes] = useState("");
  const [cost, setCost] = useState("");
  const [techName, setTechName] = useState("");
  const [lastDoneDate, setLastDoneDate] = useState<string | null>(null);

  const homeTasks = state.hvacTasks.filter(
    (t) => t.homeId === selectedHomeId
  );

  const initializeDefaultTasks = () => {
    if (!selectedHomeId) return;
    for (const def of DEFAULT_HVAC_TASKS) {
      const task: HVACTask = {
        id: uuidv4(),
        homeId: selectedHomeId,
        name: def.name,
        description: def.description,
        interval: def.interval,
        lastDoneDate: null,
        notes: "",
        cost: null,
        technicianName: "",
      };
      dispatch({ type: "ADD_HVAC_TASK", payload: task });
    }
  };

  const startEdit = (task: HVACTask) => {
    setEditingTask(task);
    setNotes(task.notes);
    setCost(task.cost?.toString() ?? "");
    setTechName(task.technicianName);
    setLastDoneDate(task.lastDoneDate);
  };

  const handleSaveEdit = () => {
    if (!editingTask) return;
    dispatch({
      type: "UPDATE_HVAC_TASK",
      payload: {
        ...editingTask,
        notes,
        cost: cost ? parseFloat(cost) : null,
        technicianName: techName,
        lastDoneDate,
      },
    });
    setEditingTask(null);
  };

  const handleMarkDone = async (task: HVACTask) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    dispatch({
      type: "UPDATE_HVAC_TASK",
      payload: { ...task, lastDoneDate: new Date().toISOString() },
    });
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
            HVAC Maintenance
          </Text>
        </View>
        <EmptyState
          title="No Homes Yet"
          description="Add a home in Settings to start tracking HVAC maintenance tasks."
        />
      </SafeAreaView>
    );
  }

  // Sort: overdue first, then by days remaining
  const tasksWithPredictions = homeTasks
    .map((task) => ({ task, prediction: predictHVACTask(task) }))
    .sort((a, b) => {
      if (a.prediction.isOverdue && !b.prediction.isOverdue) return -1;
      if (!a.prediction.isOverdue && b.prediction.isOverdue) return 1;
      return a.prediction.daysRemaining - b.prediction.daysRemaining;
    });

  const annualCosts = getAnnualCosts(homeTasks);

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
          HVAC Maintenance
        </Text>

        <View style={{ marginBottom: 16 }}>
          <HomePicker
            selectedHomeId={selectedHomeId}
            onSelect={setSelectedHomeId}
          />
        </View>

        {selectedHomeId && homeTasks.length === 0 && (
          <EmptyState
            title="No HVAC Tasks"
            description="Initialize the standard HVAC preventive maintenance checklist for this home."
            actionLabel="Initialize Default Tasks"
            onAction={initializeDefaultTasks}
          />
        )}

        {homeTasks.length > 0 && (
          <>
            {/* Annual cost card */}
            <Card>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.gray[300], fontSize: 15 }}>
                  Annual HVAC Costs
                </Text>
                <Text
                  style={{
                    color: COLORS.teal[500],
                    fontSize: 24,
                    fontWeight: "800",
                  }}
                >
                  ${annualCosts.toFixed(2)}
                </Text>
              </View>
            </Card>

            {/* Find HVAC Tech button */}
            <TouchableOpacity
              onPress={() =>
                Linking.openURL(
                  "https://www.google.com/search?q=HVAC+technician+near+me"
                )
              }
              style={{
                backgroundColor: COLORS.navy[700],
                borderRadius: 12,
                padding: 16,
                alignItems: "center",
                marginBottom: 16,
                minHeight: 48,
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: COLORS.teal[500],
                  fontSize: 15,
                  fontWeight: "600",
                }}
              >
                🔍 Find HVAC Technician Near Me
              </Text>
            </TouchableOpacity>

            {/* Edit modal */}
            {editingTask && (
              <Card title={`Edit: ${editingTask.name}`}>
                <DatePickerField
                  label="Last Done Date"
                  value={lastDoneDate}
                  onChange={setLastDoneDate}
                />
                <InputField
                  label="Technician Name"
                  value={techName}
                  onChangeText={setTechName}
                  placeholder="e.g., Bob's HVAC Service"
                />
                <InputField
                  label="Cost ($)"
                  value={cost}
                  onChangeText={setCost}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                />
                <InputField
                  label="Notes"
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Observations, recommendations..."
                  multiline
                />
                <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Button
                      title="Cancel"
                      onPress={() => setEditingTask(null)}
                      variant="secondary"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button title="Save" onPress={handleSaveEdit} />
                  </View>
                </View>
              </Card>
            )}

            {/* Task list */}
            {tasksWithPredictions.map(({ task, prediction }) => (
              <Card key={task.id}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <View style={{ flex: 1, marginRight: 12 }}>
                    <Text
                      style={{
                        color: COLORS.white,
                        fontSize: 16,
                        fontWeight: "700",
                      }}
                    >
                      {task.name}
                    </Text>
                    <Text
                      style={{
                        color: COLORS.gray[400],
                        fontSize: 13,
                        marginTop: 2,
                      }}
                    >
                      {task.description}
                    </Text>
                    <Text
                      style={{
                        color: COLORS.gray[500],
                        fontSize: 12,
                        marginTop: 4,
                      }}
                    >
                      {HVAC_INTERVAL_LABELS[task.interval]} •{" "}
                      {task.lastDoneDate
                        ? `Last: ${format(parseISO(task.lastDoneDate), "MMM d, yyyy")}`
                        : "Never done"}
                    </Text>
                    {task.notes ? (
                      <Text
                        style={{
                          color: COLORS.gray[400],
                          fontSize: 12,
                          marginTop: 4,
                          fontStyle: "italic",
                        }}
                      >
                        📝 {task.notes}
                      </Text>
                    ) : null}
                    {task.cost ? (
                      <Text
                        style={{
                          color: COLORS.teal[500],
                          fontSize: 12,
                          marginTop: 2,
                        }}
                      >
                        💰 ${task.cost.toFixed(2)}
                        {task.technicianName
                          ? ` — ${task.technicianName}`
                          : ""}
                      </Text>
                    ) : null}
                  </View>
                  <UrgencyBadge
                    level={prediction.urgencyLevel}
                    label={
                      prediction.isOverdue
                        ? "Overdue"
                        : prediction.daysRemaining === 0
                          ? "Due today"
                          : `${prediction.daysRemaining}d`
                    }
                  />
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    marginTop: 12,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Button
                      title="Mark Done"
                      onPress={() => handleMarkDone(task)}
                      size="sm"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button
                      title="Edit"
                      onPress={() => startEdit(task)}
                      variant="secondary"
                      size="sm"
                    />
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
