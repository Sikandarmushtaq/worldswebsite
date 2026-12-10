export default function AuthMarketingLayout({
  title,
  description,
  eyebrow = 'BitChat / Account',
  children,
  actions,
  compact = false,
}) {
  return (
    <main className={`reference-auth-shell${compact ? ' is-compact' : ''}`}>
      {!compact && (
        <div className="reference-auth-art" aria-hidden="true">
          <span className="reference-auth-symbol">···</span>
          <h2>Every conversation, in its place.</h2>
          <p>Shared inbox. Bulk SMS. One business workspace.</p>
          <div className="reference-auth-bubble">New reply from John</div>
          <div className="reference-auth-bubble is-out">Your message is delivered.</div>
        </div>
      )}
      <section className="reference-auth-panel" aria-labelledby="reference-auth-title">
        <div className="reference-auth-eyebrow">{eyebrow}</div>
        <h1 id="reference-auth-title">{title}</h1>
        {description ? <p className="reference-auth-lead">{description}</p> : null}
        <div className="reference-auth-body">{children}</div>
        {actions ? <div className="reference-auth-actions">{actions}</div> : null}
      </section>
    </main>
  );
}