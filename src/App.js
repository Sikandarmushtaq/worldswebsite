import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './providers/auth/AuthProvider';
import { ToastProvider } from './components/layout/ToastProvider';
import AppRoutes from './routes/AppRoutes';
import './styles/glass.css';
import './styles/reference.css';
import './styles/dashboard-reference.css';
import './styles/auth-reference.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="glass-theme concept-2" data-theme="light">
        <ToastProvider><AuthProvider><AppRoutes /></AuthProvider></ToastProvider>
      </div>
    </BrowserRouter>
  );
}
