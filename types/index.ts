export type HomeType =
  | "single_family"
  | "townhouse"
  | "condo"
  | "apartment"
  | "duplex"
  | "mobile_home";

export type FilterType =
  | "fiberglass"
  | "pleated"
  | "merv_11"
  | "merv_13"
  | "electrostatic"
  | "hepa";

export type UrgencyLevel = "green" | "yellow" | "red";

export type DryerVentType =
  | "short_straight"
  | "long_multi_bend"
  | "exterior_roof";

export type HVACTaskInterval = "semi_annual" | "annual" | "biennial";

export type Units = "inches" | "cm";

export interface Home {
  id: string;
  name: string;
  address: string;
  squareFootage: number;
  homeType: HomeType;
  createdAt: string;
}

export interface FilterLocation {
  id: string;
  homeId: string;
  label: string;
  dimensions: string;
  filterType: FilterType;
  hasPets: boolean;
  allergyHousehold: boolean;
  lastReplacedDate: string;
  autoOrderReminder: boolean;
}

export interface FilterPrediction {
  daysRemaining: number;
  percentUsed: number;
  urgencyLevel: UrgencyLevel;
  nextReplacementDate: string;
  baseIntervalDays: number;
  adjustedIntervalDays: number;
}

export interface HVACTask {
  id: string;
  homeId: string;
  name: string;
  description: string;
  interval: HVACTaskInterval;
  lastDoneDate: string | null;
  notes: string;
  cost: number | null;
  technicianName: string;
}

export interface HVACTaskPrediction {
  daysRemaining: number;
  nextDueDate: string;
  isOverdue: boolean;
  urgencyLevel: UrgencyLevel;
  intervalDays: number;
}

export interface DryerVentConfig {
  id: string;
  homeId: string;
  lastCleanedDate: string | null;
  ventType: DryerVentType;
  highUse: boolean;
}

export interface DryerVentPrediction {
  daysRemaining: number;
  nextCleaningDate: string;
  isOverdue: boolean;
  urgencyLevel: UrgencyLevel;
  isFireRisk: boolean;
  intervalDays: number;
}

export interface NotificationPreferences {
  airFilters: boolean;
  hvac: boolean;
  dryerVent: boolean;
}

export interface AppSettings {
  units: Units;
  notificationPreferences: NotificationPreferences;
  notificationsPermissionGranted: boolean;
}

export interface AppState {
  homes: Home[];
  filterLocations: FilterLocation[];
  hvacTasks: HVACTask[];
  dryerVentConfigs: DryerVentConfig[];
  settings: AppSettings;
  isLoading: boolean;
}

export type AppAction =
  | { type: "SET_STATE"; payload: Omit<AppState, "isLoading"> }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "ADD_HOME"; payload: Home }
  | { type: "UPDATE_HOME"; payload: Home }
  | { type: "DELETE_HOME"; payload: string }
  | { type: "ADD_FILTER_LOCATION"; payload: FilterLocation }
  | { type: "UPDATE_FILTER_LOCATION"; payload: FilterLocation }
  | { type: "DELETE_FILTER_LOCATION"; payload: string }
  | { type: "ADD_HVAC_TASK"; payload: HVACTask }
  | { type: "UPDATE_HVAC_TASK"; payload: HVACTask }
  | { type: "DELETE_HVAC_TASK"; payload: string }
  | { type: "ADD_DRYER_VENT_CONFIG"; payload: DryerVentConfig }
  | { type: "UPDATE_DRYER_VENT_CONFIG"; payload: DryerVentConfig }
  | { type: "DELETE_DRYER_VENT_CONFIG"; payload: string }
  | { type: "UPDATE_SETTINGS"; payload: Partial<AppSettings> };
