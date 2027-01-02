import React, { useEffect, useRef, useState } from 'react';
import { PhoneNumberInput } from './PhoneNumberInput';
import { internationalNumber } from './contact-import';

const labels = { contacts: 'contact', groups: 'group', templates: 'template', campaigns: 'campaign' };

export function WorkspaceActions({ section, item, request, onClose, onSaved }) {
  const dialog = useRef(null);
  const [name, setName] = useState(item?.name || '');
  const [phone, setPhone] = useState(item?.phone_e164 || '');
  const [countryCode, setCountryCode] = useState('+91');
  const [category, setCategory] = useState(item?.category || 'General');
  const [body, setBody] = useState(item?.body || '');
  const [contacts, setContacts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [initial, setInitial] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(section === 'groups' && !!item);

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    if (section !== 'groups' || !item) return;
    const controller = new AbortController();
    async function loadContacts() {
      const all = [];
      let cursor = null;
      do {
        const result = await request('GET', `/contacts?limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, null, controller.signal);
        all.push(...result.items);
        cursor = result.next_cursor;
      } while (cursor);
      const ids = all.filter(contact => contact.group_ids.includes(item.id)).map(contact => contact.id);
      setContacts(all);
      setInitial(ids);
      setSelected(ids);
      setLoading(false);
    }
    loadContacts().catch(err => { if (err.name !== 'AbortError') { setError(err.message); setLoading(false); } });
    return () => controller.abort();
  }, [section, item?.id, request]);

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (section === 'contacts') {
        await request(item ? 'PATCH' : 'POST', item ? `/contacts/${encodeURIComponent(item.id)}` : '/contacts', item ? { name } : { name, phone: internationalNumber(countryCode, phone), country: 'IN' });
      } else if (section === 'groups') {
        if (item) {
          await request('PATCH', `/groups/${encodeURIComponent(item.id)}/members`, {
            add: selected.filter(id => !initial.includes(id)),
            remove: initial.filter(id => !selected.includes(id)),
          });
        } else await request('POST', '/groups', { name });
      } else if (section === 'templates') {
        await request(item ? 'PATCH' : 'POST', item ? `/templates/${encodeURIComponent(item.id)}` : '/templates', { name, category, body });
      } else if (section === 'campaigns') await request('POST', '/campaigns', { name });
      onSaved();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  const title = section === 'groups' && item ? 'Manage group contacts' : `${item ? 'Edit' : 'New'} ${labels[section]}`;
  return <dialog className="edit-dialog" ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">WHATSAPP</p><h2>{title}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close" disabled={busy}>×</button></div>
    <form onSubmit={save}>
      {section === 'groups' && item ? <>
        <p className="form-help">Choose contacts for {item.name}.</p>
        {loading ? <p role="status">Loading contacts…</p> : <div className="contact-picker">{contacts.length ? contacts.map(contact => <label className="contact-option" key={contact.id}><input type="checkbox" checked={selected.includes(contact.id)} onChange={event => setSelected(event.target.checked ? [...selected, contact.id] : selected.filter(id => id !== contact.id))} /><span>{contact.name}<small>{contact.phone_e164}</small></span></label>) : <p>Add contacts before adding them to a group.</p>}</div>}
      </> : <label>Name<input autoFocus required maxLength={section === 'groups' ? 80 : 120} value={name} onChange={event => setName(event.target.value)} /></label>}
      {section === 'contacts' && !item && <PhoneNumberInput countryCode={countryCode} onCountryCodeChange={setCountryCode} number={phone} onNumberChange={setPhone}/>}
      {section === 'templates' && <><label>Category<input required maxLength={40} value={category} onChange={event => setCategory(event.target.value)} /></label><label>Message<textarea required maxLength={4096} rows={6} value={body} onChange={event => setBody(event.target.value)} /></label><p className="form-help">This saves a message in your workspace. Meta template approval is not connected yet.</p></>}
      {section === 'campaigns' && <p className="form-help">Create a campaign to organise your audience and messages.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" disabled={busy || loading}>{busy ? 'Saving…' : item ? 'Save changes' : `Create ${labels[section]}`}</button></div>
    </form>
  </dialog>;
}
