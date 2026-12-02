import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc 
} from 'firebase/firestore';
import { auth, db } from './firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface VolunteerSession {
  id?: string;
  organizationName: string;
  organizationAddress: string;
  hours: number;
  date: string;
  category: string;
  notes: string;
  createdAt: string;
  userId?: string;
}

// Collection paths for user-specific sessions
const USERS_COLLECTION = 'users';
const SESSIONS_SUBCOLLECTION = 'sessions';

// Ensure user document exists
const ensureUserDocumentExists = async (userId: string) => {
  const userDocRef = doc(db, USERS_COLLECTION, userId);
  console.log('Checking if user document exists at path:', `users/${userId}`);
  
  try {
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists()) {
      console.log('User document does not exist, creating...');
      await setDoc(userDocRef, {
        createdAt: new Date().toISOString(),
        totalHours: 0,
        totalSessions: 0
      });
      console.log('User document created successfully');
    } else {
      console.log('User document already exists');
    }
  } catch (error) {
    console.error('Error in ensureUserDocumentExists:', error);
    throw error;
  }
};

// Update user's total hours and session count
const updateUserStats = async (userId: string) => {
  try {
    // Get all user sessions
    const userSessionsRef = collection(db, USERS_COLLECTION, userId, SESSIONS_SUBCOLLECTION);
    const querySnapshot = await getDocs(userSessionsRef);
    
    let totalHours = 0;
    let totalSessions = 0;
    
    querySnapshot.forEach((doc) => {
      const session = doc.data() as VolunteerSession;
      totalHours += session.hours;
      totalSessions += 1;
    });
    
    // Update user document with totals
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    await updateDoc(userDocRef, {
      totalHours,
      totalSessions,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error updating user stats:', error);
  }
};

// Save volunteer session to Firebase
export const saveVolunteerSession = async (session: Omit<VolunteerSession, 'id' | 'userId'>): Promise<string> => {
  try {
    const user = auth.currentUser;
    console.log('Authentication status:', {
      isAuthenticated: !!user,
      userId: user?.uid,
      email: user?.email
    });
    
    if (!user) {
      throw new Error('User must be authenticated to save sessions');
    }

    // Wait for auth state to be stable
    await new Promise(resolve => setTimeout(resolve, 100));
    
    console.log('Creating user document for:', user.uid);
    
    // Ensure user document exists first
    await ensureUserDocumentExists(user.uid);

    // Add user ID and timestamp
    const sessionData = {
      ...session,
      userId: user.uid,
      createdAt: new Date().toISOString(),
    };

    // Save to Firestore under users/{userId}/sessions
    console.log('Saving session to path:', `users/${user.uid}/sessions`);
    const userSessionsRef = collection(db, USERS_COLLECTION, user.uid, SESSIONS_SUBCOLLECTION);
    const docRef = await addDoc(userSessionsRef, sessionData);
    console.log('Session saved successfully with ID:', docRef.id);
    
    // Update user's total hours and session count
    await updateUserStats(user.uid);
    
    return docRef.id;
  } catch (error) {
    console.error('Error saving volunteer session to Firebase:', error);
    throw error; // Don't fall back to local storage - maintain user isolation
  }
};

// Load volunteer sessions from Firebase
export const loadVolunteerSessions = async (): Promise<VolunteerSession[]> => {
  try {
    const user = auth.currentUser;
    console.log('Loading sessions for user:', user?.uid || 'Not authenticated');
    
    if (!user) {
      console.log('No authenticated user - returning empty array');
      return [];
    }

    // Query Firestore for user's sessions under users/{userId}/sessions
    console.log('Querying sessions from path:', `users/${user.uid}/sessions`);
    const userSessionsRef = collection(db, USERS_COLLECTION, user.uid, SESSIONS_SUBCOLLECTION);
    const q = query(userSessionsRef);

    const querySnapshot = await getDocs(q);
    const sessions: VolunteerSession[] = [];

    querySnapshot.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ...doc.data()
      } as VolunteerSession);
    });

    console.log(`Loaded ${sessions.length} sessions for user ${user.uid}`);

    // Sort by createdAt descending (newest first) in memory
    sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return sessions;
  } catch (error) {
    console.error('Error loading sessions from Firebase:', error);
    throw error; // Don't fall back to local storage - maintain user isolation
  }
};

// Update volunteer session in Firebase
export const updateVolunteerSession = async (sessionId: string, updates: Partial<VolunteerSession>): Promise<void> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be authenticated to update sessions');
    }

    const sessionRef = doc(db, USERS_COLLECTION, user.uid, SESSIONS_SUBCOLLECTION, sessionId);
    await updateDoc(sessionRef, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });

    // No local storage updates - Firebase only for user isolation
    
  } catch (error) {
    console.error('Error updating volunteer session:', error);
    throw error;
  }
};

// Delete volunteer session from Firebase
export const deleteVolunteerSession = async (sessionId: string): Promise<void> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be authenticated to delete sessions');
    }

    await deleteDoc(doc(db, USERS_COLLECTION, user.uid, SESSIONS_SUBCOLLECTION, sessionId));

    // Update user's total hours and session count
    await updateUserStats(user.uid);

    // No local storage updates - Firebase only for user isolation
    
  } catch (error) {
    console.error('Error deleting volunteer session:', error);
    throw error;
  }
};

// Sync function removed - Firebase only for user isolation
export const syncLocalSessionsToFirebase = async (): Promise<void> => {
  console.log('Sync not needed - using Firebase only for user isolation');
};

// Local storage helper functions removed for user isolation

// Clear all volunteer sessions for a user
export const clearAllVolunteerSessions = async (): Promise<void> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be authenticated to clear sessions');
    }

    console.log('Starting clear all sessions for user:', user.uid);
    
    // Get all user sessions
    const userSessionsRef = collection(db, USERS_COLLECTION, user.uid, SESSIONS_SUBCOLLECTION);
    const querySnapshot = await getDocs(userSessionsRef);
    
    const sessionCount = querySnapshot.docs.length;
    console.log(`Found ${sessionCount} sessions to delete`);
    
    if (sessionCount === 0) {
      console.log('No sessions to delete');
      return;
    }
    
    // Delete each session in batches to avoid Firebase limits
    const batchSize = 10;
    const batches = [];
    
    for (let i = 0; i < querySnapshot.docs.length; i += batchSize) {
      const batch = querySnapshot.docs.slice(i, i + batchSize);
      const deletePromises = batch.map(doc => deleteDoc(doc.ref));
      batches.push(Promise.all(deletePromises));
    }
    
    // Execute all delete batches
    await Promise.all(batches);
    console.log(`Successfully deleted ${sessionCount} sessions`);
    
    // Reset user stats to zero (ensure user document exists)
    const userDocRef = doc(db, USERS_COLLECTION, user.uid);
    await ensureUserDocumentExists(user.uid);
    
    await updateDoc(userDocRef, {
      totalHours: 0,
      totalSessions: 0,
      updatedAt: new Date().toISOString()
    });
    
    console.log('User stats reset to zero - clear operation complete');
  } catch (error) {
    console.error('Error clearing all sessions:', error);
    throw new Error(`Failed to clear sessions: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Get user statistics
export const getUserStats = async () => {
  const sessions = await loadVolunteerSessions();
  
  const totalHours = sessions.reduce((sum, session) => sum + session.hours, 0);
  const totalSessions = sessions.length;
  const organizationsCount = new Set(sessions.map(s => s.organizationName)).size;
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthHours = sessions
    .filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.getMonth() === currentMonth && sessionDate.getFullYear() === currentYear;
    })
    .reduce((sum, session) => sum + session.hours, 0);

  return {
    totalHours,
    totalSessions,
    organizationsCount,
    thisMonthHours,
  };
};