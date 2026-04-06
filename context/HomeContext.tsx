import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppState, AppAction, AppSettings } from "@/types";
import { STORAGE_KEY } from "@/constants";
import { rescheduleAllNotifications } from "@/utils/notificationScheduler";

const defaultSettings: AppSettings = {
  units: "inches",
  notificationPreferences: {
    airFilters: true,
    hvac: true,
    dryerVent: true,
  },
  notificationsPermissionGranted: false,
};

const initialState: AppState = {
  homes: [],
  filterLocations: [],
  hvacTasks: [],
  dryerVentConfigs: [],
  settings: defaultSettings,
  isLoading: true,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_STATE":
      return { ...action.payload, isLoading: false };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "ADD_HOME":
      return { ...state, homes: [...state.homes, action.payload] };
    case "UPDATE_HOME":
      return {
        ...state,
        homes: state.homes.map((h) =>
          h.id === action.payload.id ? action.payload : h
        ),
      };
    case "DELETE_HOME":
      return {
        ...state,
        homes: state.homes.filter((h) => h.id !== action.payload),
        filterLocations: state.filterLocations.filter(
          (f) => f.homeId !== action.payload
        ),
        hvacTasks: state.hvacTasks.filter(
          (t) => t.homeId !== action.payload
        ),
        dryerVentConfigs: state.dryerVentConfigs.filter(
          (d) => d.homeId !== action.payload
        ),
      };
    case "ADD_FILTER_LOCATION":
      return {
        ...state,
        filterLocations: [...state.filterLocations, action.payload],
      };
    case "UPDATE_FILTER_LOCATION":
      return {
        ...state,
        filterLocations: state.filterLocations.map((f) =>
          f.id === action.payload.id ? action.payload : f
        ),
      };
    case "DELETE_FILTER_LOCATION":
      return {
        ...state,
        filterLocations: state.filterLocations.filter(
          (f) => f.id !== action.payload
        ),
      };
    case "ADD_HVAC_TASK":
      return {
        ...state,
        hvacTasks: [...state.hvacTasks, action.payload],
      };
    case "UPDATE_HVAC_TASK":
      return {
        ...state,
        hvacTasks: state.hvacTasks.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case "DELETE_HVAC_TASK":
      return {
        ...state,
        hvacTasks: state.hvacTasks.filter(
          (t) => t.id !== action.payload
        ),
      };
    case "ADD_DRYER_VENT_CONFIG":
      return {
        ...state,
        dryerVentConfigs: [...state.dryerVentConfigs, action.payload],
      };
    case "UPDATE_DRYER_VENT_CONFIG":
      return {
        ...state,
        dryerVentConfigs: state.dryerVentConfigs.map((d) =>
          d.id === action.payload.id ? action.payload : d
        ),
      };
    case "DELETE_DRYER_VENT_CONFIG":
      return {
        ...state,
        dryerVentConfigs: state.dryerVentConfigs.filter(
          (d) => d.id !== action.payload
        ),
      };
    case "UPDATE_SETTINGS":
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    default:
      return state;
  }
}

interface HomeContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  refreshNotifications: () => Promise<void>;
}

const HomeContext = createContext<HomeContextValue | null>(null);

export function HomeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!state.isLoading) {
      persistData(state);
    }
  }, [state]);

  const loadData = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Omit<AppState, "isLoading">;
        dispatch({ type: "SET_STATE", payload: parsed });
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    } catch {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const persistData = async (currentState: AppState) => {
    try {
      const { isLoading: _, ...data } = currentState;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Silently fail on persist errors
    }
  };

  const refreshNotifications = useCallback(async () => {
    await rescheduleAllNotifications(state);
  }, [state]);

  return (
    <HomeContext.Provider value={{ state, dispatch, refreshNotifications }}>
      {children}
    </HomeContext.Provider>
  );
}

export function useHomeContext(): HomeContextValue {
  const context = useContext(HomeContext);
  if (!context) {
    throw new Error("useHomeContext must be used within a HomeProvider");
  }
  return context;
}
