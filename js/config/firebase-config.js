import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyDkIUWG1xRBQRtDpiA3MUDkY1MqNP6L1dk",
  authDomain: "akademia-61eed.firebaseapp.com",
  projectId: "akademia-61eed",
  storageBucket: "akademia-61eed.firebasestorage.app",
  messagingSenderId: "453477788317",
  appId: "1:453477788317:web:1b316a1eb92c79e26f8274",
  measurementId: "G-XVZ25J2BWQ"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
