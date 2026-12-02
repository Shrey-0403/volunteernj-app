import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, enableNetwork, disableNetwork } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAUd4IS5KlPsjNaw944cq5Sfb8ChD2Jn6w",
  authDomain: "volunteer-nj.firebaseapp.com",
  projectId: "volunteer-nj",
  storageBucket: "volunteer-nj.firebasestorage.app",
  messagingSenderId: "497766006989",
  appId: "1:497766006989:web:69d9a2c89f5be1e0d0a984"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

// Test function to check Firestore connectivity
export const testFirestoreConnection = async () => {
  try {
    await enableNetwork(db);
    console.log('Firestore connection successful');
    return true;
  } catch (error) {
    console.error('Firestore connection failed:', error);
    return false;
  }
};

export { auth, db };
export default app; 