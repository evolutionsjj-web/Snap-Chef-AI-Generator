
import React, { useState, useEffect } from 'react';
import HomePage from './components/HomePage';
import SnapChef from './components/SnapChef';
import { activatePremium } from './services/subscriptionService';
import { CheckCircle, XCircle } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'tool'>('home');
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get('payment_success') === 'true') {
      activatePremium();
      setNotification({ type: 'success', message: 'Payment successful 🎉 Premium unlocked.' });
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (urlParams.get('payment_canceled') === 'true') {
      setNotification({ type: 'error', message: 'Payment canceled — you can upgrade anytime.' });
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const containerClass = view === 'home' 
    ? "min-h-screen bg-slate-50 transition-all duration-700"
    : "min-h-screen bg-gradient-to-br from-orange-400 via-rose-400 to-amber-300 transition-all duration-700";

  return (
    <div className={containerClass}>
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top-4 duration-300">
          <div className={`px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 font-bold text-sm ${
            notification.type === 'success' 
            ? 'bg-emerald-500 border-emerald-400 text-white' 
            : 'bg-rose-500 border-rose-400 text-white'
          }`}>
            {notification.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            {notification.message}
          </div>
        </div>
      )}

      {view === 'home' ? (
        <HomePage onStart={() => setView('tool')} />
      ) : (
        <SnapChef onBack={() => setView('home')} />
      )}
    </div>
  );
};

export default App;
