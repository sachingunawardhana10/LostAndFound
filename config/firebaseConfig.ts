import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Replace these values with your own Firebase Web App configuration
const firebaseConfig = {
  apiKey: "AIzaSyDkwJAOLYilaAoLFI5a8JJfe0XzPi4xjuM",
  authDomain: "campuslostandfound-d41db.firebaseapp.com",
  projectId: "campuslostandfound-d41db",
  storageBucket: "campuslostandfound-d41db.firebasestorage.app",
  messagingSenderId: "631280823337",
  appId: "1:631280823337:web:bad7c29bc4195274b30038",
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize and export Cloud Firestore Database instance
export const db = getFirestore(app);
