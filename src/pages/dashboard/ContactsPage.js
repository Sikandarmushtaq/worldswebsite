import { useEffect, useRef, useState } from 'react';
import { FileUp, Plus, X } from 'lucide-react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { contactLists, contactPhoneKey, parseContactCsv, readContacts, saveContacts } from './workspaceContacts';

const filters = ['All Contacts', ...contactLists, 'Opted Out'];
const matches = (contact, filter) => filter === 'All Contacts' || (filter === 'Opted Out' ? contact.status === filter : contact.list === filter);

export default function ContactsPage() {
  const { openNewSms } = useOutletContext();
  const { state } = useLocation();
  const [contacts, setContacts] = useState(readContacts);
  const [filter, setFilter] = useState(filters[0]);
  const [importOpen, setImportOpen] = useState(Boolean(state?.importCsv));
  const [notice, setNotice] = useState(state?.contactAdded ? 'Contact added.' : '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const editor = useRef(null);

  useEffect(() => {
    if (importOpen && !editor.current.open) editor.current.showModal();
  }, [importOpen]);

  function openImport() {
    setError('');
    setImportOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const dialog = editor.current;
    setError('');
    setSaving(true);

    try {
      const incoming = parseContactCsv(await fields.get('file').text());
      if (!dialog.open) return;
      const current = readContacts();
      const knownNumbers = new Set(current.map(({ phone }) => contactPhoneKey(phone)));
      const added = incoming.filter(({ phone }) => {
        const key = contactPhoneKey(phone);
        if (knownNumbers.has(key)) return false;
        knownNumbers.add(key);
        return true;
      });

      const updated = [...current, ...added];
      saveContacts(updated);
      setContacts(updated);
      setFilter(filters[0]);
      const skipped = incoming.length - added.length;
      setNotice(`Imported ${added.length} ${added.length === 1 ? 'contact' : 'contacts'}.${skipped ? ` Skipped ${skipped} duplicate ${skipped === 1 ? 'number' : 'numbers'}.` : ''}`);
      dialog.close();
    } catch (failure) {
      if (dialog.open) setError(failure.name === 'QuotaExceededError' ? 'This browser could not save the contacts.' : failure.message);
    } finally {
      setSaving(false);
    }
  }

  const visible = contacts.filter((contact) => matches(contact, filter));

  return (
    <section className="workspace-page contacts-page" aria-labelledby="contacts-title">
      <header className="workspace-heading">
        <div><h1 id="contacts-title" className="page-title">Contacts</h1><p className="page-sub">Manage SMS subscribers, recipient lists, and carrier opt-out compliance.</p></div>
        <div className="workspace-actions">
          <button type="button" className="btn-outline" onClick={openImport}><FileUp size={16} /> Import CSV</button>
          <Link className="btn-primary" to="/dashboard/contacts/new"><Plus size={16} /> Add Contact</Link>
        </div>
      </header>

      <div className="contact-filters" role="group" aria-label="Filter contacts">
        {filters.map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
            {item} ({contacts.filter((contact) => matches(contact, item)).length.toLocaleString()})
          </button>
        ))}
      </div>
      <p className={notice ? 'workspace-notice' : 'sr-only'} role="status">{notice}</p>
      <div className="workspace-panel contacts-table-wrap" role="region" tabIndex={0} aria-label="Contacts table">
        <table className="contacts-table">
          <caption className="sr-only">SMS contacts</caption>
          <thead><tr>{['Name', 'Phone Number', 'List', 'Status', 'Last SMS', 'Action'].map((item) => <th key={item} scope="col">{item}</th>)}</tr></thead>
          <tbody>
            {visible.map(({ name, phone, list, status, lastSms }) => (
              <tr key={contactPhoneKey(phone)}>
                <th scope="row">{name}</th>
                <td>{phone}</td>
                <td><span className="workspace-pill">{list}</span></td>
                <td><span className="workspace-pill" data-tone={status === 'Subscribed' ? 'lime' : status === 'Opted Out' ? 'stop' : 'soft'}>{status}</span></td>
                <td>{lastSms || '—'}</td>
                <td>{status === 'Subscribed'
                  ? <button type="button" className="workspace-link" aria-label={`Message ${name}`} onClick={() => openNewSms(phone)}>Message →</button>
                  : <small className="s">{status === 'Opted Out' ? 'STOP logged' : 'Awaiting consent'}</small>}</td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={6} className="workspace-empty">No contacts match this filter.</td></tr>}
          </tbody>
        </table>
      </div>

      {importOpen && <dialog className="modal-card dashboard-dialog" aria-labelledby="contact-dialog-title" ref={editor} onClose={() => setImportOpen(false)}>
        <form onSubmit={submit}>
          <header className="modal-head">
            <h2 id="contact-dialog-title">Import CSV</h2>
            <button type="button" className="dashboard-dialog-close" aria-label="Close" onClick={() => editor.current.close()}><X size={20} /></button>
          </header>
          <div className="modal-body">
            <p className="page-sub">Use a CSV with Name, Phone Number, List, and Status columns. Existing numbers are skipped.</p>
            <div className="field"><label htmlFor="contacts-file">CSV file</label><input id="contacts-file" name="file" type="file" accept=".csv,text/csv" required /></div>
            {error && <p className="dashboard-form-error" role="alert">{error}</p>}
          </div>
          <footer className="modal-acts">
            <button type="button" className="btn-outline" onClick={() => editor.current.close()}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>Import contacts</button>
          </footer>
        </form>
      </dialog>}
    </section>
  );
}
