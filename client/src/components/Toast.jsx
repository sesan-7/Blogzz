import React, { useEffect } from 'react';
import { CheckCircle, AlertTriangle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000); // Auto close after 4 seconds

    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl glassmorphism border transition-all duration-300 transform translate-y-0 animate-bounce-short ${
      isSuccess 
        ? 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20' 
        : 'border-rose-500/30 text-rose-400 bg-rose-950/20'
    }`}>
      {isSuccess ? (
        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
      ) : (
        <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
      )}
      
      <span className="text-sm font-medium pr-2 text-gray-200">{message}</span>
      
      <button 
        onClick={onClose}
        className="text-gray-400 hover:text-white transition-colors duration-150 p-0.5 rounded-lg hover:bg-white/10"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
