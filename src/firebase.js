import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCTGBxYIcLJ950dKOqYvpv64Z_fCI7gCz4",
  authDomain: "windpower-ccd4e.firebaseapp.com",
  projectId: "windpower-ccd4e",
  storageBucket: "windpower-ccd4e.firebasestorage.app",
  messagingSenderId: "816430282516",
  appId: "1:816430282516:web:0b3687aee60ad60480f401",
  measurementId: "G-GYEKP35LJG"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();