import React, { createContext, useContext, useState, useEffect } from "react";
import { onAuthStateChange } from "../services/authservice";
import { getUserProfile } from "../services/userService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      try {
        if (user) {
          setCurrentUser(user);
          // Fetch user profile to get role
          const profileResult = await getUserProfile(user.uid);
          if (profileResult.success) {
            setUserRole(profileResult.user.role || "user");
          } else {
            // Default role if profile doesn't exist
            setUserRole("user");
          }
        } else {
          setCurrentUser(null);
          setUserRole(null);
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userRole,
        loading,
        error,
        isAdmin: userRole === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
