// ProtectedRoute component for role-based access control
import React, { useEffect } from 'react';
import authService from '../services/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole: 'HR' | 'EMPLOYEE';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRole }) => {
  useEffect(() => {
    // Check if authenticated
    if (!authService.isAuthenticated()) {
      window.location.href = '/';
      return;
    }

    // Check if role matches
    const userRole = authService.getUserRole();
    if (userRole !== allowedRole) {
      alert(`Access denied. This portal is for ${allowedRole} users only.`);
      authService.logout();
      return;
    }

    // Check if password change required
    if (authService.requiresPasswordChange()) {
      // Show password change modal/page
      alert('Please change your password');
    }
  }, [allowedRole]);

  return <>{children}</>;
};

export default ProtectedRoute;
