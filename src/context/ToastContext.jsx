import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

const ToastContext = createContext(null);
const ToastActionsContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  return (
    <ToastActionsContext.Provider value={showToast}>
      <ToastContext.Provider value={toastMessage}>
        {children}
      </ToastContext.Provider>
    </ToastActionsContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

export const useShowToast = () => {
  const fn = useContext(ToastActionsContext);
  if (!fn) {
    throw new Error('useShowToast must be used within a ToastProvider');
  }
  return fn;
};
