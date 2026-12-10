import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../providers/auth/AuthProvider';
import AuthMarketingLayout from '../../components/auth/AuthMarketingLayout';

export default function SetupPage() {
  const { account } = useAuth();
  const workspaces = account?.workspaces || [];
  return (
    <AuthMarketingLayout
      title="Your Messaging Workspace"
      description="Workspace access is managed by your RelayDesk organization owner."
      compact
    >
      {workspaces.length ? (
        <ul className="reference-auth-notice">
          {workspaces.map((workspace) => (
            <li key={workspace.id}>{workspace.name} · {workspace.role}</li>
          ))}
        </ul>
      ) : (
        <p className="reference-auth-lead">No workspace is assigned to your account yet.</p>
      )}
      <Link className="btn-primary reference-auth-submit" to="/dashboard">
        Open Dashboard <ArrowRight size={15} />
      </Link>
    </AuthMarketingLayout>
  );
}