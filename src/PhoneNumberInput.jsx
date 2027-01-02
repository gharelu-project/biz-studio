import React from 'react';

export function PhoneNumberInput({ countryCode, onCountryCodeChange, number, onNumberChange, id }) {
  return <div className="phone-fields">
    <label>Country code<input aria-label="Country code" type="tel" inputMode="tel" value={countryCode} onChange={event => onCountryCodeChange(event.target.value)} pattern="\+[1-9][0-9]{0,2}" required maxLength={4}/></label>
    <label>Phone number<input id={id} type="tel" inputMode="tel" value={number} onChange={event => onNumberChange(event.target.value)} placeholder="e.g. 98765 43210" required maxLength={40}/></label>
  </div>;
}
