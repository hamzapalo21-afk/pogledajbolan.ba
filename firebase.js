import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB2Eoi8IS_14Je9YJG_bUtODnIGlccUrag",
  authDomain: "pogledajbolan.firebaseapp.com",
  projectId: "pogledajbolan",
  storageBucket: "pogledajbolan.firebasestorage.app",
  messagingSenderId: "50480546586",
  appId: "1:50480546586:web:32e2bc86411c7f7821a2a3",
  measurementId: "G-3XFKSZPM13"
};
export const db = getFirestore(initializeApp(firebaseConfig));
