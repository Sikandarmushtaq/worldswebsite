const storageKey = 'bitchat-workspace-settings';

const defaults = {
  credits: 1250,
  autoTopUp: false,
  pendingNumbers: ['+1 (888) 412-0940'],
  profile: { name: 'Maya Lin', role: 'Workspace Owner', email: 'maya@bitchat.io', phone: '+1 (415) 890-3312', timezone: 'America/Los_Angeles', photo: '', replies: true, digest: true },
};

export function readWorkspaceSettings() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return { ...defaults, ...saved, profile: { ...defaults.profile, ...saved?.profile } };
  } catch {
    return defaults;
  }
}

export function saveWorkspaceSettings(changes) {
  const settings = { ...readWorkspaceSettings(), ...changes };
  window.localStorage.setItem(storageKey, JSON.stringify(settings));
  return settings;
}

export function profileInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}
