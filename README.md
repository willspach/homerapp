# HomeKeep — Smart Home Maintenance Tracker

A React Native (Expo) mobile app that helps homeowners track air filters, HVAC maintenance, dryer vent cleaning, and more — with smart predictions, push notifications, and one-tap reorder links.

## Tech Stack

- **React Native** with **Expo SDK 54**
- **TypeScript** (strict mode)
- **expo-router** (file-based navigation)
- **AsyncStorage** for local persistence
- **expo-notifications** for push reminders
- **React Context + useReducer** for state management
- **NativeWind** (Tailwind CSS for React Native) for styling
- **expo-linking** for deep links & external URLs
- **date-fns** for all date calculations
- **react-native-svg** for progress rings

## Features

- **Multi-home support** — track multiple properties with independent maintenance data
- **Air Filter Tracker** — per-room filters with type-aware replacement prediction, Amazon reorder links, and circular progress rings
- **HVAC Preventive Maintenance** — 10-item checklist with cost tracking, technician logs, and scheduling
- **Dryer Vent Cleaning** — interval prediction with fire-risk warnings and DIY checklist
- **Dashboard** — health scores per home, overdue/due-soon counts, urgent task list
- **Push Notifications** — 7-day, 1-day, and overdue alerts rescheduled on every app launch
- **Data Export** — share your data as JSON via the system share sheet
- **Haptic Feedback** — tactile confirmation on "Mark Done" actions

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Expo Go](https://expo.dev/client) on your iOS/Android device (for development)

### Install Dependencies

```bash
npm install
```

### Run as a Webpage (easiest — just a browser required)

```bash
npx expo start --web
```

This will open HomeKeep in your default browser at `http://localhost:8081`. All features work in the browser:

- AsyncStorage persists to `localStorage`
- JSON export downloads via the browser
- Date pickers use native HTML `<input type="date">`
- External links (Amazon, Google) open in a new tab

> Note: Push notifications and haptic feedback are no-ops on web, since they require a native device.

### Build a Static Webpage for Deployment

```bash
npx expo export --platform web
```

This produces a `dist/` folder containing `index.html`, CSS, and JS bundles. Deploy it to any static host:

```bash
# Netlify
npx netlify deploy --dir dist --prod

# Vercel
npx vercel --prod dist

# GitHub Pages / S3 / Cloudflare Pages
# Just upload the dist/ folder
```

You can also serve it locally to test:

```bash
npx serve dist
```

### Run on Mobile (Expo Go)

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

### Run on Simulator

```bash
# iOS (requires macOS + Xcode)
npx expo run:ios

# Android (requires Android Studio)
npx expo run:android
```

## Build for Mobile Production

### Using EAS Build (recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build APK (Android)
eas build --platform android --profile preview

# Build IPA (iOS)
eas build --platform ios --profile preview
```

### Local Build

```bash
# Android APK
npx expo run:android --variant release

# iOS Archive
npx expo run:ios --configuration Release
```

## Project Structure

```
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout with providers
│   └── (tabs)/             # Tab navigation
│       ├── _layout.tsx     # Tab bar configuration
│       ├── index.tsx       # Dashboard
│       ├── filters.tsx     # Air Filter module
│       ├── hvac.tsx        # HVAC Maintenance module
│       ├── dryer-vent.tsx  # Dryer Vent module
│       └── settings.tsx    # Settings & home management
├── components/             # Shared UI components
├── context/                # React Context (HomeContext)
├── constants/              # App constants & config
├── types/                  # TypeScript type definitions
└── utils/                  # Business logic
    ├── filterPredictor.ts
    ├── hvacScheduler.ts
    ├── dryerVentPredictor.ts
    ├── healthScore.ts
    └── notificationScheduler.ts
```

## Color Scheme

- **Background:** Dark Navy (`#0f172a`)
- **Cards:** Navy 800 (`#1c2a58`)
- **Accent:** Teal (`#14b8a6`)
- **Status:** Green / Yellow / Red for urgency levels

## License

MIT
