import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AuthMarketingLayout from '../../components/auth/AuthMarketingLayout';

export default function SignupPage() {
  return (
    <AuthMarketingLayout
      title="Request Workspace Access"
      description="Ask your organization owner to create your BitChat account. Use the temporary password they provide to sign in and set your own password."
      actions={<Link to="/login"><ArrowRight size={14} /> Go to Sign In</Link>}
    >
      <Link className="btn-primary reference-auth-submit" to="/login">
        Go to Sign In <ArrowRight size={15} />
      </Link>
    </AuthMarketingLayout>
  );
}