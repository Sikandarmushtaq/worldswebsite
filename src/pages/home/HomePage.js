import { Link } from 'react-router-dom';
import { useMarketingMotion } from './marketingMotion';

const barHeights = [28, 39, 33, 54, 47, 62, 57, 73, 61, 79, 72, 91, 76, 97, 85, 94];

const contacts = [
  ['JC', 'John Carter', 'Can you confirm my order?'],
  ['ER', 'Emily Reed', 'Thanks! That works.'],
  ['MB', 'Michael Brown', 'Do you have this in stock?'],
  ['SK', 'Sarah Kim', 'Great, please send the link.'],
];

function Btn({ to, children, primary = false }) {
  return (
    <Link to={to} className={`btn${primary ? ' primary' : ''}`}>
      {children}
      {primary ? ' →' : ''}
    </Link>
  );
}

function MockInbox() {
  return (
    <div className="mock">
      <div className="mockbar">
        <span>··· BitChat</span>
        <span>Shared Inbox</span>
      </div>
      <div className="mockbody">
        <div>
          <h3>Messages</h3>
          {contacts.map(([initials, name, preview]) => (
            <div className="conv" key={name}>
              <span className="avatar">{initials}</span>
              <div>
                <b>{name}</b>
                <small>{preview}</small>
              </div>
            </div>
          ))}
        </div>
        <div>
          <h3>John Carter</h3>
          <div className="bubble">Can you confirm my order?</div>
          <div className="bubble out">Yes, your order is confirmed. We&apos;ll send an update soon.</div>
          <div className="bubble">Perfect! Thank you.</div>
          <small>10:18 AM · Delivered</small>
        </div>
      </div>
    </div>
  );
}

function BarPlot() {
  return (
    <>
      <div className="barplot">
        {barHeights.map((height, index) => (
          <i key={index} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="row mini muted" style={{ justifyContent: 'space-between' }}>
        <span>Dec 1</span>
        <span>Dec 5</span>
        <span>Dec 10</span>
      </div>
    </>
  );
}

export default function HomePage() {
  const scope = useMarketingMotion();

  return (
    <main className="wrap" id="main-content" ref={scope}>
      <section className="hero">
        <div>
          <div className="eyebrow">Business SMS workspace</div>
          <h1>
            Customer messaging.
            <em>Built for your whole team.</em>
          </h1>
          <p>One workspace for every conversation. Manage two-way SMS, bulk campaigns, and delivery analytics in one place.</p>
        </div>
        <div className="art ref-art">
          <img src="/homepage/boy.png" alt="BitChat workspace illustration" width={640} height={650} decoding="async" />
        </div>
      </section>

      <section className="block" id="section-features">
        <h2>One workspace for every conversation.</h2>
        <p>Manage two-way SMS, bulk campaigns, and delivery analytics in one place.</p>
        <div className="features">
          {[
            ['▱', 'Shared Inbox', 'Team SMS replies'],
            ['➤', 'Bulk SMS', 'Scheduled sends'],
            ['▧', 'Templates', 'Reusable replies'],
            ['♙', 'Contacts', 'Opt-in audiences'],
            ['◇', 'Workflows', 'Rule-based triggers'],
            ['▥', 'Analytics', 'Delivery tracking'],
          ].map(([sym, title, sub]) => (
            <div key={title}>
              <span className="symbol">{sym}</span>
              <div>
                <b>{title}</b>
                <br />
                <small>{sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="block split">
        <div>
          <div className="eyebrow">Shared Inbox</div>
          <h2>Give every message a place to land.</h2>
          <p>Bring inbound SMS into one shared inbox where your team can pick up conversations and reply with context.</p>
          <p className="tagline">Two-way SMS · Bulk campaigns · MMS media</p>
          <Btn to="/dashboard/messages" primary>
            Explore Shared Inbox
          </Btn>
        </div>
        <MockInbox />
      </section>

      <section className="block split" id="section-bulk">
        <div className="panel">
          <h2>Campaign activity</h2>
          <div className="notice">Trigger: Order confirmed · Active</div>
          <BarPlot />
          <p>Send SMS from a verified number · Delivery tracked</p>
        </div>
        <div>
          <div className="eyebrow">Bulk SMS</div>
          <h2>Send the right message at the right time.</h2>
          <p>Plan bulk campaigns, schedule follow-ups, and review delivery from the same workspace.</p>
          <br />
          <Btn to="/dashboard" primary>
            View Delivery Analytics
          </Btn>
        </div>
      </section>

      <section className="block">
        <h2>Keep up as customer conversations grow.</h2>
        <div className="grid3" style={{ marginTop: 26 }}>
          {[
            ['Two-way SMS', 'Follow up while it matters.', 'Reply in real time and save your team’s most common answers as reusable templates.', 'Open the shared inbox', '/dashboard/messages'],
            ['Contact management', 'Keep customer context close.', 'Manage opt-in status, contact numbers, and conversation history together.', 'Explore team use cases', '/dashboard/contacts'],
            ['Analytics', 'See what gets delivered.', 'Track SMS volume, delivery rates, and unread conversations as campaigns go out.', 'View the dashboard', '/dashboard'],
          ].map(([tag, title, body, cta, path]) => (
            <div className="panel" key={title}>
              <div className="eyebrow">{tag}</div>
              <h2>{title}</h2>
              <p>{body}</p>
              <br />
              <Btn to={path}>{cta}</Btn>
            </div>
          ))}
        </div>
      </section>

      <section className="block" id="section-solutions">
        <h2>Built for support, sales, and marketing.</h2>
        <div className="grid3" id="section-customers" style={{ marginTop: 26 }}>
          {[
            ['▱', 'Customer Support', 'Answer questions and handle follow-ups from a shared team inbox.'],
            ['↗', 'Outbound Sales', 'Follow up with qualified leads from a verified business number.'],
            ['➤', 'SMS Marketing', 'Reconnect with opted-in customers through scheduled campaigns and offers.'],
          ].map(([sym, title, body]) => (
            <div className="panel" key={title}>
              <span className="symbol">{sym}</span>
              <h3 style={{ marginTop: 18 }}>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="block journey" id="section-journey">
        <div className="eyebrow">From first message to follow-up</div>
        <h2>One number. A complete conversation.</h2>
        <p>See how a customer message moves through your workspace.</p>
        <div className="journey-track">
          <div className="journey-line" aria-hidden="true" />
          <article>
            <span>01</span>
            <h3>Choose a sender</h3>
            <p>Start with an assigned business number and check messaging readiness.</p>
            <Btn to="/dashboard/sender">Sender readiness</Btn>
          </article>
          <article>
            <span>02</span>
            <h3>Start a conversation</h3>
            <p>Send a message and manage replies from the shared inbox.</p>
            <Btn to="/dashboard/messages">Open inbox</Btn>
          </article>
          <article>
            <span>03</span>
            <h3>Review delivery</h3>
            <p>Check delivery status and keep the next follow-up in context.</p>
            <Btn to="/dashboard">View dashboard</Btn>
          </article>
        </div>
      </section>

      <section className="block split credit-story">
        <div>
          <div className="eyebrow">Simple credit-based messaging</div>
          <h2>Know what you have before you send.</h2>
          <p>Keep available SMS credits and sender readiness in view. Review your balance and message status from the workspace.</p>
          <br />
          <Btn to="/dashboard" primary>
            Explore your workspace
          </Btn>
        </div>
        <div className="credit-ticket">
          <small>SMS CREDITS · EXAMPLE</small>
          <strong>1,250</strong>
          <p>Available credits</p>
          <div className="ticket-rule" />
          <span>Business sender</span>
          <b>+1 (320) 301-8050</b>
          <small>Illustrative preview · not a live balance</small>
        </div>
      </section>

      <section className="block" id="section-faq">
        <h2>Common questions</h2>
        {[
          ['Can our team answer replies together?', 'The shared inbox brings inbound SMS together for team replies.'],
          ['Can we reuse campaign messages?', 'Templates are intended for reusable replies.'],
          ['When are SMS credits used?', 'SMS credits are used when you send.'],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <div className="cta">
        <div>
          <h2>Ready to start messaging your customers?</h2>
          <p>Start with a business number and a shared inbox. SMS credits are used when you send.</p>
        </div>
        <Btn to="/signup" primary>
          Create free account
        </Btn>
      </div>
    </main>
  );
}