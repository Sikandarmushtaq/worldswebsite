import { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { profileInitials, readWorkspaceSettings, saveWorkspaceSettings } from './workspaceSettings';
import WorkflowDialog from './WorkflowDialog';

const timezones = ['America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'Europe/London', 'Asia/Karachi', 'UTC'];

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => readWorkspaceSettings().profile);
  const [error, setError] = useState('');
  const [security, setSecurity] = useState(false);

  function update(changes) {
    setProfile((current) => ({ ...current, ...changes }));
  }

  function upload(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Choose a PNG or JPG under 2 MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => update({ photo: reader.result });
    reader.onerror = () => setError('The profile photo could not be read.');
    reader.readAsDataURL(file);
  }

  function submit(event) {
    event.preventDefault();
    if (!profile.name.trim()) { setError('Enter your full name.'); return; }
    try {
      saveWorkspaceSettings({ profile: { ...profile, name: profile.name.trim() } });
      navigate('/dashboard/settings');
    } catch {
      setError('This browser could not save your profile.');
    }
  }

  return (
    <form className="workspace-page workflow-record-page" aria-labelledby="profile-title" onSubmit={submit}>
      <Link to="/dashboard/settings" className="workspace-back"><ArrowLeft size={15} /> Back to Settings</Link>
      <header className="workspace-heading"><div><h1 className="page-title" id="profile-title">Edit Profile</h1><p className="page-sub">Update your personal details, notification preferences, and account security.</p></div>
        <div className="workspace-actions"><Link className="btn-outline" to="/dashboard/settings">Cancel</Link><button type="submit" className="btn-primary">Save Changes</button></div></header>
      <div className="campaign-columns">
        <section className="workspace-panel workflow-panel">
          <div className="profile-photo-row">
            {profile.photo ? <img className="workflow-avatar" src={profile.photo} alt="" /> : <span className="workflow-avatar">{profileInitials(profile.name)}</span>}
            <div><h2>Profile Photo</h2><p className="page-sub">PNG or JPG up to 2 MB</p></div>
            <div className="workspace-actions"><label className="workflow-upload">Upload Photo<input type="file" accept="image/png,image/jpeg" aria-label="Upload profile photo" onChange={upload} /></label>
              <button type="button" className="btn-outline" onClick={() => { update({ photo: '' }); setError(''); }} disabled={!profile.photo}>Remove</button></div>
          </div>
          <div className="workflow-field-grid">
            <label>Full Name<input required autoComplete="name" value={profile.name} onChange={(event) => update({ name: event.target.value })} /></label>
            <label>Workspace Role<input value={profile.role} readOnly /></label>
            <label>Email Address<input required type="email" autoComplete="email" value={profile.email} onChange={(event) => update({ email: event.target.value })} /></label>
            <label>Mobile Number<input type="tel" autoComplete="tel" value={profile.phone} onChange={(event) => update({ phone: event.target.value })} /></label>
            <label className="workflow-span">Timezone<select value={profile.timezone} onChange={(event) => update({ timezone: event.target.value })}>{timezones.map((zone) => <option key={zone}>{zone}</option>)}</select></label>
          </div>
          {error && <p className="dashboard-form-error" role="alert">{error}</p>}
        </section>
        <div className="campaign-stack">
          <section className="workspace-panel workflow-panel"><div className="workflow-panel-heading"><h2><ShieldCheck size={16} /> Account Security</h2><span className="workspace-pill" data-tone="soft">Preview</span></div>
            <div className="settings-credit-row"><div><strong>SMS Two-Factor Auth</strong><small>{profile.phone || 'No mobile number added'}</small></div><span className="workspace-pill">Offline</span></div>
            <button type="button" className="btn-outline full" onClick={() => setSecurity(true)}>Change Password</button>
          </section>
          <section className="workspace-panel workflow-panel"><h2>Notifications</h2>
            <label className="workflow-check"><input type="checkbox" checked={profile.replies} onChange={(event) => update({ replies: event.target.checked })} /><span>Inbound SMS reply alerts<small>Notify me when contacts reply.</small></span></label>
            <label className="workflow-check"><input type="checkbox" checked={profile.digest} onChange={(event) => update({ digest: event.target.checked })} /><span>Daily campaign digest<small>Summary of delivered and failed sends.</small></span></label>
          </section>
        </div>
      </div>
      {security && <WorkflowDialog title="Change Password" onClose={() => setSecurity(false)} className="modal-card dashboard-dialog">
        {(closeButton) => <><header className="modal-head"><h2>Change Password</h2>{closeButton}</header><div className="modal-body"><p>Password changes are unavailable in this preview.</p></div></>}
      </WorkflowDialog>}
    </form>
  );
}
