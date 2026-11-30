import { create } from "zustand";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";

export const usePostStore = create((set, get) => ({
  posts: [],
  loading: false,
  error: null,

  fetchPosts: async () => {
    set({ loading: true, error: null });
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      set({ posts: list, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addPost: async (postData) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, "posts"), {
        ...postData,
        status: "active",
        createdAt: serverTimestamp(),
      });
      await get().fetchPosts();
      set({ loading: false });
      return docRef.id;
    } catch (err) {
      set({ error: err.message, loading: false });
      return null;
    }
  },

  updatePost: async (postId, updatedData) => {
    set({ loading: true, error: null });
    try {
      await updateDoc(doc(db, "posts", postId), updatedData);
      set((state) => ({
        posts: state.posts.map((p) => (p.id === postId ? { ...p, ...updatedData } : p)),
        loading: false,
      }));
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  deletePost: async (postId) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, "posts", postId));
      set((state) => ({
        posts: state.posts.filter((p) => p.id !== postId),
        loading: false,
      }));
      return true;
    } catch (err) {
      set({ error: err.message, loading: false });
      return false;
    }
  },
}));