import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import './account-setup.css';

export default function SetupPage() {
  const { account } = useAuth();
  return <main className="auth-page reference-auth">
    <section className="auth-card reference-card setup-card">
      <header><h1>Your Messaging Workspace</h1><p className="sub">Workspace access is managed by your RelayDesk organization owner.</p></header>
      {account.workspaces?.length ? <ul className="recovery-note">{account.workspaces.map((workspace) => <li key={workspace.id}>{workspace.name} · {workspace.role}</li>)}</ul>
        : <p className="sub">No workspace is assigned to your account yet.</p>}
      <Link className="btn-primary signup-submit" to="/dashboard">Open Dashboard <ArrowRight size={15} /></Link>
    </section>
  </main>;
}
