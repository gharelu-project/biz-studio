import React, { useEffect, useRef, useState } from 'react';
import { parseCampaignCsv } from './campaign-csv';
import { X } from 'lucide-react';
import { attachmentInfo } from './attachment';

export function MetaCampaignPlanner({ request, onClose }) {
  const dialog = useRef(null);
  const campaign = useRef(null);
  const sendKey = useRef(crypto.randomUUID());
  const uploadedImage = useRef(null);
  const [connections, setConnections] = useState([]);
  const [groups, setGroups] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [connection, setConnection] = useState('');
  const [group, setGroup] = useState('');
  const [audienceType, setAudienceType] = useState('group');
  const [csvText, setCsvText] = useState('');
  const [csvColumns, setCsvColumns] = useState([]);
  const [nameColumn, setNameColumn] = useState('');
  const [phoneColumn, setPhoneColumn] = useState('');
  const [importPreview, setImportPreview] = useState(null);
  const [importConfirmed, setImportConfirmed] = useState(false);
  const [name, setName] = useState('');
  const [templateKey, setTemplateKey] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [sources, setSources] = useState([]);
  const [consent, setConsent] = useState(false);
  const [review, setReview] = useState(null);
  const [run, setRun] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([request('GET', '/meta/connections', null, controller.signal), request('GET', '/groups', null, controller.signal)])
      .then(([numbers, savedGroups]) => { setConnections(numbers.filter(n => ['registered', 'coexistence_subscribed'].includes(n.state))); setGroups(savedGroups); })
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [request]);
  useEffect(() => {
    setTemplateKey(''); setTemplates([]); setReview(null); setImage(null); uploadedImage.current = null;
    if (!connection) return;
    const controller = new AbortController();
    request('GET', `/meta/connections/${encodeURIComponent(connection)}/campaign-templates`, null, controller.signal)
      .then(setTemplates).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [connection, request]);
  useEffect(() => {
    if (!image) { setImagePreview(''); return; }
    const url = URL.createObjectURL(image); setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  const template = templates.find(t => `${t.name}:${t.language}` === templateKey);
  function chooseTemplate(value) {
    setTemplateKey(value); setReview(null);
    setImage(null); uploadedImage.current = null;
    const selected = templates.find(t => `${t.name}:${t.language}` === value);
    setSources(Array.from({length: selected?.parameter_count || 0}, () => ({source: 'first_name', value: ''})));
  }
  async function chooseCsv(event) {
    const file = event.target.files?.[0];
    setCsvText(''); setCsvColumns([]); setImportPreview(null); setImportConfirmed(false); setReview(null); setError('');
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') || file.size > 2000000) { setError('Choose a CSV file smaller than 2 MB.'); return; }
    const text = await file.text();
    let fields;
    try { fields = parseCampaignCsv(text); }
    catch (err) { setError(err.message); return; }
    setCsvText(text); setCsvColumns(fields);
    setNameColumn(fields.find(field => field.toLowerCase() === 'name') || '');
    setPhoneColumn(fields.find(field => ['phone', 'mobile', 'phone number'].includes(field.toLowerCase())) || '');
  }
  async function previewCsv() {
    setBusy(true); setError(''); setImportPreview(null); setImportConfirmed(false);
    try { setImportPreview(await request('POST', '/imports/preview', {csv: csvText, name_column: nameColumn || null, phone_column: phoneColumn, country: 'IN'})); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function confirmCsv() {
    setBusy(true); setError('');
    try { await request('POST', `/imports/${importPreview.import_id}/confirm`, {overwrite_names: false}); setImportConfirmed(true); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const payload = () => ({ connection_id: connection, template_name: template.name, language: template.language, purpose: 'marketing', request_id: sendKey.current, parameter_sources: sources, header_media_id: uploadedImage.current?.id || null });
  async function prepare(event) {
    event.preventDefault(); setError(''); setBusy(true); setReview(null);
    try {
      if (template.header_format === 'IMAGE' && !uploadedImage.current) {
        if (!image) throw new Error('Choose an image for this template.');
        const info = attachmentInfo(image);
        if (info.kind !== 'image') throw new Error('Choose a JPEG, PNG or WebP image.');
        uploadedImage.current = await request('POST', `/meta/connections/${encodeURIComponent(connection)}/campaign-media`, image, undefined,
          { 'Content-Type': info.mime, 'X-File-Name': encodeURIComponent(image.name), 'X-Request-ID': crypto.randomUUID() });
      }
      if (!campaign.current) {
        const created = await request('POST', '/campaigns', {name: name.trim()});
        campaign.current = {id: created.id, audienceType, group, importId: importPreview?.import_id};
      }
      if (campaign.current.audienceType !== audienceType || campaign.current.group !== group || campaign.current.importId !== importPreview?.import_id) throw new Error('Close and create a new campaign to change the audience.');
      if (audienceType === 'group') await request('PATCH', `/campaigns/${campaign.current.id}/roster`, {add_group_ids: [group]});
      else await request('POST', `/meta/campaigns/${campaign.current.id}/audience-import/${importPreview.import_id}`);
      if (consent) await request('POST', `/meta/campaigns/${campaign.current.id}/audience-consent`, {purpose: 'marketing', source: 'Confirmed by campaign operator', confirmed: true});
      setReview(await request('POST', `/meta/campaigns/${campaign.current.id}/review`, payload()));
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function send() {
    setBusy(true); setError('');
    try { setRun(await request('POST', `/meta/campaigns/${campaign.current.id}/runs`, {...payload(), review_revision: review.revision})); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="edit-dialog campaign-planner" onCancel={event => {event.preventDefault(); onClose();}}><div className="dialog-heading"><div><p className="dialog-eyebrow">CAMPAIGNS</p><h2>Send a campaign</h2><p className="dialog-subtitle">Choose a connected number, an approved template and your recipients.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={17}/></button></div>
    {run ? <section><h3>Campaign queued</h3><p>{run.counts?.queued || 0} messages are ready to send. Delivery updates will arrive from Meta.</p><button className="primary-button" onClick={onClose}>Done</button></section> : <form onSubmit={prepare}>
      <label className="planner-label">Campaign name<input required maxLength={120} value={name} onChange={e => {setName(e.target.value); setReview(null);}} disabled={!!campaign.current}/></label>
      <label className="planner-label">Business number<select required value={connection} onChange={e => setConnection(e.target.value)}><option value="">Choose a connected number</option>{connections.map(n => <option key={n.id} value={n.id}>{n.phone}</option>)}</select></label>
      <label className="planner-label">Recipients<select value={audienceType} disabled={!!campaign.current} onChange={e => {setAudienceType(e.target.value); setReview(null);}}><option value="group">Contact group</option><option value="csv">Upload CSV</option></select></label>
      {audienceType === 'group' ? <label className="planner-label">Contact group<select required value={group} disabled={!!campaign.current} onChange={e => {setGroup(e.target.value); setReview(null);}}><option value="">Choose a group</option>{groups.map(g => <option key={g.id} value={g.id}>{g.name} · {g.member_count} contacts</option>)}</select></label> : <section><label className="planner-label">CSV file<input type="file" accept=".csv,text/csv" disabled={!!campaign.current || importConfirmed} onChange={chooseCsv}/></label>{csvColumns.length > 0 && <><label className="planner-label">Name column (optional)<select disabled={!!importPreview} value={nameColumn} onChange={e => setNameColumn(e.target.value)}><option value="">Use phone number as name</option>{csvColumns.map(c => <option key={c}>{c}</option>)}</select></label><label className="planner-label">Phone column<select required disabled={!!importPreview} value={phoneColumn} onChange={e => setPhoneColumn(e.target.value)}><option value="">Choose a column</option>{csvColumns.map(c => <option key={c}>{c}</option>)}</select></label><p>Use international numbers with +, or Indian numbers without a country code.</p>{!importPreview && <button type="button" className="secondary-button" disabled={busy || !phoneColumn} onClick={previewCsv}>Review CSV</button>}</>}{importPreview && <><p>{Object.entries(importPreview.counts).map(([state,count]) => `${state}: ${count}`).join(' · ')}</p>{importPreview.rows.slice(0,10).map(row => <p key={row.line}>Row {row.line}: {row.status}{row.note ? ` — ${row.note}` : ''}</p>)}{!importConfirmed ? <button type="button" className="secondary-button" disabled={busy} onClick={confirmCsv}>Confirm contact import</button> : <p>Contact import confirmed.</p>}</>}</section>}
      <label className="planner-label">Approved WhatsApp template<select required value={templateKey} onChange={e => chooseTemplate(e.target.value)}><option value="">Choose a template</option>{templates.map(t => <option key={`${t.name}:${t.language}`} value={`${t.name}:${t.language}`}>{t.name} · {t.language}</option>)}</select></label>
      {template?.header_format === 'IMAGE' && <label className="planner-label">Template image<input type="file" accept=".jpg,.jpeg,.png,.webp" required onChange={event => { setImage(event.target.files?.[0] || null); uploadedImage.current = null; setReview(null); }}/><small>JPEG, PNG or WebP, up to 5 MB. The image is uploaded to Meta when you review.</small>{imagePreview && <img className="campaign-image-preview" src={imagePreview} alt="Selected campaign image"/>}</label>}
      {template && <p>{template.body}</p>}
      {sources.map((source, i) => <div key={i}><label className="planner-label">Value {i + 1}<select value={source.source} onChange={e => {setSources(sources.map((s, j) => j === i ? {source: e.target.value, value: ''} : s)); setReview(null);}}><option value="first_name">Contact first name</option><option value="name">Contact full name</option><option value="literal">Same value for everyone</option>{audienceType === 'csv' && <option value="csv">Value from CSV</option>}</select></label>{source.source === 'literal' && <input required value={source.value} onChange={e => {setSources(sources.map((s,j) => j === i ? {...s, value: e.target.value} : s)); setReview(null);}} placeholder="Enter a value"/>}{source.source === 'csv' && <select required value={source.value} onChange={e => {setSources(sources.map((s,j) => j === i ? {...s, value: e.target.value} : s)); setReview(null);}}><option value="">Choose a CSV column</option>{csvColumns.map(c => <option key={c}>{c}</option>)}</select>}</div>)}
      <label><input type="checkbox" checked={consent} onChange={e => {setConsent(e.target.checked); setReview(null);}}/> I confirm these contacts agreed to receive marketing messages.</label>
      <p>Only contacts with recorded consent are eligible. Confirming records consent for the selected recipients.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {review && <section><h3>Review</h3><p>{review.eligible} eligible · {review.excluded} excluded · {review.total} total</p>{review.examples.map(example => <div key={example.contact_id}><strong>{example.name}</strong><p>{example.text}</p></div>)}<button type="button" className="primary-button" disabled={busy || !review.eligible} onClick={send}>Confirm and send {review.eligible} messages</button></section>}
      <div className="planner-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy || !template || !connection || (audienceType === 'group' ? !group : !importConfirmed) || !name.trim()}>{busy ? 'Working…' : 'Review campaign'}</button></div>
    </form>}</dialog>;
}
