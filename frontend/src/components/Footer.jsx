import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
      <div className="mx-auto max-w-7xl px-4">
        &copy; {new Date().getFullYear()} HealSync Healthcare Platform. Unified Multi-Hospital Appointments &amp; Emergency Dispatch.
      </div>
    </footer>
  );
}