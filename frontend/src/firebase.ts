import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCPCFOvzZa298oDYsDvCTJOa9k2P3gZJHs",
  authDomain: "gr64-studentkjokkenet.firebaseapp.com",
  projectId: "gr64-studentkjokkenet",
  storageBucket: "gr64-studentkjokkenet.firebasestorage.app",
  messagingSenderId: "82192472348",
  appId: "1:82192472348:web:3f5b73400562f52403c2d9"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
