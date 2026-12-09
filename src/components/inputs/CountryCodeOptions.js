import { getCountries, getCountryCallingCode } from 'libphonenumber-js/min';

const regionNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
const countries = getCountries().map((code) => ({
  code,
  name: regionNames?.of(code) || code,
  callingCode: getCountryCallingCode(code),
})).sort((a, b) => a.name.localeCompare(b.name));
const countriesByCode = new Map(countries.map((country) => [country.code, country]));

export default function CountryCodeOptions({ allowedCodes }) {
  const options = allowedCodes ? allowedCodes.map((code) => countriesByCode.get(code) ?? { code, name: code }) : countries;
  return options.map(({ code, name, callingCode }) => (
    <option key={code} value={code}>{callingCode ? `+${callingCode} ${name}` : name}</option>
  ));
}
