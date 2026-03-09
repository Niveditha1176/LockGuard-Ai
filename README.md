# LockGuard AI - Smart Security Monitoring

A mobile security monitoring application built with Expo (React Native) and Express. LockGuard AI simulates an IoT smart lock system with AI-powered event classification, real-time threat detection, and device management. The app features a dark-themed UI with color-coded security statuses (green for safe, yellow for suspicious, red for alerts).

## Features

- **Device Connect Screen** — Connect/disconnect to your security chip with status indicators
- **Dashboard** — At-a-glance security status, current mode, and last detected event
- **Live Event Monitor** — Real-time event classification with threat level, confidence score, and suggested actions
- **Event History** — Filterable log of all security events with acknowledge functionality
- **Settings & Calibration** — Switch security modes (Home/Away/Auto), adjust sensitivity, run device calibration, manage trusted contacts

---

## Local Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- npm (comes with Node.js)
- [Expo Go](https://expo.dev/go) app on your phone (optional, for mobile testing)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd lockguard-ai

# 2. Install dependencies
npm install
```

### Running Locally

You need to start two processes — the backend server and the Expo frontend.

**Terminal 1 — Start the backend:**

```bash
npm run server:dev
```

This starts the Express server on `http://localhost:5000`.

**Terminal 2 — Start the frontend:**

```bash
npx expo start
```

This starts the Expo dev server on `http://localhost:8081`.

### Accessing the App

- **Web browser:** Open `http://localhost:8081` after the frontend starts
- **Mobile (Expo Go):** Scan the QR code shown in Terminal 2 with the Expo Go app
- **iOS Simulator / Android Emulator:** Press `i` or `a` in Terminal 2

### Environment Variables

For local development, no environment variables are required. The app uses AsyncStorage for local data persistence — no database setup needed.
