import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Component for protecting routes based on authentication and roles
const ProtectedRoute = () => {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();
  
  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[--dark-bg-primary]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-700"></div>
      </div>
    );
  }
  
  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Special handling for data-management route - only officials can access
  if (location.pathname === "/data-management" && role !== "official") {
    return <Navigate to="/law-enforcement-dashboard" replace />;
  }
  
  // User is authenticated and passes the role check
  return <Outlet />;
};

export default ProtectedRoute;
