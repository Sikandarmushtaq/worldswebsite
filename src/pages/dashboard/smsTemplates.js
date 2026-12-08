const storageKey = 'bitchat-sms-templates';

const defaults = [
  { id: 'order-shipped', name: 'Order Shipped Preset', body: 'Hi {{first_name}}, your order #{{order_id}} has shipped via {{carrier}}. Track at {{tracking_url}}. Reply STOP to opt out.', preset: true, type: 'Automated', tag: 'Orders' },
  { id: 'otp-alert', name: '2FA OTP Alert', body: 'Your BitChat verification code is {{otp_code}}. It expires in 10 minutes. Do not share this code with anyone.', preset: true, type: 'Automated', tag: 'Security' },
  { id: 'vip-cutoff', name: 'VIP Holiday Cutoff', body: 'Hi {{first_name}}, our holiday shipping cutoff is Dec 18 at 5 PM. Reply HELP for support or STOP to opt out.', tag: 'Promotions' },
  { id: 'appointment', name: 'Appointment Reminder', body: 'Reminder: Your consultation is scheduled for {{date}} at {{time}}. Reply 1 to confirm or 2 to reschedule.', tag: 'Reminders' },
  { id: 'pickup', name: 'Local Pickup Ready', body: 'Your order #{{order_id}} is ready for pickup. Please bring your photo ID.', tag: 'Orders' },
  { id: 'renewal', name: 'Account Renewal Notice', body: 'Hi {{first_name}}, your annual BitChat workspace plan renews on {{renewal_date}}. Visit your portal to update billing or reply STOP to opt out of SMS reminders. Thank you for being a customer.', tag: 'Reminders' },
].map((template) => ({ format: 'GSM-7', type: 'One-Shot', ...template }));

export const smsFields = [
  ['First Name', '{{first_name}}'], ['Order ID', '{{order_id}}'], ['Carrier', '{{carrier}}'],
  ['Tracking URL', '{{tracking_url}}'], ['Company', '{{company}}'],
];

export const formatOptions = [
  ['GSM-7', 'Plain-Text SMS (160 chars / segment)'],
  ['UCS-2', 'Unicode SMS (70 chars / segment)'],
];

const gsmBasic = new Set(Array.from('@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'));
const gsmExtended = new Set(Array.from('\f^{}\\[~]|€'));

export function smsLength(body, format = 'GSM-7') {
  const unicode = format === 'UCS-2' || Array.from(body).some((char) => !gsmBasic.has(char) && !gsmExtended.has(char));
  const count = unicode ? body.length : Array.from(body).reduce((total, char) => total + (gsmExtended.has(char) ? 2 : 1), 0);
  const limit = unicode ? 70 : 160;
  const segments = count <= limit ? 1 : Math.ceil(count / (unicode ? 67 : 153));
  return { count, limit, segments, format: unicode ? 'UCS-2' : 'GSM-7' };
}

export function readTemplates() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    // The sample library is available even without browser storage.
  }
  return defaults;
}

export function storeTemplate(template) {
  const current = readTemplates();
  const updated = current.some(({ id }) => id === template.id)
    ? current.map((item) => item.id === template.id ? template : item)
    : [template, ...current];
  window.localStorage.setItem(storageKey, JSON.stringify(updated));
  return updated;
}

const previewFields = { first_name: 'Maya', order_id: '48291', carrier: 'Parcel Post', tracking_url: 'example.com/track', company: 'BitChat', otp_code: '482910', date: 'Dec 18', time: '2 PM', renewal_date: 'Jan 15' };
export function renderSmsPreview(body, fields = {}) {
  return body.replace(/\{\{(\w+)\}\}/g, (token, key) => fields[key] ?? previewFields[key] ?? token);
}
