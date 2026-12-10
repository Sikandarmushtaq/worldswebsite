import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCheck, ChevronLeft, SquarePen } from 'lucide-react';
import { apiErrorMessage, apiSuccessMessage } from '../../services/http/client';
import { useToast } from '../../components/layout/ToastProvider';
import CountryCodeOptions from '../../components/inputs/CountryCodeOptions';
import { ActionDialog, ErrorNote, Field, Pager, Resource, Status, formatDate, itemsOf, labelStatus, useResource } from '../admin/adminUi';
import { messagingApi, smsUseCases } from '../../services/dashboard/messaging.api';
import { normalizePhoneSearch, normalizeRecipient, phoneSearchCountry } from './recipientNumber';
import RecipientField from './RecipientField';
import './messages.css';
import '../../styles/dashboard-reference-late.css';

const numberId = (number) => number?.managedPhoneNumberId ?? number?.id;
const messageId = (message) => String(message.messageId ?? message.id);
const conversationId = (thread) => String(thread.conversationId ?? thread.id);
const recipient = (thread) => thread.participantPhoneNumber ?? thread.recipient ?? thread.remotePhoneNumber ?? thread.contactPhoneNumber ?? thread.contactNumber ?? thread.phoneNumber;
const rowsOf = (data) => itemsOf(data?.messages ?? data);

function UseCaseField() {
  return <Field label="Use Case" name="useCase" as="select" required>
    {smsUseCases.map((useCase) => <option key={useCase} value={useCase}>{labelStatus(useCase)}</option>)}
  </Field>;
}

function useIdempotentSend() {
  const retry = useRef(null);
  return useCallback(async (destination, body, send) => {
    const payload = JSON.stringify([destination, body]);
    if (retry.current?.payload !== payload) retry.current = { payload, key: window.crypto.randomUUID() };
    const attempt = retry.current;
    try {
      const result = await send(body, attempt.key);
      if (retry.current === attempt) retry.current = null;
      return result;
    } catch (error) {
      if (retry.current === attempt && error.status >= 400 && error.status < 500 && error.status !== 429) retry.current = null;
      throw error;
    }
  }, []);
}

function MessageDetails({ id, onClose, onChange }) {
  const resource = useResource(useCallback(() => messagingApi.message(id), [id]));
  const item = resource.data?.message ?? resource.data;
  const canCancel = (item?.dispatchStatus ?? item?.status) === 'queued';
  return <ActionDialog title="Message Details" confirm="Cancel Queued SMS" disabled={!canCancel}
    onClose={onClose} onSuccess={onChange} onSubmit={async () => {
      try { return await messagingApi.cancel(id); }
      catch (error) { if (error.status === 409) { resource.reload(); onChange(); } throw error; }
    }}>
    <Resource resource={resource}>{() => <dl className="admin-details">
      <div><dt>Message ID</dt><dd>{id}</dd></div>
      <div><dt>Dispatch</dt><dd><Status value={item.dispatchStatus ?? item.status} /></dd></div>
      <div><dt>Delivery</dt><dd><Status value={item.deliveryStatus} /></dd></div>
      {item.dispatchStatus === 'outcome_unknown' && <div><dt>Next step</dt><dd>Contact support to review the uncertain delivery outcome.</dd></div>}
    </dl>}</Resource>
  </ActionDialog>;
}

const compareMessageIds = (left, right) => {
  const a = messageId(left);
  const b = messageId(right);
  return a.length - b.length || a.localeCompare(b);
};

function Thread({ id, onBack, onChange, senderReady, send }) {
  const notify = useToast();
  const [details, setDetails] = useState(null);
  const [older, setOlder] = useState([]);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [olderEnd, setOlderEnd] = useState(false);
  const [busy, setBusy] = useState(false);
  const thread = useResource(useCallback(() => messagingApi.conversation(id), [id]));
  const history = useResource(useCallback(() => messagingApi.history(id, { limit: 30 }), [id]));
  const top = thread.data?.conversation ?? thread.data;
  const items = [...new Map([...older, ...rowsOf(history.data)].map((item) => [messageId(item), item])).values()].sort(compareMessageIds);
  const through = items.at(-1);
  const replyAllowed = senderReady && top?.replyEligible === true;
  const refresh = () => { history.reload(); thread.reload(); onChange(); };

  async function loadOlder() {
    if (loadingOlder || !items.length) return;
    setLoadingOlder(true);
    try {
      const data = await messagingApi.history(id, { limit: 30, before: messageId(items[0]) });
      const earlier = rowsOf(data);
      setOlder((current) => [...current, ...earlier]);
      setOlderEnd(earlier.length < 30);
    } catch (error) { notify(apiErrorMessage(error), 'error'); }
    finally { setLoadingOlder(false); }
  }

  async function mutate(operation, fallback) {
    if (busy) return;
    setBusy(true);
    try {
      const data = await operation();
      notify(apiSuccessMessage(data, fallback));
      refresh();
      return true;
    } catch (error) { notify(apiErrorMessage(error), 'error'); return false; }
    finally { setBusy(false); }
  }

  async function reply(event) {
    event.preventDefault();
    if (!replyAllowed) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = { text: fields.get('text').trim(), useCase: fields.get('useCase') };
    if (!body.text) return;
    if (await mutate(() => send(id, body, (payload, key) => messagingApi.reply(id, payload, key)), 'SMS queued.')) form.reset();
  }

  return <section className="msg-chat-col" aria-label="SMS conversation">
    <header className="chat-head"><div className="chat-contact">
      <button type="button" className="inbox-back btn-outline" aria-label="Back to inbox" onClick={onBack}><ChevronLeft size={16} /></button>
      <div><h2>{top?.contactName ?? (top && recipient(top)) ?? 'Conversation'}</h2>{top?.contactName && <small>{recipient(top)}</small>}</div>
    </div><div className="chat-actions">
      <button type="button" className="btn-outline" onClick={refresh}>Refresh</button>
      <button type="button" className="btn-outline" disabled={!through || busy} onClick={() => mutate(() => messagingApi.markRead(id, messageId(through)), 'Conversation marked read.')}><CheckCheck size={15} /> Mark Read</button>
    </div></header>
    {thread.error && <ErrorNote error={thread.error} />}
    <div className="chat-body">
      <Resource resource={history}>{() => <>
        {!olderEnd && items.length >= 30 && <button type="button" className="btn-outline" disabled={loadingOlder} onClick={loadOlder}>Load Earlier Messages</button>}
        {!items.length && <p className="inbox-empty">No messages yet.</p>}
        {items.map((item) => {
          const outgoing = item.direction === 'outbound' || item.direction === 'outgoing';
          return <div className={`chat-message${outgoing ? ' outgoing' : ''}`} key={messageId(item)}>
            <div className={`msg-bubble${outgoing ? ' me' : ''}`}>{item.text ?? item.body}</div>
            <div className="bubble-meta">{formatDate(item.createdAt ?? item.receivedAt)}{outgoing && <><Status value={item.dispatchStatus} /><Status value={item.deliveryStatus} /></>}
              <button type="button" className="workspace-link" onClick={() => setDetails(messageId(item))}>Details</button></div>
          </div>;
        })}
      </>}</Resource>
    </div>
    {replyAllowed ? <form className="chat-compose" onSubmit={reply}>
      <textarea name="text" aria-label="Reply" placeholder="Type your SMS reply…" required />
      <div className="compose-foot"><UseCaseField /><button type="submit" className="btn-primary" disabled={busy}>Send SMS</button></div>
    </form> : <div className="chat-compose"><p className="page-sub">{top?.replyIneligibilityReason ? labelStatus(top.replyIneligibilityReason) : 'Replies require a ready, assigned sender number and an eligible conversation.'}</p></div>}
    {details && <MessageDetails id={details} onClose={() => setDetails(null)} onChange={refresh} />}
  </section>;
}

function SenderReadiness({ id, onUpdate }) {
  const resource = useResource(useCallback(() => messagingApi.sender(id), [id]));
  useEffect(() => {
    const data = resource.data;
    const sender = data?.phoneNumber && typeof data.phoneNumber === 'object' ? data.phoneNumber : data?.number ?? data;
    const readiness = data?.readiness ?? sender?.readiness ?? sender;
    onUpdate(readiness?.configurationReady === true && data?.smsSendingEnabled !== false && readiness?.smsSendingEnabled !== false);
    if (resource.error || resource.loading || !data || readiness?.configurationReady === true) return undefined;
    const timer = window.setTimeout(resource.reload, 15000);
    return () => window.clearTimeout(timer);
  }, [onUpdate, resource.data, resource.error, resource.loading, resource.reload]);
  return resource.error ? <ErrorNote error={resource.error} /> : null;
}

export default function LiveMessagesPage() {
  const [params, setParams] = useSearchParams();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [compose, setCompose] = useState(false);
  const [senderReady, setSenderReady] = useState(false);
  const id = params.get('conversation');
  const search = params.get('search') || '';
  const country = phoneSearchCountry(params.get('phoneCountry'));
  const send = useIdempotentSend();
  const numbers = useResource(messagingApi.numbers);
  const sender = itemsOf(numbers.data?.items ?? numbers.data?.numbers ?? numbers.data?.phoneNumbers ?? numbers.data?.assignments ?? numbers.data)[0] ?? numbers.data?.sender ?? numbers.data?.number;
  const senderId = numberId(sender);
  const senderPhone = sender?.phoneNumber ?? sender?.number;
  const conversations = useResource(useCallback(() => messagingApi.conversations({ page, pageSize: 20, search, unreadOnly: unreadOnly || undefined }), [page, search, unreadOnly]));
  const selectConversation = (next) => setParams({
    ...(search && { search }), ...(country !== 'PK' && { phoneCountry: country }), ...(next != null && { conversation: String(next) }),
  });

  return <div className={`msg-layout reference-inbox${id ? ' thread-open' : ''}`}>
    <aside className="msg-list-col" aria-label="Inbox conversations">
      <div className="inbox-head">
        <div className="inbox-heading"><div><h1>Shared Inbox</h1><p className="inbox-tagline">Two-way SMS conversations with your customers.</p></div><button type="button" className="btn-primary" disabled={!(senderReady && senderId)} onClick={() => setCompose(true)}><SquarePen size={14} /> New SMS</button></div>
        <form className="inbox-search phone-search" key={`${search}:${country}`} onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          const form = new FormData(event.currentTarget);
          const selectedCountry = phoneSearchCountry(form.get('phoneCountry'));
          const value = normalizePhoneSearch(form.get('search'), selectedCountry);
          setParams({ ...(value && { search: value }), ...(selectedCountry !== 'PK' && { phoneCountry: selectedCountry }), ...(id && { conversation: id }) });
        }}>
          <select name="phoneCountry" aria-label="Country code for inbox search" defaultValue={country}><CountryCodeOptions /></select>
          <input type="search" name="search" defaultValue={search} aria-label="Search conversations" placeholder="Search conversations…" />
        </form>
        <div className="inbox-tabs" role="group" aria-label="Filter conversations">
          {['All', 'Unread'].map((label) => <button type="button" key={label} aria-pressed={unreadOnly === (label === 'Unread')} onClick={() => { setPage(1); setUnreadOnly(label === 'Unread'); }}>{label}</button>)}
        </div>
      </div>
      <div className="conv-scroll"><Resource resource={conversations}>{(data) => <>
        {!itemsOf(data).length && <p className="inbox-empty">No conversations found.</p>}
        {itemsOf(data).map((item) => <button key={conversationId(item)} type="button" className={`conv-item${conversationId(item) === id ? ' on' : ''}`} onClick={() => selectConversation(conversationId(item))}>
          <span className="conv-meta"><span className="conv-top"><strong>{item.contactName ?? recipient(item) ?? `Conversation ${conversationId(item)}`}</strong></span>
            <small className="conv-excerpt">{item.lastMessagePreview ?? item.lastMessageText ?? item.lastMessage?.text ?? item.preview ?? ''}</small></span>
          {(item.unreadCount > 0 || item.unread === true) && <span className="conv-unread" aria-label="Unread" />}
        </button>)}
        <Pager data={data} page={page} setPage={setPage} />
      </>}</Resource></div>
      <footer className="inbox-foot"><span>{senderPhone ? `From: ${senderPhone}` : 'No sender assigned'}</span><Link className="workspace-link" to="/dashboard/sender">Sender status</Link></footer>
      {senderId && <SenderReadiness key={senderId} id={senderId} onUpdate={setSenderReady} />}
      {numbers.error && <ErrorNote error={numbers.error} />}
    </aside>
    {id ? <Thread key={id} id={id} onBack={() => selectConversation(null)} onChange={conversations.reload} senderReady={Boolean(senderId && senderReady)} send={send} /> :
      <section className="msg-chat-col"><p className="inbox-empty">Select a conversation to read messages and reply.</p></section>}
    {compose && <ActionDialog title="New SMS" confirm="Send SMS" disabled={!senderReady || !senderId}
      onClose={() => setCompose(false)} onSuccess={(data) => {
        const next = data?.conversationId ?? data?.message?.conversationId;
        if (next != null) selectConversation(next);
        conversations.reload();
      }}
      onSubmit={({ to, toCountry, text, useCase }) => {
        const recipientNumber = normalizeRecipient(to, toCountry);
        if (!text.trim()) throw new Error('Enter an SMS message.');
        return send('new', { senderNumberId: senderId, to: recipientNumber, text: text.trim(), useCase }, messagingApi.send);
      }}>
      <Field label="From" value={senderPhone ?? ''} readOnly />
      <RecipientField label="To" name="to" required />
      <Field label="Message" name="text" as="textarea" required />
      <UseCaseField />
    </ActionDialog>}
  </div>;
}
