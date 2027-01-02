import React, { useEffect, useRef, useState } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';

const label = account => `${account.account_label} · ${(account.phones || [account.phone]).filter(Boolean).join(', ') || 'Number unavailable'}`;
const encodedImage = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = () => reject(new Error('Could not read the sample image.'));
  reader.readAsDataURL(file);
});

function CreateTemplate({ accounts, request, onClose, onCreated }) {
  const dialog = useRef(null);
  const [connection, setConnection] = useState(accounts[0]?.id || '');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('MARKETING');
  const [language, setLanguage] = useState('en_US');
  const [body, setBody] = useState('');
  const [examples, setExamples] = useState({});
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [buttonUrl, setButtonUrl] = useState('');
  const [phoneText, setPhoneText] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [quickReply, setQuickReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const indices = [...new Set([...body.matchAll(/\{\{([1-9][0-9]?)\}\}/g)].map(m => Number(m[1])))].sort((a, b) => a - b);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => { if (!image) { setImageUrl(''); return; } const url = URL.createObjectURL(image); setImageUrl(url); return () => URL.revokeObjectURL(url); }, [image]);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try {
      if (image && (!['image/jpeg', 'image/png'].includes(image.type) || image.size > 5000000)) throw new Error('Choose a JPEG or PNG image up to 5 MB.');
      const payload = { name, category, language, body, examples: indices.map(i => examples[i] || ''), image_type: image?.type || '', image_base64: image ? await encodedImage(image) : '', button_text: buttonText.trim(), button_url: buttonUrl.trim(), phone_button_text: phoneText.trim(), phone_button_number: phoneNumber.trim(), quick_reply_text: quickReply.trim() };
      const result = await request('POST', `/meta/connections/${encodeURIComponent(connection)}/meta-templates`, payload);
      onCreated(result);
    } catch (err) { setError(err.message); setBusy(false); }
  }
  return <dialog ref={dialog} className="edit-dialog meta-template-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">WHATSAPP TEMPLATES</p><h2>Create template</h2><p className="dialog-subtitle">Submit a template to Meta for the selected account.</p></div><button type="button" className="icon-button" onClick={onClose} disabled={busy} aria-label="Close"><X size={17}/></button></div>
    <form onSubmit={submit} className="meta-template-form">
      <label>WhatsApp account<select required value={connection} onChange={event => setConnection(event.target.value)}>{accounts.map(account => <option key={account.id} value={account.id}>{label(account)}</option>)}</select></label>
      <div className="meta-template-fields"><label>Template name<input required pattern="[a-z0-9_]+" maxLength="120" value={name} onChange={event => setName(event.target.value)} placeholder="e.g. summer_offer"/></label><label>Category<select value={category} onChange={event => setCategory(event.target.value)}><option value="MARKETING">Marketing</option><option value="UTILITY">Utility</option></select></label><label>Language<select value={language} onChange={event => setLanguage(event.target.value)}><option value="en_US">English (US)</option><option value="en">English</option><option value="hi">Hindi</option></select></label></div>
      <label>Sample image (optional)<input type="file" accept="image/jpeg,image/png" onChange={event => setImage(event.target.files?.[0] || null)}/><small>A sample for Meta’s review. Choose an image at send time.</small></label>
      <label>Message<textarea required maxLength="1024" rows="5" value={body} onChange={event => setBody(event.target.value)} placeholder={'Hi {{1}}, here is our latest update.'}/><small>Use numbered variables such as {'{{1}}'} and {'{{2}}'}.</small></label>
      {indices.map(index => <label key={index}>Example for {'{{' + index + '}}'}<input required value={examples[index] || ''} onChange={event => setExamples(current => ({ ...current, [index]: event.target.value }))}/></label>)}
      <div className="meta-template-fields"><label>Website button label (optional)<input maxLength="25" value={buttonText} onChange={event => setButtonText(event.target.value)} placeholder="Learn more"/></label><label>Website URL<input type="url" value={buttonUrl} onChange={event => setButtonUrl(event.target.value)} placeholder="https://example.com"/></label></div>
      <div className="meta-template-fields"><label>Call button label (optional)<input maxLength="25" value={phoneText} onChange={event => setPhoneText(event.target.value)} placeholder="Call us"/></label><label>Call phone number<input type="tel" value={phoneNumber} onChange={event => setPhoneNumber(event.target.value)} placeholder="+91…"/></label><label>Quick reply label (optional)<input maxLength="25" value={quickReply} onChange={event => setQuickReply(event.target.value)} placeholder="Interested"/></label></div><div className="meta-submission-preview"><strong>Message preview</strong><div className="meta-submission-bubble">{imageUrl && <img src={imageUrl} alt="Selected sample"/>}<p>{body || 'Your message will appear here.'}</p>{buttonText && <div>↗ {buttonText}</div>}{phoneText && <div>☎ {phoneText}</div>}{quickReply && <div>↩ {quickReply}</div>}</div></div><p className="form-help">Meta reviews the template before it can be sent. Website links must be fixed HTTPS URLs.</p>{error && <p role="alert" className="form-error">{error}</p>}
      <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" disabled={busy || !connection}>{busy ? 'Submitting…' : 'Submit to Meta'}</button></div>
    </form>
  </dialog>;
}

function TemplateDetails({ template, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const body = template.components?.find(component => component.type === 'BODY')?.text || template.body || '';
  const header = template.components?.find(component => component.type === 'HEADER');
  const buttons = template.components?.find(component => component.type === 'BUTTONS')?.buttons || [];
  return <dialog ref={dialog} className="edit-dialog number-details-dialog" onCancel={event => { event.preventDefault(); onClose(); }}><div className="dialog-heading"><div><p className="dialog-eyebrow">TEMPLATE DETAILS</p><h2>{template.name}</h2><p className="dialog-subtitle">{label(template.account)}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={17}/></button></div><div className="number-dialog-details"><div><small>Status</small><strong>{template.status || 'Unknown'}</strong></div><div><small>Category</small><strong>{template.category || '—'}</strong></div><div><small>Language</small><strong>{template.language || '—'}</strong></div><div><small>Header</small><strong>{header?.format || 'None'}</strong></div></div><section className="number-dialog-section"><h3>Message</h3><p className="meta-template-message">{body}</p></section>{buttons.length > 0 && <section className="number-dialog-section"><h3>Buttons</h3>{buttons.map((button, index) => <p key={index}>{button.text} · {button.type?.replaceAll('_', ' ')}{button.url ? ` · ${button.url}` : ''}{button.phone_number ? ` · ${button.phone_number}` : ''}</p>)}</section>}</dialog>;
}

export function MetaTemplates({ request, drafts, draftStatus, canEdit, onEditDraft }) {
  const [accounts, setAccounts] = useState([]);
  const [rows, setRows] = useState([]);
  const [failures, setFailures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accountFilter, setAccountFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('name');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setFailures([]);
      try {
        const numbers = await request('GET', '/meta/template-accounts', null, controller.signal);
        const byAccount = new Map();
        for (const number of numbers.filter(n => ['authorized','registered','registration_unknown','manual_pending','coexistence_subscribed'].includes(n.state))) {
          const account = byAccount.get(number.meta_account_id);
          if (account) { if (number.phone && !account.phones.includes(number.phone)) account.phones.push(number.phone); }
          else byAccount.set(number.meta_account_id, { ...number, phones: number.phone ? [number.phone] : [] });
        }
        const unique = [...byAccount.values()];
        setAccounts(unique);
        const responses = await Promise.allSettled(unique.map(account => request('GET', `/meta/connections/${encodeURIComponent(account.id)}/meta-templates`, null, controller.signal)));
        if (controller.signal.aborted) return;
        setRows(responses.flatMap((response, index) => response.status === 'fulfilled' ? response.value.map(template => ({ ...template, account: unique[index] })) : []));
        setFailures(responses.flatMap((response, index) => response.status === 'rejected' ? [label(unique[index])] : []));
      } catch (error) { if (!controller.signal.aborted) setFailures([error.message]); }
      if (!controller.signal.aborted) setLoading(false);
    }
    load(); return () => controller.abort();
  }, [request, revision]);
  const allRows = [...rows.map(row => ({ ...row, source: 'Meta' })), ...drafts.map(draft => ({ ...draft, status: 'DRAFT', source: 'Studio', account: null }))];
  const extraStatuses = [...new Set(rows.map(row => row.status).filter(status => status && !['APPROVED', 'PENDING', 'REJECTED', 'PAUSED', 'DISABLED', 'IN_APPEAL', 'DRAFT'].includes(status)))].sort();
  const visible = allRows.filter(row => (accountFilter === 'all' || row.account?.meta_account_id === accountFilter) && (statusFilter === 'all' || row.status === statusFilter) && `${row.name} ${row.category || ''} ${row.account?.account_label || ''}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => String(sort === 'account' ? a.account?.account_label || '' : a[sort] || '').localeCompare(String(sort === 'account' ? b.account?.account_label || '' : b[sort] || '')));
  return <><div className="page-heading"><div><p className="eyebrow">WHATSAPP BUSINESS</p><h1>Templates</h1><p className="page-description">Manage templates across your connected WhatsApp accounts.</p></div><div className="heading-actions"><button className="secondary-button" onClick={() => setRevision(n => n + 1)}><RefreshCw size={16}/> Refresh</button>{canEdit && <button className="primary-button" disabled={!accounts.length} onClick={() => setCreating(true)}><Plus size={16}/> New template</button>}</div></div>
    {notice && <p role="status" className="notice-panel">{notice}</p>}{draftStatus && !draftStatus.includes('Loading') && <p role="alert" className="state-panel">Could not load Studio drafts: {draftStatus}</p>}{failures.length > 0 && <p role="alert" className="state-panel">Could not load templates for: {failures.join(', ')}. Other accounts are shown below.</p>}
    <div className="meta-templates-toolbar"><input type="search" aria-label="Search templates" placeholder="Search templates" value={query} onChange={e => setQuery(e.target.value)}/><select aria-label="Filter by account" value={accountFilter} onChange={e => setAccountFilter(e.target.value)}><option value="all">All accounts</option>{accounts.map(a => <option key={a.id} value={a.meta_account_id}>{label(a)}</option>)}</select><select aria-label="Filter by status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="all">All statuses</option><option value="APPROVED">Approved</option><option value="PENDING">In review</option><option value="REJECTED">Rejected</option><option value="PAUSED">Paused</option><option value="DISABLED">Disabled</option><option value="IN_APPEAL">In appeal</option><option value="DRAFT">Studio drafts</option>{extraStatuses.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select><select aria-label="Sort templates" value={sort} onChange={e => setSort(e.target.value)}><option value="name">Sort by name</option><option value="account">Sort by account</option><option value="status">Sort by status</option><option value="category">Sort by category</option></select></div>
    <div className="meta-template-table-wrap"><table className="meta-template-table"><thead><tr><th>Template</th><th>Account</th><th>Category</th><th>Language</th><th>Status</th><th></th></tr></thead><tbody>{visible.map((row, index) => <tr key={`${row.account?.id || 'draft'}-${row.id || row.name}-${index}`}><td><strong>{row.name}</strong><small>{row.components?.find(c => c.type === 'BODY')?.text || row.body || ''}</small></td><td>{row.account ? label(row.account) : 'Studio draft'}</td><td>{row.category || '—'}</td><td>{row.language || '—'}</td><td><span className="sender-status">{row.status || 'Unknown'}</span></td><td>{row.source === 'Studio' ? (canEdit && <button className="text-button" onClick={() => onEditDraft(row)}>Edit</button>) : <button className="text-button" onClick={() => setDetail(row)}>View</button>}</td></tr>)}</tbody></table>{loading ? <p className="meta-template-empty">Loading templates from Meta…</p> : !visible.length && <p className="meta-template-empty">No templates match your filters.</p>}</div>
    {detail && <TemplateDetails template={detail} onClose={() => setDetail(null)}/>}
    {creating && <CreateTemplate accounts={accounts} request={request} onClose={() => setCreating(false)} onCreated={result => { setCreating(false); setNotice(`Submitted to Meta${result.status ? ` · ${result.status}` : ''}. Refresh for the latest review status.`); setRevision(n => n + 1); }}/>}</>;
}
