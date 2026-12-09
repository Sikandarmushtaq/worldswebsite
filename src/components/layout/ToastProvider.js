import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import './toast.css';

const ToastContext = createContext(null);

export function Toast({ item, dismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(item.id), item.type === 'error' ? 8000 : 5000);
    return () => window.clearTimeout(timer);
  }, [dismiss, item.id, item.type]);
  const Icon = item.type === 'error' ? CircleAlert : CircleCheck;
  return <div className="app-toast" data-toast-type={item.type} role={item.type === 'error' ? 'alert' : 'status'}>
    <Icon size={18} aria-hidden="true" /><span>{item.message}</span>
    <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}><X size={16} aria-hidden="true" /></button>
  </div>;
}

export function ToastProvider({ children }) {
  const nextId = useRef(0);
  const [items, setItems] = useState([]);
  const dismiss = useCallback((id) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const notify = useCallback((message, type = 'success') => {
    if (!message) return;
    const id = ++nextId.current;
    setItems((current) => [...current.filter((item) => item.message !== message).slice(-3), { id, message, type }]);
  }, []);

  return <ToastContext.Provider value={notify}>
    {children}
    <div className="app-toasts" aria-label="Notifications">{items.map((item) => <Toast key={item.id} item={item} dismiss={dismiss} />)}</div>
  </ToastContext.Provider>;
}

export function useToast() { return useContext(ToastContext); }
