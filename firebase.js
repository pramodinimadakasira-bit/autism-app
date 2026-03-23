// ============================================================
//  FIREBASE CONFIGURATION
//  Replace the config below with YOUR Firebase project values.
//  Steps:
//  1. Go to https://console.firebase.google.com
//  2. Create a new project (e.g. "autism-routine-app")
//  3. Add a Web App (+) and copy the firebaseConfig object
//  4. Enable Realtime Database in Firebase console
//  5. Set rules to allow read/write for testing:
//     { "rules": { ".read": true, ".write": true } }
// ============================================================

import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
