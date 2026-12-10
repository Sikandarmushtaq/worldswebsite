import { useState } from 'react';
import { CircleCheck, Eye, EyeOff } from 'lucide-react';
import { updatePassword } from '../../services/auth/session';
import { validatePassword } from '../../services/auth/passwordRules';

export function PasswordField({ id, label, value, update, current = false }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={current ? 'current-password' : 'new-password'}
          value={value}
          onChange={(event) => update(event.target.value)}
          required
        />
        <button
          type="button"
          className="password-visibility"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

export function passwordGuidance(next) {
  return [
    ['At least 12 characters', [...next].length >= 12],
    ['Uppercase and lowercase letters', /[A-Z]/.test(next) && /[a-z]/.test(next)],
    ['At least one number or symbol', /[\d\W]/.test(next)],
  ];
}

export async function submitLoggedInPasswordChange({ current, next, confirm }) {
  validatePassword(next);
  if (next !== confirm) throw new Error('Passwords must match.');
  if (!current || new TextEncoder().encode(current).length > 72) {
    throw new Error('Enter your current password up to 72 UTF-8 bytes.');
  }
  if (current === next) throw new Error('The new password must differ from your current password.');
  await updatePassword({ currentPassword: current, newPassword: next });
}

export function PasswordStrength({ next }) {
  const guidance = passwordGuidance(next);
  const strength = guidance.filter(([, met]) => met).length;
  return (
    <div className="recovery-strength">
      <div>
        <strong>Password strength</strong>
        <span>{['', 'Fair', 'Good', 'Strong'][strength]}</span>
      </div>
      <div className="recovery-strength-meter" aria-hidden="true">
        {[1, 2, 3].map((level) => (
          <span key={level} data-met={strength >= level} />
        ))}
      </div>
      <ul>
        {guidance.map(([label, met]) => (
          <li key={label} data-met={met}>
            <CircleCheck size={14} aria-hidden="true" /> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}