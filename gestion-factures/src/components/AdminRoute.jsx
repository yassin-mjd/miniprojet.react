import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Box, CircularProgress, Alert } from "@mui/material";

const AdminRoute = ({ children }) => {
  const { currentUser, userRole, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">
          Accès refusé. Seuls les administrateurs peuvent accéder à cette page.
        </Alert>
      </Box>
    );
  }

  return children;
};

export default AdminRoute;
