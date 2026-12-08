import { Moon, Sun } from 'lucide-react';

export default function ThemeSwitch({ isDark, onToggle }) {
  const Icon = isDark ? Moon : Sun;

  return (
    <button type="button" className="theme-switch" role="switch" aria-checked={isDark} aria-label="Dark mode" onClick={onToggle}>
      <span className="theme-switch-shell" aria-hidden="true">
        <span className="theme-switch-track" />
        <span className="theme-switch-thumb"><Icon size={15} strokeWidth={2.25} /></span>
      </span>
    </button>
  );
}
