import { Link } from 'react-router-dom';

const groups = [
  {
    heading: 'Product',
    links: [
      ['Shared Inbox', '/#section-features'],
      ['Bulk SMS', '/#section-bulk'],
      ['Solutions', '/#section-solutions'],
    ],
  },
  {
    heading: 'Platform',
    links: [
      ['Overview', '/dashboard'],
      ['Messages', '/dashboard/messages'],
      ['Customers', '/#section-customers'],
    ],
  },
  {
    heading: 'Trust',
    links: [
      ['Privacy Policy', '/privacy'],
      ['Terms of Use', '/terms'],
      ['Common questions', '/#section-faq'],
    ],
  },
  {
    heading: 'Account',
    links: [
      ['Log in', '/login'],
      ['Sign up', '/signup'],
      ['Admin sign in', '/admin/login'],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="footer wrap">
      <div>
        <Link to="/" className="logo" aria-label="BitChat home">
          <span className="mark">···</span>
          BitChat
        </Link>
        <p style={{ marginTop: 12 }}>A business SMS workspace for campaigns, customer replies, and delivery tracking.</p>
        <small>© {new Date().getFullYear()} BitChat.</small>
      </div>
      {groups.map(({ heading, links }) => (
        <div key={heading}>
          <b>{heading}</b>
          {links.map(([label, to]) => (
            <Link key={label} to={to}>
              {label}
            </Link>
          ))}
        </div>
      ))}
    </footer>
  );
}