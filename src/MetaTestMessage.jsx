import React, { useEffect, useRef, useState } from 'react';
import { PhoneNumberInput } from './PhoneNumberInput';
import { internationalNumber } from './contact-import';

export function MetaTestMessage({ sender, request, onClose, onSendingChange }) {
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState('');
  const [kind, setKind] = useState('reply');
  const [text, setText] = useState('Hello! This is a test message.');
  const [recent, setRecent] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [message, setMessage] = useState('Checking Meta templates…');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const base = `/meta/connections/${encodeURIComponent(sender.id)}`;

  useEffect(() => {
    const controller = new AbortController();
    request('GET', base + '/test-templates', null, controller.signal).then(rows => {
      setTemplates(rows); setSelected(rows.length ? '0' : '');
      setMessage(rows.length ? '' : 'No approved plain-text templates without variables were found. You can test a reply instead.');
    }).catch(error => { if (error.name !== 'AbortError') setMessage('Could not load Meta templates. You can still try a reply.'); });
    return () => controller.abort();
  }, [base, request]);

  async function send(event) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!globalThis.crypto?.randomUUID) { setMessage('A secure browser context is required to send a test.'); return; }
    const template = templates[Number(selected)];
    if (kind === 'template' && (selected === '' || !template)) return;
    if (kind === 'reply' && (!recent || !text.trim())) return;
    const payload = { request_id: crypto.randomUUID(), recipient: internationalNumber(countryCode, recipient), kind,
      ...(kind === 'template' ? { template_name: template.name, language: template.language }
        : { text: text.trim(), received_recent_message: recent }) };
    inFlight.current = true; setBusy(true); onSendingChange(true); setMessage('Sending to Meta…');
    try {
      const result = await request('POST', base + '/test-messages', payload);
      if (result.state === 'accepted') setMessage('Meta accepted the test message. Check the recipient’s WhatsApp; acceptance does not confirm delivery.');
      else if (result.state === 'failed') setMessage('Meta rejected the message' + (result.meta_error_code ? ` (error ${result.meta_error_code}${result.meta_error_subcode ? ` / ${result.meta_error_subcode}` : ''})` : '') + '. Check the recipient, the 24-hour reply window or approved template, and Meta test-account restrictions.');
      else setMessage('Meta did not confirm the outcome. Check the recipient’s WhatsApp before trying again.');
    } catch (error) {
      setMessage('Could not confirm the request. Check the recipient’s WhatsApp before trying again. ' + error.message);
    } finally { inFlight.current = false; setBusy(false); onSendingChange(false); }
  }
  return <form onSubmit={send} className="meta-settings-form">
    <strong>Send a real test message</strong>
    <p>Use your own phone or a recipient who has agreed to the test. Meta may restrict test accounts to approved recipients and may apply charges.</p>
    <PhoneNumberInput countryCode={countryCode} onCountryCodeChange={setCountryCode} number={recipient} onNumberChange={setRecipient}/>
    <div role="group" aria-label="Test message type"><label><input type="radio" name="test-kind" checked={kind === 'reply'} onChange={() => setKind('reply')}/> Reply to a recent message</label>{templates.length > 0 && <label><input type="radio" name="test-kind" checked={kind === 'template'} onChange={() => setKind('template')}/> Send an approved template</label>}</div>
    {kind === 'reply' ? <><p>First, send a WhatsApp message from the recipient phone to {sender.phone || 'this business number'}. Then send this reply within 24 hours. Meta enforces this window.</p><label>Reply text<textarea value={text} onChange={event => setText(event.target.value)} maxLength="4096" required rows="3" /></label><label><input type="checkbox" checked={recent} onChange={event => setRecent(event.target.checked)}/> The recipient messaged this business number within the last 24 hours.</label></> : <><label>Approved template<select value={selected} onChange={event => setSelected(event.target.value)} required><option value="" disabled>Select a template</option>{templates.map((template, index) => <option key={template.name + ':' + template.language} value={index}>{template.name} · {template.language}</option>)}</select></label>{selected !== '' && templates[Number(selected)] && <div className="connection-preview-note"><strong>Message preview</strong><p>{templates[Number(selected)].body}</p></div>}</>}
    {!templates.length && <p>If the test number can’t receive an initial message, an approved template is needed. You can check templates in <a href="https://business.facebook.com/wa/manage/" target="_blank" rel="noopener noreferrer">WhatsApp Manager ↗</a>.</p>}
    {message && <p role="status">{message}</p>}
    <div className="heading-actions"><button className="primary-button" disabled={busy || !recipient.trim() || (kind === 'reply' ? !recent || !text.trim() : selected === '')}>Send test message</button><button className="secondary-button" type="button" disabled={busy} onClick={onClose}>Close</button></div>
  </form>;
}
