
import React from 'react';
import { CheckCircle2, AlertCircle, XCircle, X } from 'lucide-react';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning';
}

interface ToasterProps {
  toasts: Toast[];
}

export const Toaster: React.FC<ToasterProps> = ({ toasts }) => {
  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-4 w-80">
      {toasts.map((toast) => (
        <div 
          key={toast.id}
          className={`p-4 rounded-xl shadow-2xl flex items-start gap-3 animate-in slide-in-from-right-full border-l-4 transition-all duration-300 bg-white ${
            toast.type === 'success' ? 'border-green-500' : 
            toast.type === 'error' ? 'border-red-500' : 
            'border-amber-500'
          }`}
        >
          <div className={`mt-0.5 ${
            toast.type === 'success' ? 'text-green-500' : 
            toast.type === 'error' ? 'text-red-500' : 
            'text-amber-500'
          }`}>
            {toast.type === 'success' && <CheckCircle2 size={20} />}
            {toast.type === 'error' && <XCircle size={20} />}
            {toast.type === 'warning' && <AlertCircle size={20} />}
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-800">{toast.message}</p>
          </div>
          <button className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
