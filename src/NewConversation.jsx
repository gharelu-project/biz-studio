import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PhoneNumberInput } from './PhoneNumberInput';
import { internationalNumber } from './contact-import';
import { attachmentInfo } from './attachment';

export function NewConversation({ request, onClose, onSent }) {
  const dialog = useRef(null);
  const pending = useRef(null);
  const uploaded = useRef(null);
  const [numbers, setNumbers] = useState([]);
  const [connection, setConnection] = useState('');
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState('');
  const [values, setValues] = useState([]);
  const [image, setImage] = useState(null);
  const [country, setCountry] = useState('+91');
  const [recipient, setRecipient] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    request('GET', '/meta/inbox/numbers', null, controller.signal).then(rows => {
      setNumbers(rows); if (rows.length === 1) setConnection(rows[0].id);
      rows.forEach(number => request('GET', `/meta/connections/${encodeURIComponent(number.id)}/profile`, null, controller.signal)
        .then(profile => setNumbers(current => current.map(item => item.id === number.id ? { ...item, name: profile.name } : item)))
        .catch(() => {}));
    }).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [request]);
  useEffect(() => {
    setTemplates([]); setSelected(''); setValues([]); setImage(null); uploaded.current = null;
    if (!connection) return;
    const controller = new AbortController(); setError('');
    request('GET', `/meta/inbox/numbers/${encodeURIComponent(connection)}/templates`, null, controller.signal)
      .then(setTemplates).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [request, connection]);
  const template = templates.find(item => `${item.name}:${item.language}` === selected);
  function chooseTemplate(key) {
    setSelected(key); setImage(null); uploaded.current = null;
    const chosen = templates.find(item => `${item.name}:${item.language}` === key);
    setValues(Array.from({ length: chosen?.parameter_count || 0 }, () => ''));
  }
  async function send(event) {
    event.preventDefault();
    if (busy || !template || !consent || values.some(value => !value.trim()) || (template.header_format === 'IMAGE' && !image)) return;
    const payload = { connection_id: connection, recipient: internationalNumber(country, recipient), template_name: template.name,
      language: template.language, parameters: values.map(value => value.trim()), consent_confirmed: true };
    setBusy(true); setError('');
    try {
      if (template.header_format === 'IMAGE') {
        if (!uploaded.current || uploaded.current.file !== image || uploaded.current.connection !== connection) {
          const info = attachmentInfo(image);
          if (info.kind !== 'image') throw new Error('Choose a JPEG, PNG or WebP image.');
          const response = await request('POST', `/meta/inbox/numbers/${encodeURIComponent(connection)}/template-media`, image, undefined, {'Content-Type': info.mime, 'X-File-Name': encodeURIComponent(image.name), 'X-Request-ID': crypto.randomUUID()});
          uploaded.current = { file: image, connection, id: response.id };
        }
        payload.header_media_id = uploaded.current.id;
      }
      const fingerprint = JSON.stringify(payload);
      if (!pending.current || pending.current.fingerprint !== fingerprint) pending.current = { fingerprint, id: crypto.randomUUID() };
      setResult(await request('POST', '/meta/inbox/conversations', { ...payload, request_id: pending.current.id }));
    }
    catch (err) { setError(`Could not confirm the request. Check the conversation before retrying. ${err.message}`); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="edit-dialog new-conversation-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">WHATSAPP BUSINESS · INBOX</p><h2>New conversation</h2><p className="dialog-subtitle">Start a conversation with an approved WhatsApp template.</p></div><button className="icon-button" type="button" aria-label="Close" disabled={busy} onClick={onClose}><X size={17}/></button></div>
    {result ? <div className="new-conversation-result" role="status"><strong>{result.state === 'accepted' ? 'Message accepted by Meta' : result.state === 'failed' ? 'Message rejected by Meta' : 'Message outcome not confirmed'}</strong><p>{result.state === 'accepted' ? 'Acceptance does not yet confirm delivery.' : result.state === 'failed' ? 'Check the number and template before trying again.' : 'Check the conversation and recipient before sending again.'}</p><button className="primary-button" type="button" onClick={() => onSent(result.conversation_id)}>Open conversation</button></div> : <form className="meta-settings-form" onSubmit={send}>
      <label>From<select required value={connection} onChange={event => setConnection(event.target.value)}><option value="">Choose a connected number</option>{numbers.map(number => <option key={number.id} value={number.id}>{number.name ? `${number.name} · ` : ''}{number.phone || 'Number unavailable'}</option>)}</select></label>
      {!numbers.length && <p>No connected numbers are available.</p>}
      <PhoneNumberInput countryCode={country} onCountryCodeChange={setCountry} number={recipient} onNumberChange={setRecipient}/>
      <label>Approved WhatsApp template<select required value={selected} onChange={event => chooseTemplate(event.target.value)} disabled={!connection}><option value="">Choose a template</option>{templates.map(item => <option key={`${item.name}:${item.language}`} value={`${item.name}:${item.language}`}>{item.name} · {item.language}</option>)}</select></label>
      {connection && !templates.length && !error && <p>No supported approved templates found for this number.</p>}
      {template?.header_format === 'IMAGE' && <label>Template image<input type="file" required accept=".jpg,.jpeg,.png,.webp" onChange={event => { setImage(event.target.files?.[0] || null); uploaded.current = null; }}/></label>}
      {values.map((value, index) => <label key={index}>Template value {index + 1}<input required maxLength={1024} value={value} onChange={event => setValues(current => current.map((v, i) => i === index ? event.target.value : v))}/></label>)}
      {template && <div className="new-conversation-preview"><strong>Message preview</strong><p>{template.body.replace(/\{\{([1-9][0-9]?)\}\}/g, (_, number) => values[Number(number) - 1] || `{{${number}}}`)}</p></div>}
      <label className="new-conversation-consent"><input type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)}/> I confirm this person agreed to receive WhatsApp messages from my business.</label>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="heading-actions"><button className="secondary-button" type="button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" type="submit" disabled={busy || !template || !recipient.trim() || !consent || values.some(value => !value.trim()) || (template?.header_format === 'IMAGE' && !image)}>{busy ? 'Sending…' : 'Send message'}</button></div>
    </form>}
  </dialog>;
}
