import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD7HfgcMdSDX-8VpLkuZfkvcOcdShB1Huc",
  authDomain: "spotback-88063.firebaseapp.com",
  projectId: "spotback-88063",
  storageBucket: "spotback-88063.firebasestorage.app",
  messagingSenderId: "606466961144",
  appId: "1:606466961144:web:3cbda94e8f186ba2d7d50d",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);