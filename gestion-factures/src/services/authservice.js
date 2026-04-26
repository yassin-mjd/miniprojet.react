import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "./firebase";
import { createUserProfile } from "./userService";

// Register a new user
export const registerUser = async (email, password, displayName = "") => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Update user profile with display name if provided
    if (displayName) {
      await updateProfile(user, {
        displayName: displayName,
      });
    }

    // Create user profile in Firebase with role
    await createUserProfile(user.uid, {
      email: user.email,
      displayName: displayName || user.displayName,
      role: "user", // Default role for new users
    });

    return { success: true, user };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      errorCode: error.code,
    };
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return { success: true, user: userCredential.user };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      errorCode: error.code,
    };
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get current user
export const getCurrentUser = () => {
  return auth.currentUser;
};

// Get user auth state
export const onAuthStateChange = (callback) => {
  return auth.onAuthStateChanged(callback);
};
