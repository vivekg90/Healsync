import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, HeartPulse } from 'lucide-react';
import HealSyncLogo from '../assets/HealSync.png';

export default function Header({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin-home';
    if (user.role === 'DOCTOR') return '/doctor-home';
    return '/patient-home';
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <img src={HealSyncLogo} alt="HealSync" className="h-10 w-10 rounded-lg object-contain" />
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Heal<span className="text-brand-600">Sync</span>
            </span>
            <p className="hidden text-xs text-slate-500 sm:block">
              Multi-Hospital Care &amp; Emergency Network
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/"
            className="hidden text-sm font-medium text-slate-600 transition hover:text-brand-600 md:inline-flex items-center gap-1.5"
          >
            <HeartPulse className="h-4 w-4" /> Find Doctors &amp; Hospitals
          </Link>

          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}