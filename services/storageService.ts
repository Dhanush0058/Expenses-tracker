import { auth, db } from './firebase'; 
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut, 
    updateProfile, 
    onAuthStateChanged,
    User as FirebaseUser 
} from 'firebase/auth';
import { 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    doc, 
    updateDoc, 
    deleteDoc, 
    writeBatch
} from 'firebase/firestore';
import { Transaction, User } from '../types';

export const StorageService = {
  // --- Auth Methods ---

  getSession: async (): Promise<User | null> => {
    if (!auth) return null;
    
    return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth!, (user) => {
            unsubscribe();
            if (user) {
                resolve(mapFirebaseUser(user));
            } else {
                resolve(null);
            }
        });
    });
  },

  login: async (email: string, password: string): Promise<{ user: User | null, error: string | null }> => {
    if (!auth) return { user: null, error: "Firebase not initialized" };
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { user: mapFirebaseUser(userCredential.user), error: null };
    } catch (e: any) {
      return { user: null, error: e.message || 'Login failed' };
    }
  },

  register: async (email: string, password: string, username: string): Promise<{ user: User | null, error: string | null }> => {
    if (!auth) return { user: null, error: "Firebase not initialized" };
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name with username
      await updateProfile(userCredential.user, {
          displayName: username
      });

      // Return user with updated name
      const updatedUser = { 
          ...mapFirebaseUser(userCredential.user), 
          username: username 
      };
      
      return { user: updatedUser, error: null };
    } catch (e: any) {
      return { user: null, error: e.message || 'Registration failed' };
    }
  },

  logout: async (): Promise<void> => {
    if (!auth) return;
    await signOut(auth);
  },

  // --- Data Methods (Firestore) ---

  getTransactions: async (userId: string): Promise<Transaction[]> => {
    if (!db) throw new Error("Database not initialized");

    try {
        const q = query(
            collection(db, "transactions"),
            where("user_id", "==", userId)
        );

        const querySnapshot = await getDocs(q);
        const transactions: Transaction[] = [];
        
        querySnapshot.forEach((doc) => {
            transactions.push({ id: doc.id, ...doc.data() } as Transaction);
        });

        // Client-side sort
        return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (error: any) {
        console.error("StorageService.getTransactions Error:", error);
        if (error.code === 'permission-denied') {
            console.warn("Permission denied. Ensure Firestore Rules allow access.");
        }
        throw error;
    }
  },

  addTransaction: async (transaction: Transaction, userId: string): Promise<Transaction[]> => {
    if (!db) throw new Error("Database not initialized");

    const payload = {
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
      note: transaction.note,
      user_id: userId,
      created_at: new Date().toISOString()
    };

    try {
        await addDoc(collection(db, "transactions"), payload);
        return StorageService.getTransactions(userId);
    } catch (error: any) {
        console.error("StorageService.addTransaction Error:", error);
        throw error;
    }
  },

  updateTransaction: async (transaction: Transaction, userId: string): Promise<Transaction[]> => {
    if (!db) throw new Error("Database not initialized");

    const transactionRef = doc(db, "transactions", transaction.id);
    
    await updateDoc(transactionRef, {
        title: transaction.title,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        date: transaction.date,
        note: transaction.note
    });

    return StorageService.getTransactions(userId);
  },

  deleteTransaction: async (id: string, userId: string): Promise<Transaction[]> => {
    if (!db) throw new Error("Database not initialized");

    await deleteDoc(doc(db, "transactions", id));

    return StorageService.getTransactions(userId);
  },

  deleteAllTransactions: async (userId: string): Promise<Transaction[]> => {
    if (!db) throw new Error("Database not initialized");

    const q = query(collection(db, "transactions"), where("user_id", "==", userId));
    const querySnapshot = await getDocs(q);

    // Batch delete
    const batch = writeBatch(db);
    querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
    });

    await batch.commit();

    return [];
  }
};

function mapFirebaseUser(firebaseUser: FirebaseUser): User {
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
  };
}