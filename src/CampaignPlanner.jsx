import React, { useEffect, useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { MessageCircle, Upload, X } from 'lucide-react';

const labels = ['Campaign details', 'Recipients', 'Map values', 'Review'];
const normalize = value => {
  const text = String(value || '').trim();
  if (!/^\+?[\d\s()-]+$/.test(text)) return '';
  const digits = text.replace(/\D/g, '');
  if (/^\d{10}$/.test(digits)) return `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : '';
};
const fieldKey = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
const isName = value => ['customername', 'contactname', 'name'].includes(fieldKey(value));

export function CampaignPlanner({ request, onClose }) {
  const dialog = useRef(null);
  const [step, setStep] = useState(0);
  const [confirmation, setConfirmation] = useState(0);
  const [templates, setTemplates] = useState([]);
  const [groups, setGroups] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [fileName, setFileName] = useState('');
  const [manualPhones, setManualPhones] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [phoneColumn, setPhoneColumn] = useState('');
  const [mapping, setMapping] = useState({});
  const [selected, setSelected] = useState(0);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const [savedTemplates, savedGroups] = await Promise.all([request('GET', '/templates', null, controller.signal), request('GET', '/groups', null, controller.signal)]);
        let cursor = null; const all = [];
        do { const page = await request('GET', `/contacts?limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, null, controller.signal); all.push(...page.items); cursor = page.next_cursor; } while (cursor);
        if (!controller.signal.aborted) { setTemplates(savedTemplates); setGroups(savedGroups); setContacts(all); }
      } catch (err) { if (err.name !== 'AbortError') setError('Could not load your saved messages, groups and contacts. Please close and try again.'); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    load(); return () => controller.abort();
  }, [request]);
  const template = templates.find(item => item.id === templateId);
  const variables = useMemo(() => [...new Set(Array.from(template?.body?.matchAll(/\[([^\[\]]+)\]/g) || [], match => match[1].trim()))], [template]);
  const dynamic = variables.filter(variable => !isName(variable));
  function chooseFile(event) {
    const file = event.target.files?.[0]; setError('');
    setFileName(''); setColumns([]); setRows([]); setPhoneColumn(''); setMapping({}); setSelected(0);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') || file.size > 5 * 1024 * 1024) { setError('Choose a CSV file smaller than 5 MB.'); return; }
    Papa.parse(file, { header: true, skipEmptyLines: 'greedy', transformHeader: value => value.replace(/^\ufeff/, '').trim(), complete(result) {
      const fields = result.meta.fields || [];
      if (result.errors.length || result.meta.renamedHeaders || fields.some(field => !field) || !result.data.length) { setError('Check that the CSV has unique column names and at least one complete row.'); return; }
      setFileName(file.name); setColumns(fields); setRows(result.data);
      setPhoneColumn(fields.find(column => ['phone','phonenumber','mobile','mobilenumber'].includes(fieldKey(column))) || '');
      setMapping(Object.fromEntries(dynamic.map(variable => [variable, fields.find(column => fieldKey(column) === fieldKey(variable)) || ''])));
    }, error() { setError('Could not read this file. Please try again.'); } });
  }
  function useManualPhones() {
    const numbers = manualPhones.split(/[\n,]+/).map(value => value.trim()).filter(Boolean);
    if (!numbers.length) { setError('Enter at least one phone number.'); return; }
    if (!/^\+[1-9][0-9]{0,2}$/.test(countryCode)) { setError('Enter a country code such as +91.'); return; }
    setError(''); setFileName('Entered phone numbers'); setColumns(['phone']); setPhoneColumn('phone'); setRows(numbers.map(phone => ({ phone: phone.startsWith('+') || phone.replace(/\D/g, '').length > 10 ? phone : `${countryCode} ${phone}` }))); setMapping({}); setSelected(0);
  }
  const results = useMemo(() => {
    const byPhone = new Map();
    contacts.forEach(contact => { const phone = normalize(contact.phone_e164); if (phone) byPhone.set(phone, [...(byPhone.get(phone) || []), contact]); });
    const counts = new Map(); rows.forEach(row => { const phone = normalize(row[phoneColumn]); if (phone) counts.set(phone, (counts.get(phone) || 0) + 1); });
    return rows.map(row => {
      const phone = normalize(row[phoneColumn]); const matches = byPhone.get(phone) || []; const contact = matches.length === 1 ? matches[0] : null;
      let reason = '';
      if (!template) reason = 'Choose a message';
      else if (!phoneColumn) reason = 'Phone column not mapped';
      else if (dynamic.some(variable => !mapping[variable])) reason = 'Map message values';
      else if (!phone) reason = 'Invalid phone number';
      else if (counts.get(phone) > 1) reason = 'Duplicate CSV number';
      else if (matches.length > 1) reason = 'Ambiguous contact';
      else if (!contact) reason = 'No matching contact';
      else if (groupId && !(contact.group_ids || []).includes(groupId)) reason = 'Outside selected group';
      else if (contact.stopped) reason = 'Contact opted out';
      else if (variables.some(variable => isName(variable) ? !contact.name?.trim() : !String(row[mapping[variable]] || '').trim())) reason = 'Missing value';
      return { row, contact, reason };
    });
  }, [rows, contacts, phoneColumn, groupId, mapping, variables, dynamic, template]);
  const eligible = results.filter(result => !result.reason);
  const missingGroup = groupId ? contacts.filter(contact => (contact.group_ids || []).includes(groupId) && !results.some(result => result.contact?.id === contact.id)).length : 0;
  const selectedResult = results[selected];
  const preview = (template?.body || 'Choose a saved message to see a preview.').replace(/\[([^\[\]]+)\]/g, (match, raw) => {
    const variable = raw.trim(); const value = isName(variable) ? selectedResult?.contact?.name : selectedResult?.row?.[mapping[variable]];
    return value || match;
  });
  const canContinue = step === 0 ? !!campaignName.trim() && !!templateId : step === 1 ? !!fileName : step === 2 ? !!phoneColumn && dynamic.every(variable => mapping[variable]) && !dynamic.some(variable => mapping[variable] === phoneColumn) : false;
  const exampleColumns = ['phone', ...dynamic.map(variable => variable.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''))];
  return <dialog ref={dialog} className="edit-dialog campaign-planner" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">CAMPAIGNS</p><h2>{confirmation ? 'Confirm your campaign' : 'New campaign'}</h2><p className="dialog-subtitle">{confirmation ? `Confirmation ${confirmation} of 2 · Preview` : 'Choose a message and audience. Add individual values when you need them.'}</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={17}/></button></div>
    <p className="planner-disclaimer">UI preview: campaigns and CSV values aren’t saved yet. Your file stays in this browser; no messages are sent.</p>
    {loading ? <p role="status">Loading workspace data…</p> : error && !templates.length && !contacts.length ? <p className="form-error" role="alert">{error}</p> : confirmation ? <section className="send-confirmation" aria-live="polite"><div className="confirmation-icon">!</div><h3>{confirmation === 1 ? 'Ready to send this campaign?' : 'One final confirmation'}</h3><p>{confirmation === 1 ? 'Please review how many messages are ready before continuing.' : 'Are you sure you want to send these messages? Sending cannot be undone.'}</p><div className="confirmation-summary"><div><span>Campaign</span><strong>{campaignName.trim() || 'Not provided'}</strong></div><div><span>Audience</span><strong>{groupId ? groups.find(group => group.id === groupId)?.name : 'All contacts'}</strong></div><div><span>Messages ready to preview</span><strong>{fileName ? eligible.length : 'Not calculated'}</strong></div><div><span>Rows needing attention</span><strong>{fileName ? results.length - eligible.length : 'Not calculated'}</strong></div></div><p className="confirmation-note">These are preview counts, not the final number of messages. Before sending, the backend must recheck group membership, duplicates, consent and other exclusions, then show the confirmed count.</p>{confirmation === 2 && <p className="confirmation-note">Sending is not connected. This confirmation is a UI preview only.</p>}<div className="confirmation-actions"><button type="button" className="secondary-button" onClick={() => setConfirmation(confirmation === 1 ? 0 : 1)}>{confirmation === 1 ? 'Back to review' : 'Back'}</button>{confirmation === 1 ? <button type="button" className="primary-button" onClick={() => setConfirmation(2)}>Continue to final confirmation</button> : <button type="button" className="primary-button" disabled title="Sending is not connected">Confirm and send</button>}</div></section> : <>
      <nav className="planner-steps" aria-label="Campaign planning steps">{labels.map((label,index) => <button key={label} type="button" disabled={index > step || (index === 2 && !fileName)} aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}><span>{index+1}</span>{label}</button>)}</nav>
      <div className="planner-layout"><section className="planner-main">
        {step === 0 && <><h3>Campaign details</h3><p>Saved messages are drafts; Meta approval is not connected yet.</p><label className="planner-label">Campaign name<input value={campaignName} maxLength={120} onChange={event => setCampaignName(event.target.value)} placeholder="e.g. Appointment reminders" /></label><label className="planner-label">Message<select aria-label="Message" value={templateId} onChange={event => { setTemplateId(event.target.value); setMapping({}); }}><option value="">Select a saved message</option>{templates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>{!templates.length && <p>No saved messages yet. Create a template draft first.</p>}
          <label className="planner-label">Limit to a group <span>Optional</span><select value={groupId} onChange={event => setGroupId(event.target.value)}><option value="">Match all contacts</option>{groups.map(group => <option key={group.id} value={group.id}>{group.name} · {group.member_count} contacts</option>)}</select></label><p className="planner-hint">A group narrows the CSV to its members. It never adds contacts that aren’t in your file.</p></>}
        {step === 1 && <><h3>Add recipients and values <span className="planner-optional">Optional</span></h3><p>Upload a CSV for customer-specific values, or enter phone numbers. Numbers match saved workspace contacts.</p><label className="upload-area"><Upload size={22}/><strong>{fileName || 'Choose a CSV file'}</strong><span>CSV up to 5 MB · Include country codes</span><input type="file" accept=".csv,text/csv" onChange={chooseFile}/></label><a className="planner-download" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(exampleColumns.join(',') + '\n')} download="campaign-columns.csv">Download column headings ↓</a><label className="planner-label planner-country">Country code for entered numbers<input type="tel" value={countryCode} onChange={event => setCountryCode(event.target.value)} maxLength={4}/></label><label className="planner-label">Or enter phone numbers<textarea value={manualPhones} rows={3} onChange={event => setManualPhones(event.target.value)} placeholder="One number per line" /></label><button type="button" className="secondary-button planner-manual-button" onClick={useManualPhones}>Use entered numbers</button>{fileName && <p>Using {fileName} · {rows.length} rows · {columns.length} columns</p>}<p className="planner-hint">Numbers beginning with + keep their own country code. Include country codes in your CSV file.</p></>}
        {step === 2 && <><h3>Map your variables</h3><p>Choose the CSV column for each value. Customer name comes from the saved contact.</p><div className="planner-mapping"><label><span>Phone number<small>Match to a workspace contact</small></span><select value={phoneColumn} onChange={event => setPhoneColumn(event.target.value)}><option value="">Choose a column</option>{columns.map(column => <option key={column}>{column}</option>)}</select></label>{variables.filter(isName).map(variable => <div className="planner-fixed" key={variable}><span>{variable}<small>Fixed contact field</small></span><strong>Contact name</strong></div>)}{dynamic.map(variable => <label key={variable}><span>{variable}<small>Campaign CSV value</small></span><select value={mapping[variable] || ''} onChange={event => setMapping({ ...mapping, [variable]: event.target.value })}><option value="">Choose a column</option>{columns.map(column => <option key={column}>{column}</option>)}</select></label>)}</div>{dynamic.some(variable => mapping[variable] && mapping[variable] === phoneColumn) && <p className="form-error">Choose a different column from the phone number for each message value.</p>}<p className="planner-hint">Only bracketed placeholders in saved draft messages are previewed here; they are not Meta template variables yet.</p></>}
        {step === 3 && <><h3>Review your campaign</h3><p><strong>{campaignName.trim() || 'Campaign name not provided'}</strong> · {groupId ? groups.find(group => group.id === groupId)?.name : 'All contacts'}</p>{(!campaignName.trim() || !template) && <p className="planner-hint">Still needed: {[!campaignName.trim() && 'campaign name', !template && 'message'].filter(Boolean).join(' and ')}. Return to the first step to add them.</p>}{fileName ? <><p>{eligible.length} ready to preview · {results.length-eligible.length} need attention{groupId ? ` · ${missingGroup} group ${missingGroup === 1 ? 'member' : 'members'} absent from the recipient list` : ''}</p><div className="planner-review">{results.map((result,index) => <button key={index} type="button" className={selected === index ? 'selected' : ''} onClick={() => setSelected(index)}><span><strong>{result.contact?.name || 'Unknown contact'}</strong><small>{result.row[phoneColumn] || 'No phone'}{result.reason ? ` · ${result.reason}` : ''}</small></span><b>{result.reason ? 'Needs attention' : 'Ready'}</b></button>)}</div><p className="planner-hint">Rows outside the group, missing values, duplicate matches and opted-out contacts are excluded from the ready count. Contact consent must also be checked before sending.</p></> : <p className="planner-hint">No CSV selected. The group or contacts would form the audience; any values in the message still need to be supplied before sending.</p>}</>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="planner-actions">{step > 0 && <button type="button" className="secondary-button" onClick={() => setStep(step === 3 && !fileName ? 1 : step-1)}>← Back</button>}<span/>{step < 3 && <button type="button" className="text-button" onClick={() => { setError(''); if (step === 1) { setFileName(''); setColumns([]); setRows([]); setPhoneColumn(''); setMapping({}); setSelected(0); setStep(3); } else setStep(step+1); }}>{step === 1 ? 'Skip recipients' : 'Skip for now'}</button>}{step < 3 ? <button type="button" className="primary-button" disabled={!canContinue} onClick={() => { setError(''); setStep(step+1); }}>Continue →</button> : <button type="button" className="primary-button" onClick={() => setConfirmation(1)}>Preview send confirmation</button>}</div>
      </section><aside className="planner-preview"><div className="planner-preview-title"><div><p className="dialog-eyebrow">MESSAGE PREVIEW</p><h3>See it come together</h3><p>Illustrative WhatsApp preview</p></div><MessageCircle size={22}/></div><div className="planner-phone"><div className="planner-phone-header"><span>‹</span><span className="planner-avatar">B</span><span><strong>Your business</strong><small>Business account</small></span></div><div className="planner-chat"><span> TODAY </span><div><p>{preview}</p><small>12:00 ✓✓</small></div></div></div><p>{selectedResult?.contact ? `Previewing for ${selectedResult.contact.name}${selectedResult.reason ? ' · needs attention' : ''}` : 'Select a matched contact to preview their message.'}</p></aside></div>
    </>}
  </dialog>;
}
