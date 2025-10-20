import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ user, children }) {
  if (!user) {
    // User not logged in → redirect to login
    return <Navigate to="/login" replace />;
  }
  return children;
}
