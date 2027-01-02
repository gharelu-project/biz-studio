import React, { useEffect, useRef, useState } from 'react';
import { PhoneNumberInput } from './PhoneNumberInput';
import { internationalNumber } from './contact-import';
import { attachmentAccept, attachmentInfo } from './attachment';

export function MetaTestMessage({ sender, request, onClose, onSendingChange }) {
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState('');
  const [kind, setKind] = useState('reply');
  const [text, setText] = useState('Hello! This is a test message.');
  const [recent, setRecent] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [caption, setCaption] = useState('');
  const [parameters, setParameters] = useState([]);
  const [countryCode, setCountryCode] = useState('+91');
  const [message, setMessage] = useState('Checking Meta templates…');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const pending = useRef(null);
  const base = `/meta/connections/${encodeURIComponent(sender.id)}`;

  useEffect(() => {
    const controller = new AbortController();
    request('GET', base + '/test-templates', null, controller.signal).then(rows => {
      setTemplates(rows); setSelected(rows.length ? '0' : '');
      setMessage(rows.length ? '' : 'No supported approved templates were found. You can test a reply instead.');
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
    const imageTemplate = kind === 'template' && template?.header_format === 'IMAGE';
    const values = kind === 'template' ? Array.from({length: template?.parameter_count || 0}, (_, i) => (parameters[i] || '').trim()) : [];
    if (values.some(value => !value)) { setMessage('Enter a value for each template variable.'); return; }
    let info;
    if (kind === 'attachment' || imageTemplate) {
      if (!attachment || (kind === 'attachment' && !recent)) return;
      try {
        info = attachmentInfo(attachment);
        if (imageTemplate && info.kind !== 'image') throw new Error('Choose a JPEG, PNG or WebP image.');
        if (!imageTemplate && info.kind === 'audio' && caption.trim()) throw new Error('Audio attachments cannot have captions.');
        if (!imageTemplate && caption.trim().length > 1024) throw new Error('Attachment captions can be at most 1,024 characters.');
      } catch (error) { setMessage(error.message); return; }
    }
    const target = internationalNumber(countryCode, recipient);
    const fingerprint = JSON.stringify([target, kind, selected, text, caption, values]);
    if (!pending.current || pending.current.fingerprint !== fingerprint || pending.current.file !== attachment)
      pending.current = { fingerprint, file: attachment, id: crypto.randomUUID() };
    const payload = { request_id: pending.current.id, recipient: target, kind,
      ...(kind === 'template' ? { template_name: template.name, language: template.language, parameters: values }
        : { text: text.trim(), received_recent_message: recent }) };
    inFlight.current = true; setBusy(true); onSendingChange(true); setMessage('Sending to Meta…');
    try {
      const result = kind === 'attachment' || imageTemplate
        ? await request('POST', base + (imageTemplate ? '/test-template-image' : '/test-attachments'), attachment, undefined, { 'Content-Type': info.mime, 'X-File-Name': encodeURIComponent(attachment.name), 'X-Caption': imageTemplate ? '' : encodeURIComponent(caption.trim()), 'X-Request-ID': pending.current.id, 'X-Recipient': encodeURIComponent(target), ...(imageTemplate ? { 'X-Template-Name': template.name, 'X-Template-Language': template.language, 'X-Template-Parameters': encodeURIComponent(JSON.stringify(values)) } : { 'X-Received-Recent-Message': 'true' }) })
        : await request('POST', base + '/test-messages', payload);
      if (result.state === 'accepted') setMessage('Meta accepted the test message. Check the recipient’s WhatsApp; acceptance does not confirm delivery.');
      else if (result.state === 'failed') { pending.current = null; setMessage('Meta rejected the message' + (result.meta_error_code ? ` (error ${result.meta_error_code}${result.meta_error_subcode ? ` / ${result.meta_error_subcode}` : ''})` : '') + '. Check the recipient, the 24-hour reply window or approved template, and Meta test-account restrictions.'); }
      else setMessage('Meta did not confirm the outcome. Check the recipient’s WhatsApp before trying again.');
    } catch (error) {
      setMessage('Could not confirm the request. Check the recipient’s WhatsApp before trying again. ' + error.message);
    } finally { inFlight.current = false; setBusy(false); onSendingChange(false); }
  }
  return <form onSubmit={send} className="meta-settings-form">
    <strong>Send a real test message</strong>
    <p>Use your own phone or a recipient who has agreed to the test. Meta may restrict test accounts to approved recipients and may apply charges.</p>
    <PhoneNumberInput countryCode={countryCode} onCountryCodeChange={setCountryCode} number={recipient} onNumberChange={setRecipient}/>
    <div role="group" aria-label="Test message type"><label><input type="radio" name="test-kind" checked={kind === 'reply'} onChange={() => setKind('reply')}/> Reply to a recent message</label><label><input type="radio" name="test-kind" checked={kind === 'attachment'} onChange={() => setKind('attachment')}/> Send an attachment</label>{templates.length > 0 && <label><input type="radio" name="test-kind" checked={kind === 'template'} onChange={() => setKind('template')}/> Send an approved template</label>}</div>
    {kind !== 'template' ? <><p>First, send a WhatsApp message from the recipient phone to {sender.phone || 'this business number'}. Then send this reply within 24 hours. Meta enforces this window.</p>{kind === 'reply' ? <label>Reply text<textarea value={text} onChange={event => setText(event.target.value)} maxLength="4096" required rows="3" /></label> : <><label>Attachment<input type="file" accept={attachmentAccept} required onChange={event => setAttachment(event.target.files?.[0] || null)}/></label><label>Caption (optional)<textarea value={caption} onChange={event => setCaption(event.target.value)} maxLength="1024" rows="2"/></label></>}<label><input type="checkbox" checked={recent} onChange={event => setRecent(event.target.checked)}/> The recipient messaged this business number within the last 24 hours.</label></> : <><label>Approved template<select value={selected} onChange={event => { setSelected(event.target.value); setAttachment(null); setParameters([]); }} required><option value="" disabled>Select a template</option>{templates.map((template, index) => <option key={template.name + ':' + template.language} value={index}>{template.name} · {template.language}</option>)}</select></label>{selected !== '' && templates[Number(selected)]?.header_format === 'IMAGE' && <label>Template image<input type="file" accept=".jpg,.jpeg,.png,.webp" required onChange={event => setAttachment(event.target.files?.[0] || null)}/></label>}{selected !== '' && Array.from({length: templates[Number(selected)]?.parameter_count || 0}, (_, index) => <label key={index}>Value for {'{{' + (index + 1) + '}}'}<input required value={parameters[index] || ''} onChange={event => setParameters(current => { const next = [...current]; next[index] = event.target.value; return next; })}/></label>)}{selected !== '' && templates[Number(selected)] && <div className="connection-preview-note"><strong>Message preview</strong><p>{templates[Number(selected)].body}</p></div>}</>}
    {!templates.length && <p>If the test number can’t receive an initial message, an approved template is needed. You can check templates in <a href="https://business.facebook.com/wa/manage/" target="_blank" rel="noopener noreferrer">WhatsApp Manager ↗</a>.</p>}
    {message && <p role="status">{message}</p>}
    <div className="heading-actions"><button className="primary-button" disabled={busy || !recipient.trim() || (kind === 'reply' ? !recent || !text.trim() : kind === 'attachment' ? !recent || !attachment : selected === '' || (templates[Number(selected)]?.header_format === 'IMAGE' && !attachment))}>Send test message</button><button className="secondary-button" type="button" disabled={busy} onClick={onClose}>Close</button></div>
  </form>;
}
