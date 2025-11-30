import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// ------------------------------------------------------------------
// 🔥 FIREBASE CONFIGURATION
// ------------------------------------------------------------------

// Hardcoded configuration from user
const API_KEY = 'AIzaSyDRFUORcqdX3wo6yw9Snyou7hLp4w-TEH8';
const AUTH_DOMAIN = 'expensestracker-39d11.firebaseapp.com';
const PROJECT_ID = 'expensestracker-39d11';

// Global instances
let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

try {
    const firebaseConfig = {
        apiKey: API_KEY,
        authDomain: AUTH_DOMAIN,
        projectId: PROJECT_ID,
    };
    // Initialize Firebase
    app = initializeApp(firebaseConfig);
    // Initialize Auth
    auth = getAuth(app);
    // Initialize Firestore
    db = getFirestore(app);
    
    console.log("Firebase initialized successfully with expensestracker-39d11");
} catch (e) {
    console.error("Firebase Initialization Failed:", e);
}

export { auth, db };

// Helper to check if Firebase is configured
export const isFirebaseConfigured = () => {
    // With hardcoded keys, it's always configured
    return true;
};

// Helper to save keys from UI (Legacy/Optional now)
export const saveFirebaseConfig = (apiKey: string, authDomain: string, projectId: string) => {
    console.log("Config is hardcoded.");
    window.location.reload();
};

export const clearFirebaseConfig = () => {
    console.log("Config is hardcoded.");
};

// Helper for UI
export const getFirebaseProjectId = () => PROJECT_ID;