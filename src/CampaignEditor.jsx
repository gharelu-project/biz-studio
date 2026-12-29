import React, { useEffect, useRef, useState } from 'react';
import { SenderAvatar } from './Accounts';

export function CampaignEditor({ campaign, canEdit, request, onClose, onSaved, onDeleted }) {
  const dialog = useRef(null);
  const [detail, setDetail] = useState(null);
  const [groups, setGroups] = useState([]);
  const [senders, setSenders] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [groupIds, setGroupIds] = useState([]);
  const [senderId, setSenderId] = useState('');
  const [message, setMessage] = useState('');
  const [review, setReview] = useState(null);
  const [editing, setEditing] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [roster, setRoster] = useState([]);
  const [chosenContacts, setChosenContacts] = useState([]);
  const [audienceError, setAudienceError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const [campaignData, senderData, groupData, templateData] = await Promise.all([
        request('GET', `/campaigns/${encodeURIComponent(campaign.id)}`, null, controller.signal),
        request('GET', '/senders', null, controller.signal),
        request('GET', '/groups', null, controller.signal).catch(error => { if (error.name === 'AbortError') throw error; return []; }),
        request('GET', '/templates', null, controller.signal).catch(error => { if (error.name === 'AbortError') throw error; return []; }),
      ]);
      setDetail(campaignData);
      if (canEdit) {
        try {
          const [rosterData, contactPage] = await Promise.all([
            request('GET', `/campaigns/${encodeURIComponent(campaign.id)}/roster`, null, controller.signal),
            request('GET', '/contacts?limit=200', null, controller.signal),
          ]);
          setRoster(rosterData);
          setContacts(contactPage.items);
          setChosenContacts(rosterData.filter(row => !row.excluded).map(row => row.contact_id));
          setAudienceError(contactPage.next_cursor ? 'Showing the first 200 contacts. Use groups to include others.' : '');
        } catch (err) {
          if (err.name === 'AbortError') throw err;
          setAudienceError('Contact selection is unavailable for this account.');
        }
      }
      setSenders(senderData.filter(sender => sender.state === 'connected'));
      setGroups(groupData);
      setTemplates(templateData);
    }
    load().catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [campaign.id, request, revision]);

  async function addAudience() {
    setBusy(true); setError('');
    try {
      await request('PATCH', `/campaigns/${encodeURIComponent(campaign.id)}/roster`, { add_group_ids: groupIds });
      setGroupIds([]); setRevision(value => value + 1); onSaved();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function saveContacts() {
    setBusy(true); setError('');
    try {
      const existing = new Set(roster.map(row => row.contact_id));
      await request('PATCH', `/campaigns/${encodeURIComponent(campaign.id)}/roster`, {
        add_contact_ids: chosenContacts.filter(id => !existing.has(id)),
        include_contact_ids: roster.filter(row => row.excluded && chosenContacts.includes(row.contact_id)).map(row => row.contact_id),
        exclude_contact_ids: roster.filter(row => !row.excluded && !chosenContacts.includes(row.contact_id)).map(row => row.contact_id),
      });
      setRevision(value => value + 1); onSaved();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function editDraft(id) {
    setBusy(true); setError('');
    try {
      const draft = await request('GET', `/sends/${encodeURIComponent(id)}`);
      if (draft.body == null) throw new Error('Only the sender can edit this draft.');
      setEditing(id); setSenderId(draft.sender_id); setMessage(draft.body); setReview(null);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function createDraft(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await request(editing ? 'PATCH' : 'POST', editing ? `/sends/${encodeURIComponent(editing)}` : `/campaigns/${encodeURIComponent(campaign.id)}/sends`, { sender_id: senderId, body: message, purpose: 'announcement' });
      setEditing(null); setMessage(''); setRevision(value => value + 1); onSaved();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function reviewDraft(id) {
    setBusy(true); setError('');
    try { setReview(await request('POST', `/sends/${encodeURIComponent(id)}/review`)); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function deleteCampaign() {
    setBusy(true); setError('');
    try { await request('DELETE', `/campaigns/${encodeURIComponent(campaign.id)}`); onDeleted(); }
    catch (err) { setError(err.message); setBusy(false); }
  }

  const selectedSender = senders.find(sender => sender.id === senderId);
  return <dialog className="edit-dialog campaign-dialog" ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">CAMPAIGN</p><h2>{campaign.name}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close" disabled={busy}>×</button></div>
    {!detail ? <p role="status">{error || 'Loading campaign…'}</p> : <>
      <div className="campaign-block"><h3>Audience</h3><p>{detail.roster_size} {detail.roster_size === 1 ? 'contact' : 'contacts'} in this campaign.</p>
        {canEdit && (groups.length > 0 ? <><div className="contact-picker">{groups.map(group => <label className="contact-option" key={group.id}><input type="checkbox" checked={groupIds.includes(group.id)} onChange={event => setGroupIds(event.target.checked ? [...groupIds, group.id] : groupIds.filter(id => id !== group.id))} /><span>{group.name}<small>{group.member_count} {group.member_count === 1 ? 'contact' : 'contacts'}</small></span></label>)}</div><button className="secondary-button" disabled={busy || !groupIds.length} onClick={addAudience}>Add selected groups</button></> : <p>Create a contact group to add an audience.</p>)}
        {canEdit && contacts.length > 0 && <details className="contact-details"><summary>Select individual contacts</summary><div className="contact-picker">{contacts.map(contact => <label className="contact-option" key={contact.id}><input type="checkbox" checked={chosenContacts.includes(contact.id)} onChange={event => setChosenContacts(event.target.checked ? [...chosenContacts, contact.id] : chosenContacts.filter(id => id !== contact.id))} /><span>{contact.name}<small>{contact.phone_e164}</small></span></label>)}</div><button className="secondary-button" disabled={busy} onClick={saveContacts}>Save contact selection</button></details>}
        {audienceError && <p>{audienceError}</p>}
      </div>
      <div className="campaign-block"><h3>Message drafts</h3>
        {detail.sends.length > 0 && <ul className="draft-list">{detail.sends.map(send => <li key={send.id}><span>{send.purpose} · {send.state}</span>{canEdit && send.state === 'draft' && <span className="draft-actions"><button className="text-button" disabled={busy} onClick={() => editDraft(send.id)}>Edit</button><button className="text-button" disabled={busy} onClick={() => reviewDraft(send.id)}>Review</button></span>}</li>)}</ul>}
        {canEdit && (senders.length ? <form onSubmit={createDraft}>
          <label>WhatsApp account<select required value={senderId} onChange={event => setSenderId(event.target.value)}><option value="">Select an account</option>{senders.map(sender => <option key={sender.id} value={sender.id}>{sender.label} · {sender.phone}</option>)}</select></label>
          {selectedSender && <div className="selected-sender"><SenderAvatar sender={selectedSender}/><span><strong>{selectedSender.label || selectedSender.name}</strong><small>{selectedSender.phone}</small></span></div>}
          {templates.length > 0 && <label>Start with a saved message<select defaultValue="" onChange={event => { const selected = templates.find(template => template.id === event.target.value); if (selected) setMessage(selected.body); }}><option value="">Choose a template</option>{templates.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}</select></label>}
          <label>Message<textarea required rows={4} maxLength={4096} value={message} onChange={event => setMessage(event.target.value)} /></label>
          <button className="primary-button" disabled={busy}>{editing ? 'Update draft' : 'Save draft'}</button>{editing && <button type="button" className="text-button" onClick={() => { setEditing(null); setMessage(''); }}>Cancel editing</button>}
        </form> : <p>A connected WhatsApp account is needed to prepare a message draft. Real account connection is still being set up.</p>)}
      </div>
      {review && <div className="review-panel" role="status"><strong>Audience review</strong><p>{review.eligible} eligible · {review.excluded} excluded</p>{review.example && <p>Example for {review.example.name}: {review.example.text}</p>}</div>}
      {canEdit && <div className="campaign-delete"><div><strong>{confirmDelete ? 'Delete this campaign?' : 'Delete campaign'}</strong><p>{confirmDelete ? 'It will disappear from your workspace. Messages already being sent are not cancelled.' : 'Remove this campaign from your workspace.'}</p></div>{confirmDelete ? <div className="campaign-delete-actions"><button type="button" className="secondary-button" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button><button type="button" className="danger-button" disabled={busy} onClick={deleteCampaign}>{busy ? 'Deleting…' : 'Confirm delete'}</button></div> : <button type="button" className="secondary-button" onClick={() => setConfirmDelete(true)}>Delete campaign</button>}</div>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </>}
  </dialog>;
}
