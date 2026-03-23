# AutiCare — Setup Guide
Intelligent Daily Routine Assistant for Children with Autism

---

## 📁 Project Structure

```
autism-app/
├── App.js                          ← Entry point
├── app.json                        ← Expo config
├── package.json                    ← Dependencies
├── babel.config.js
└── src/
    ├── context/
    │   └── AppContext.js           ← Global state + Firebase sync
    ├── navigation/
    │   └── AppNavigator.js         ← Stack + Tab navigation
    ├── screens/
    │   ├── ModeSelector.js         ← Home screen: Parent / Child
    │   ├── Settings.js             ← Shared settings
    │   ├── parent/
    │   │   ├── ParentDashboard.js  ← Stress, vitals, alerts
    │   │   └── ParentSchedule.js   ← Add/remove tasks
    │   └── child/
    │       ├── ChildHome.js        ← Schedule + Help button
    │       └── ChildRewards.js     ← Stars + reward store
    ├── theme/
    │   └── index.js                ← Colors, spacing, shadows
    └── utils/
        └── firebase.js             ← Firebase config (fill in yours!)
```

---

## 🚀 Step 1 — Install Prerequisites

Make sure you have these on your Windows PC:

1. **Node.js** — https://nodejs.org (download LTS version)
2. **Git** (optional) — https://git-scm.com
3. **Expo Go app** on your phone — search "Expo Go" on Play Store / App Store

Verify Node is installed:
```bash
node -v    # should show v18 or higher
npm -v     # should show 9 or higher
```

---

## 🚀 Step 2 — Create the Expo Project

Open **Terminal** (or VSCode terminal) and run:

```bash
npx create-expo-app autism-app --template blank
cd autism-app
```

---

## 🚀 Step 3 — Install Dependencies

Run this inside the `autism-app` folder:

```bash
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install firebase
npm install expo-linear-gradient expo-haptics expo-av
npm install react-native-reanimated react-native-svg
npx expo install
```

---

## 🚀 Step 4 — Copy the Source Files

Copy ALL the files from this project into your `autism-app` folder,
replacing the default `App.js` and adding the `src/` folder.

Your final structure should look like the tree above.

---

## 🚀 Step 5 — Firebase Setup (Free)

1. Go to https://console.firebase.google.com
2. Click **"Add project"** → name it `auticare` → Continue
3. Disable Google Analytics (optional) → Create project
4. Click the **Web icon** `</>` → Register app as `auticare-web`
5. **Copy the firebaseConfig object** shown on screen
6. Open `src/utils/firebase.js` and paste your values:

```js
const firebaseConfig = {
  apiKey: "AIza...",               // ← paste yours
  authDomain: "auticare-xxx.firebaseapp.com",
  databaseURL: "https://auticare-xxx-default-rtdb.firebaseio.com",
  projectId: "auticare-xxx",
  storageBucket: "auticare-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

7. In Firebase Console → **Build → Realtime Database**
8. Click **"Create Database"** → choose your region → **Start in test mode** → Enable

✅ Done! The app will now show **"Live"** instead of "Demo".

---

## 🚀 Step 6 — Run the App

```bash
npx expo start
```

This opens a QR code in your terminal.

- **On your phone**: Open Expo Go → Scan the QR code
- **On Android emulator**: Press `a`
- **On iOS simulator**: Press `i` (Mac only)

> ⚠️ Your phone and PC must be on the **same WiFi network**

---

## 📱 How to Use the App

### Mode Selector
- **Parent** — opens caregiver dashboard
- **Child (Alex)** — opens child-friendly schedule view

### Parent Mode
| Tab | What it does |
|-----|-------------|
| 📊 Dashboard | Live stress level, heart rate, SpO₂, alerts |
| 📅 Schedule | Add/remove tasks for the child |
| ⚙️ Settings | Edit child profile, notifications |

### Child Mode
| Tab | What it does |
|-----|-------------|
| 📋 My Day | Visual schedule, tap to complete tasks |
| ⭐ Stars | Rewards earned, milestone badges |
| ⚙️ Settings | Avatar, profile |

### Special Buttons (Child Mode)
- **🆘 I Need Help** — instantly notifies parent via Firebase
- **🌊 Calm Down** — enters a full-screen calming mode

---

## 🔌 Hardware Integration (ESP32)

When your ESP32 wearable is ready, send sensor data to Firebase:

```
Firebase Realtime DB path: auticare/vitals
```

Expected JSON structure:
```json
{
  "heartRate": 88,
  "spo2": 97,
  "gsr": 0.42,
  "stressScore": 45,
  "stressLevel": "medium",
  "temperature": 36.6,
  "lastUpdated": 1720000000000
}
```

Stress levels: `"low"` | `"medium"` | `"high"` | `"critical"`

The app reads this path every time it changes — fully real-time!

---

## 🎨 App runs in Demo Mode without Firebase

If Firebase isn't configured, the app still runs with:
- Simulated sensor readings (updates every 3 seconds)
- Mock schedule and rewards
- All UI and navigation fully functional

---

## 🐛 Common Issues

| Problem | Fix |
|---------|-----|
| `Cannot find module` | Run `npm install` again |
| QR code not scanning | Make sure phone + PC on same WiFi |
| App crashes on start | Check `src/utils/firebase.js` has valid config or leave as placeholder |
| `reanimated` error | Make sure `babel.config.js` has the reanimated plugin |

---

## 📞 Support

Built for ETM Batch 7 — Intelligent Daily Routine Assistant for Children with Autism
Guide: Mrs. V. Anitha
Team: S.Megha Sree, G.Sai Sri Laasya, M.Padma Pramodini, N.Srijaa
