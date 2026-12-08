const storageKey = 'bitchat-contacts';

export const contactLists = ['VIP Customers', 'Order Opt-ins'];

const initialContacts = [
  { name: 'Maya Lin', phone: '+1 (415) 602-1940', list: 'VIP Customers', status: 'Subscribed', lastSms: 'Today, 9:48 AM' },
  { name: 'Devon Brooks', phone: '+1 (312) 489-2215', list: 'Order Opt-ins', status: 'Subscribed', lastSms: 'Yesterday' },
  { name: 'Elena Vance', phone: '+1 (206) 551-8834', list: 'VIP Customers', status: 'Subscribed', lastSms: 'Dec 5' },
  { name: 'Marcus Reed', phone: '+1 (646) 918-0432', list: 'Order Opt-ins', status: 'Opted Out', lastSms: 'Dec 2' },
];

export function readContacts() {
  try {
    const entries = JSON.parse(window.localStorage.getItem(storageKey));
    if (Array.isArray(entries)) return entries;
  } catch {
    // Use the workspace's sample contacts when browser storage is unavailable.
  }
  return initialContacts;
}

export function saveContacts(contacts) {
  window.localStorage.setItem(storageKey, JSON.stringify(contacts));
}

export function contactPhoneKey(phone) {
  return phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
}

export function contactSmsStatus(phone) {
  const key = contactPhoneKey(phone);
  return readContacts().find((contact) => contactPhoneKey(contact.phone) === key)?.status;
}

export function validateContact({ name, phone, list, status, email = '', company = '', tags = '' }) {
  if (!name.trim()) throw new Error('Enter a contact name.');
  if (!/^\+?\d{7,15}$/.test(phone.replace(/[\s().-]/g, ''))) throw new Error('Enter a valid phone number.');
  const normalizedList = contactLists.find((item) => item.toLowerCase() === list.trim().toLowerCase());
  if (!normalizedList) throw new Error('Choose VIP Customers or Order Opt-ins.');
  const normalizedStatus = ['Subscribed', 'Opted Out', 'Pending Consent'].find((item) => item.toLowerCase() === status.trim().toLowerCase());
  if (!normalizedStatus) throw new Error('Status must be Subscribed, Opted Out, or Pending Consent.');
  return { name: name.trim(), phone: phone.trim(), list: normalizedList, status: normalizedStatus, email: email.trim(), company: company.trim(), tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean), lastSms: null };
}

function readCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && (char === ',' || char === '\n')) {
      row.push(cell);
      cell = '';
      if (char === '\n') {
        if (row.some((value) => value.trim())) rows.push(row);
        row = [];
      }
    } else {
      cell += char;
    }
  }

  if (quoted) throw new Error('The CSV includes an unclosed quoted field.');
  if (row.length || cell.trim()) rows.push([...row, cell]);
  return rows;
}

export function parseContactCsv(text) {
  const [headers = [], ...rows] = readCsvRows(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
  const keys = headers.map((header) => header.toLowerCase().replace(/[^a-z]/g, ''));
  const columns = [keys.indexOf('name'), keys.findIndex((key) => key === 'phone' || key === 'phonenumber'), keys.indexOf('list'), keys.indexOf('status')];
  if (columns.includes(-1)) throw new Error('Include Name, Phone Number, List, and Status columns.');
  if (!rows.length) throw new Error('Add at least one contact row to the CSV.');

  return rows.map((row, index) => {
    const [name, phone, list, status] = columns.map((column) => row[column] ?? '');
    try {
      return validateContact({ name, phone, list, status });
    } catch (error) {
      throw new Error(`Contact ${index + 1}: ${error.message}`);
    }
  });
}
