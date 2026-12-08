import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';

import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import DeveloperSplash from './components/DeveloperSplash';

import LandingPage from './pages/LandingPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import HospitalDetailPage from './pages/HospitalDetailPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminHome from './pages/AdminHome';
import DoctorHome from './pages/DoctorHome';
import PatientHome from './pages/PatientHome';

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    if (!stored) return null;
    try {
      const parsed = JSON.parse(stored);
      if (!parsed?.token) return null;
      const decoded = jwtDecode(parsed.token);
      if (decoded.exp && decoded.exp < Date.now() / 1000) {
        localStorage.removeItem('user');
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });

  useEffect(() => {
    const syncUser = () => {
      const stored = localStorage.getItem('user');
      setUser(stored ? JSON.parse(stored) : null);
    };
    window.addEventListener('storage', syncUser);
    return () => window.removeEventListener('storage', syncUser);
  }, []);

  return (
    <Router>
      <DeveloperSplash />
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Header user={user} setUser={setUser} />

        <main className="flex-grow">
          <Routes>
            {/* Public Discovery & Auth Routes */}
            <Route path="/" element={<LandingPage user={user} />} />
            <Route path="/doctors/:id" element={<DoctorProfilePage user={user} />} />
            <Route path="/hospitals/:id" element={<HospitalDetailPage />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/register" element={<Register />} />

            {/* Role-Protected Dashboards */}
            <Route
              path="/patient-home"
              element={
                <ProtectedRoute allowedRoles={['PATIENT', 'ADMIN']}>
                  <PatientHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-home"
              element={
                <ProtectedRoute allowedRoles={['DOCTOR', 'ADMIN']}>
                  <DoctorHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-home"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminHome />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
        <ToastContainer position="bottom-right" autoClose={3000} />
      </div>
    </Router>
  );
}