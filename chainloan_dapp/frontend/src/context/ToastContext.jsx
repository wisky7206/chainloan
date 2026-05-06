import React, { createContext, useState, useCallback, useContext } from 'react';
import { CheckCircle2, AlertCircle, Loader2, ExternalLink } from 'lucide-react';

export const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success", duration = 5000, hash = null) => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type, hash }]);

    if (duration > 0 && type !== 'loading') {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, []);

  const updateToast = useCallback((id, message, type, hash = null) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, message, type, hash: hash || t.hash } : t))
    );
    if (type !== 'loading') {
      setTimeout(() => {
        removeToast(id);
      }, 5000);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, updateToast, removeToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 p-4 min-w-[300px] border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
              t.type === 'success' ? 'bg-green-100 text-green-900 border-green-600' :
              t.type === 'error' ? 'bg-red-100 text-red-900 border-red-600' :
              'bg-blue-100 text-blue-900 border-blue-600'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 size={20} className="text-green-600 shrink-0" />}
            {t.type === 'error' && <AlertCircle size={20} className="text-red-600 shrink-0" />}
            {t.type === 'loading' && <Loader2 size={20} className="animate-spin text-blue-600 shrink-0" />}
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm">{t.message}</span>
              {t.hash && (
                <a 
                  href={`https://sepolia.etherscan.io/tx/${t.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold underline flex items-center gap-1 mt-1 hover:text-blue-700 transition-colors"
                >
                  View on Etherscan <ExternalLink size={12} />
                </a>
              )}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="ml-auto text-black hover:bg-black/10 rounded-full p-1 transition-colors self-start shrink-0"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
