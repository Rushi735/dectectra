import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  OAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut as firebaseSignOut
} from "firebase/auth";

// TODO: Replace with your actual Firebase configuration
// You can find this in your Firebase Console -> Project Settings -> General
const firebaseConfig = {
  apiKey: "AIzaSyD1vuyB43U7-4Hlq1cbB_ZTTAss30HlKc4",
  authDomain: "abcd-dc428.firebaseapp.com",
  projectId: "abcd-dc428",
  storageBucket: "abcd-dc428.firebasestorage.app",
  messagingSenderId: "845397248814",
  appId: "1:845397248814:web:6245442efde68faefc48bf",
  measurementId: "G-38YR5XHLW1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();
// Microsoft provider
export const microsoftProvider = new OAuthProvider('microsoft.com');

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { success: true, user: result.user };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

export const signInWithGithub = async () => {
  try {
    const result = await signInWithPopup(auth, githubProvider);
    return { success: true, user: result.user };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

export const signInWithMicrosoft = async () => {
  try {
    const result = await signInWithPopup(auth, microsoftProvider);
    return { success: true, user: result.user };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

export const logout = async () => {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

export const requestPasswordReset = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};
