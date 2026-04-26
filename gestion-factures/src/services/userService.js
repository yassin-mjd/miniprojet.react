import { ref, set, get, update } from "firebase/database";
import { database } from "./firebase";

// Create or update user profile in Firebase
export const createUserProfile = async (userId, userData) => {
  try {
    const userRef = ref(database, `users/${userId}`);
    await set(userRef, {
      email: userData.email,
      displayName: userData.displayName || "",
      role: userData.role || "user", // "admin" or "user"
      createdAt: new Date().toISOString(),
      ...userData,
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get user profile
export const getUserProfile = async (userId) => {
  try {
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      return { success: true, user: snapshot.val() };
    } else {
      return { success: false, error: "User profile not found" };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update user role (admin only)
export const updateUserRole = async (userId, role) => {
  try {
    const userRef = ref(database, `users/${userId}`);
    await update(userRef, { role });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get all users
export const getAllUsers = async () => {
  try {
    const usersRef = ref(database, "users");
    const snapshot = await get(usersRef);
    if (snapshot.exists()) {
      return { success: true, users: snapshot.val() };
    } else {
      return { success: true, users: {} };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};
