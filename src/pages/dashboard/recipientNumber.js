import { isSupportedCountry, parsePhoneNumberFromString } from 'libphonenumber-js/min';

const e164 = /^\+[1-9]\d{1,14}$/;

function phoneNumber(value, country) {
  const compact = value.replace(/[\s().-]/g, '');
  if (e164.test(compact)) return compact;
  if (country && /^\d+$/.test(compact)) {
    const phone = parsePhoneNumberFromString(compact, { defaultCountry: country, extract: false });
    if (phone?.isPossible()) return phone.number;
  }
  return '';
}

export function normalizeRecipient(value, country = 'PK') {
  const number = phoneNumber(value.trim(), country);
  if (number) return number;
  throw new Error('Enter a complete phone number for the selected country, or include its international country code.');
}

export function normalizePhoneSearch(value, country) {
  const search = value.trim();
  return phoneNumber(search, country) || search;
}

export function phoneSearchCountry(value) {
  return isSupportedCountry(value) ? value : 'PK';
}
