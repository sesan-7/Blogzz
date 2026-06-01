import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Home, ArrowLeft } from 'lucide-react';

const Error404 = () => {
  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 text-center max-w-lg mx-auto space-y-6">
      
      {/* Visual glowing 404 numeral badge */}
      <div className="relative">
        <div className="absolute inset-0 w-full h-full bg-indigo-500/20 rounded-full blur-3xl"></div>
        <h1 className="text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 tracking-wider select-none relative animate-pulse">
          404
        </h1>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white font-heading">Page Not Found</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable. Let's get you back on track.
        </p>
      </div>

      {/* Redirection Links row */}
      <div className="flex items-center justify-center gap-4 pt-4">
        <button 
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold border border-slate-700/80 rounded-xl transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Go Back
        </button>
        <Link
          to="/"
          className="glow-btn inline-flex items-center gap-1.5 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/10 transition-all"
        >
          <Home className="w-3.5 h-3.5" />
          Return Home
        </Link>
      </div>

    </div>
  );
};

export default Error404;
