import { useState } from 'react';
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import CountryCodeOptions from '../../components/inputs/CountryCodeOptions';
import { Field } from '../admin/adminUi';

function internationalCountry(value) {
  return value?.trim().startsWith('+') ? parsePhoneNumberFromString(value, { extract: false })?.country : undefined;
}

export default function RecipientField({ label = 'Recipient', name = 'recipient', defaultValue, required, readOnly }) {
  const [country, setCountry] = useState(() => internationalCountry(defaultValue) ?? 'PK');

  return <div className="recipient-fields">
    <Field label="Country code" name={`${name}Country`} as="select" value={country} disabled={readOnly}
      onChange={(event) => setCountry(event.target.value)}>
      <CountryCodeOptions />
    </Field>
    <Field label={label} name={name} type="tel" inputMode="tel" autoComplete="tel"
      placeholder={country === 'PK' ? '0300 1234567' : 'Phone number'} defaultValue={defaultValue}
      required={required} readOnly={readOnly} onBlur={(event) => {
        const detected = internationalCountry(event.target.value);
        if (detected) setCountry(detected);
      }} />
  </div>;
}
