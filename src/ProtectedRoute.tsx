import React, { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getToken, getRole } from "./auth";

interface ProtectedRouteProps {
  role: "student" | "faculty" | "admin";
  children: ReactNode;
}

const ProtectedRoute = ({ role, children }: ProtectedRouteProps) => {
  const token = getToken();
  const userRole = getRole();

  if (!token) return <Navigate to="/login" replace />;

  // Redirect if user role does not match
  if (userRole !== role) {
    switch (userRole) {
      case "student":
        return <Navigate to="/student-dashboard" replace />;
      case "faculty":
        return <Navigate to="/faculty-dashboard" replace />;
      case "admin":
        return <Navigate to="/admin-dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <>{children}</>; // always returns a React element
};

export default ProtectedRoute;
