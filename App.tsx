
import React, { useState } from 'react';
import HomePage from './components/HomePage';
import SnapChef from './components/SnapChef';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'tool'>('home');

  // Dynamically set background class based on view
  const containerClass = view === 'home' 
    ? "min-h-screen bg-slate-50 transition-all duration-700"
    : "min-h-screen bg-gradient-to-br from-orange-400 via-rose-400 to-amber-300 transition-all duration-700";

  return (
    <div className={containerClass}>
      {view === 'home' ? (
        <HomePage onStart={() => setView('tool')} />
      ) : (
        <SnapChef onBack={() => setView('home')} />
      )}
    </div>
  );
};

export default App;
