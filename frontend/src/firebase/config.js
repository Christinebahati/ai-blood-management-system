import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDwsRM7crDYsmC7ZhiJGCVZYQt4UTIVYcQ",
  authDomain: "ai-blood-management-system.firebaseapp.com",
  projectId: "ai-blood-management-system",
  storageBucket: "ai-blood-management-system.firebasestorage.app",
  messagingSenderId: "558526185256",
  appId: "1:558526185256:web:c77515af1cae8fcc181a1d",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;