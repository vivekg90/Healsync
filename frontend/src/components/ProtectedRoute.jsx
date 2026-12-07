import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

export default function ProtectedRoute({ children, allowedRoles }) {
  const stored = localStorage.getItem('user');
  if (!stored) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(stored);
    if (!user?.token) {
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }

    const decoded = jwtDecode(user.token);
    if (decoded.exp && decoded.exp < Date.now() / 1000) {
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      if (user.role === 'ADMIN') return <Navigate to="/admin-home" replace />;
      if (user.role === 'DOCTOR') return <Navigate to="/doctor-home" replace />;
      return <Navigate to="/patient-home" replace />;
    }

    return children;
  } catch {
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }
}