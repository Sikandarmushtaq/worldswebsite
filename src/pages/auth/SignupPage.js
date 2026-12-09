import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './account-setup.css';

export default function SignupPage() {
  return <main className="auth-page reference-auth">
    <section className="auth-card reference-card login-card">
      <header><h1>Request Workspace Access</h1><p className="sub">Ask your organization owner to create your BitChat account. Use the temporary password they provide to sign in and set your own password.</p></header>
      <Link className="btn-primary signup-submit" to="/login">Go to Sign In <ArrowRight size={15} /></Link>
    </section>
  </main>;
}
