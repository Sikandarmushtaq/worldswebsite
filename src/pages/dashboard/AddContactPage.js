import { useState } from 'react';
import { ArrowLeft, FileUp, UserRoundPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { contactLists, contactPhoneKey, readContacts, saveContacts, validateContact } from './workspaceContacts';

export default function AddContactPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (!fields.first.trim() || !fields.last.trim()) throw new Error('Enter a first and last name.');
      const contact = validateContact({ ...fields, name: `${fields.first.trim()} ${fields.last.trim()}`, status: fields.consent ? 'Subscribed' : 'Pending Consent' });
      const contacts = readContacts();
      if (contacts.some(({ phone }) => contactPhoneKey(phone) === contactPhoneKey(contact.phone))) throw new Error('That phone number is already in Contacts.');
      saveContacts([...contacts, contact]);
      navigate('/dashboard/contacts', { state: { contactAdded: true } });
    } catch (failure) {
      setError(failure.name === 'QuotaExceededError' ? 'This browser could not save the contact.' : failure.message);
    }
  }

  return (
    <form className="workspace-page workflow-record-page" aria-labelledby="add-contact-title" onSubmit={submit}>
      <Link className="workspace-back" to="/dashboard/contacts"><ArrowLeft size={15} /> Back to Contacts</Link>
      <header className="workspace-heading"><div><h1 className="page-title" id="add-contact-title">Add New Contact</h1><p className="page-sub">Create an SMS subscriber profile, assign a recipient list, and record opt-in consent.</p></div>
        <div className="workspace-actions"><Link className="btn-outline" to="/dashboard/contacts">Cancel</Link><button className="btn-primary" type="submit"><UserRoundPlus size={16} /> Save Contact</button></div>
      </header>
      <div className="campaign-columns">
        <section className="workspace-panel workflow-panel"><h2>Contact Information</h2>
          <div className="workflow-field-grid">
            <label>First Name <input name="first" autoComplete="given-name" placeholder="Jordan" required maxLength={60} /></label>
            <label>Last Name <input name="last" autoComplete="family-name" placeholder="Alvarez" required maxLength={60} /></label>
            <label className="workflow-span">Mobile Phone Number <input name="phone" type="tel" autoComplete="tel" placeholder="+1 (415) 782-4091" required /><small>Include the country code for reliable delivery.</small></label>
            <label>Email Address <input name="email" type="email" autoComplete="email" placeholder="jordan@example.com" /></label>
            <label>Company <input name="company" autoComplete="organization" placeholder="Northstar Retail" /></label>
            <label>Recipient List <select name="list">{contactLists.map((list) => <option key={list}>{list}</option>)}</select></label>
            <label>Tags <input name="tags" placeholder="VIP, Loyalty" /></label>
          </div>
          <label className="workflow-check"><input type="checkbox" name="consent" /> This contact has opted in to SMS.</label>
          {error && <p className="dashboard-form-error" role="alert">{error}</p>}
        </section>
        <aside className="workspace-panel workflow-panel import-contact-panel">
          <div><FileUp size={20} /><div><h2>Adding multiple contacts?</h2><p className="page-sub">Import a CSV with phone numbers and consent status.</p></div></div>
          <Link to="/dashboard/contacts" state={{ importCsv: true }} className="btn-outline full">Import via CSV Instead</Link>
        </aside>
      </div>
    </form>
  );
}
