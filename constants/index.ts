import type { FilterType, DryerVentType, HVACTaskInterval, HomeType } from "@/types";

export const FILTER_TYPE_LABELS: Record<FilterType, string> = {
  fiberglass: "Fiberglass",
  pleated: "Pleated",
  merv_11: "MERV 11",
  merv_13: "MERV 13",
  electrostatic: "Electrostatic",
  hepa: "HEPA",
};

export const FILTER_BASE_INTERVALS: Record<FilterType, number> = {
  fiberglass: 30,
  pleated: 60,
  merv_11: 90,
  merv_13: 90,
  electrostatic: 90,
  hepa: 180,
};

export const PET_ADJUSTMENT_DAYS = -15;
export const ALLERGY_ADJUSTMENT_DAYS = -15;

export const DRYER_VENT_TYPE_LABELS: Record<DryerVentType, string> = {
  short_straight: "Short Straight",
  long_multi_bend: "Long / Multi-Bend",
  exterior_roof: "Exterior Roof Vent",
};

export const DRYER_VENT_BASE_INTERVALS: Record<DryerVentType, number> = {
  short_straight: 547,
  long_multi_bend: 365,
  exterior_roof: 274,
};

export const DRYER_VENT_HIGH_USE_ADJUSTMENT_DAYS = -91;

export const HVAC_INTERVAL_DAYS: Record<HVACTaskInterval, number> = {
  semi_annual: 182,
  annual: 365,
  biennial: 730,
};

export const HVAC_INTERVAL_LABELS: Record<HVACTaskInterval, string> = {
  semi_annual: "Semi-Annual",
  annual: "Annual",
  biennial: "Every 2 Years",
};

export const HOME_TYPE_LABELS: Record<HomeType, string> = {
  single_family: "Single Family",
  townhouse: "Townhouse",
  condo: "Condo",
  apartment: "Apartment",
  duplex: "Duplex",
  mobile_home: "Mobile Home",
};

export const DEFAULT_HVAC_TASKS: Array<{
  name: string;
  description: string;
  interval: HVACTaskInterval;
}> = [
  {
    name: "Professional Tune-Up",
    description: "Schedule with HVAC technician",
    interval: "annual",
  },
  {
    name: "Coil Cleaning",
    description: "Evaporator + condenser coils",
    interval: "annual",
  },
  {
    name: "Blower Motor Inspection",
    description: "Inspect and clean blower motor assembly",
    interval: "annual",
  },
  {
    name: "Condensate Drain Flush",
    description: "Flush condensate drain line to prevent clogs",
    interval: "semi_annual",
  },
  {
    name: "Check Refrigerant Levels",
    description: "Requires licensed tech",
    interval: "annual",
  },
  {
    name: "Inspect Electrical Connections",
    description: "Check all wiring and connections for safety",
    interval: "annual",
  },
  {
    name: "Lubricate Moving Parts",
    description: "Oil bearings and moving components",
    interval: "annual",
  },
  {
    name: "Test Thermostat Calibration",
    description: "Verify thermostat accuracy and settings",
    interval: "semi_annual",
  },
  {
    name: "Check/Replace UV Bulb",
    description: "Replace UV bulb if applicable to your system",
    interval: "annual",
  },
  {
    name: "Inspect Ductwork for Leaks",
    description: "Check duct seams and joints for air leaks",
    interval: "biennial",
  },
];

export const DIY_DRYER_VENT_STEPS = [
  "Unplug the dryer and turn off the gas valve (if applicable)",
  "Pull the dryer away from the wall carefully",
  "Disconnect the dryer vent hose from the back of the dryer",
  "Use a vacuum to clean out the lint trap housing and inside the dryer opening",
  "Insert a dryer vent cleaning brush into the vent duct and rotate to remove buildup",
  "Go outside and clean the exterior vent cover, removing any lint or debris",
  "Reconnect the vent hose securely with a clamp (avoid foil tape)",
  "Push dryer back into position, plug in, and run a short test cycle",
];

export const COLORS = {
  navy: {
    900: "#0f172a",
    800: "#1c2a58",
    700: "#253464",
    600: "#2f3f70",
    500: "#374779",
  },
  teal: {
    500: "#14b8a6",
    600: "#0d9488",
    700: "#0f766e",
  },
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
  white: "#ffffff",
  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
  },
};

export const STORAGE_KEY = "@homekeep_data";
