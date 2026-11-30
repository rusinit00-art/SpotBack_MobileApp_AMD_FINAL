import { create } from "zustand";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../config/firebase";

export const useAuthStore = create((set) => ({
  user: null,
  userProfile: null,
  loading: false,
  initializing: true,
  error: null,

  initAuth: () => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const docSnap = await getDoc(doc(db, "users", firebaseUser.uid));
          set({
            user: firebaseUser,
            userProfile: docSnap.exists() ? docSnap.data() : null,
            initializing: false,
          });
        } catch {
          set({ user: firebaseUser, initializing: false });
        }
      } else {
        set({ user: null, userProfile: null, initializing: false });
      }
    });
  },

  register: async (name, email, phone, password) => {
    set({ loading: true, error: null });
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const profile = {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, "users", cred.user.uid), profile);
      set({ user: cred.user, userProfile: profile, loading: false });
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const docSnap = await getDoc(doc(db, "users", cred.user.uid));
      set({
        user: cred.user,
        userProfile: docSnap.exists() ? docSnap.data() : null,
        loading: false,
      });
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  logout: async () => {
    await signOut(auth);
    set({ user: null, userProfile: null });
  },

  clearError: () => set({ error: null }),
}));