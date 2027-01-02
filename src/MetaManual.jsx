import React, { useState } from 'react';

export function MetaManual({ request, onSaved }) {
  const [accountId, setAccountId] = useState('');
  const [phoneId, setPhoneId] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const secure = location.protocol === 'https:';
  async function save(event) {
    event.preventDefault();
    if (busy || !secure) return;
    setBusy(true); setMessage('');
    try {
      await request('POST', '/meta/manual', { account_id: accountId.trim(), phone_id: phoneId.trim(), access_token: token.trim() });
      setToken(''); setMessage('Details saved. Incoming messages and regular messaging still need setup.'); onSaved();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <form className="meta-settings-form meta-manual" onSubmit={save}>
    <div className="meta-manual-heading"><strong>Connect your Meta app</strong><p>Enter the details from your business’s Meta developer app.</p></div>
    {!secure && <p className="meta-manual-notice" role="status">Open Studio at its secure HTTPS address before entering your access token.</p>}
    <div className="meta-manual-guide"><strong>Where to find these details</strong><p>Open your app in <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer">Meta for Developers ↗</a>, then go to WhatsApp → API Setup. Your Meta administrator can help if you don’t have access.</p></div>
    <label>WhatsApp Business account ID<input inputMode="numeric" pattern="[0-9]{1,32}" placeholder="e.g. 123456789012345" required value={accountId} onChange={event => setAccountId(event.target.value)}/><small>The numeric ID for your WhatsApp business or messaging account, sometimes called a WABA ID. It is not your Meta app ID.</small></label>
    <label>Phone number ID<input inputMode="numeric" pattern="[0-9]{1,32}" placeholder="e.g. 987654321098765" required value={phoneId} onChange={event => setPhoneId(event.target.value)}/><small>Meta’s numeric ID for the WhatsApp number you want to connect. It is not the phone number itself.</small></label>
    <label>Access token<input type="password" autoComplete="off" placeholder="Paste your access token" required disabled={!secure} maxLength={4096} value={token} onChange={event => setToken(event.target.value)}/><small>A private key created in Meta that gives access to your account and number. Ask your Meta administrator for a dedicated system-user token with the appropriate WhatsApp permissions. Temporary dashboard tokens expire; don’t share a token in chat.</small></label>
    <p className="meta-manual-footnote">We’ll check access to the number. Incoming messages need further setup.</p>
    {message && <p role="status">{message}</p>}
    <div><button className="primary-button" disabled={busy || !secure}>{busy ? 'Checking…' : 'Save details'}</button></div>
  </form>;
}
