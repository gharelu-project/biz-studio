import React, { useRef, useState, useEffect } from 'react';
import { MetaSignup } from './MetaSignup';
import { MetaManual } from './MetaManual';
import { MetaDevSettings } from './MetaDevSettings';
import { MetaTestMessage } from './MetaTestMessage';
import { ArrowRight, Building2, CircleHelp, KeyRound, LogIn, MessageSquareText, Plus, ShieldCheck, Smartphone, UserRound, X } from 'lucide-react';

const choices = [
  { id: 'new', title: 'A new number', description: 'I have a number I want to start using for my business.', icon: Plus, detail: 'Use a new or available phone number to connect with your customers.' },
  { id: 'business', title: 'WhatsApp Business app', description: 'I already use the WhatsApp Business app on my phone.', icon: Smartphone, detail: 'You may be able to keep chatting in the WhatsApp Business app while using this number with Sandesh. Meta will check if your number is eligible.' },
  { id: 'existing', title: 'Another business service', description: 'I already use another service to message customers on WhatsApp.', icon: Building2, detail: 'For businesses that already use another service to manage WhatsApp messages.' },
  { id: 'personal', title: 'Personal WhatsApp', description: 'I use the regular WhatsApp app on my phone.', icon: UserRound, detail: 'For a number you currently use for personal chats. Connecting through an unofficial service could put your WhatsApp account at risk.' },
];

export function SenderAvatar({ sender }) {
  const name = sender.label || sender.name || 'WhatsApp';
  return <span className="sender-avatar" aria-hidden="true">{sender.profile_photo_url ? <img src={sender.profile_photo_url} alt="" /> : name.trim().slice(0, 1).toUpperCase()}</span>;
}

function ConnectionPreview({ onClose, request, onSaved, canManage }) {
  const dialog = useRef(null);
  const [choice, setChoice] = useState(null);
  const [method, setMethod] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="edit-dialog connection-dialog" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading"><div>{choice && <span className={`connection-option-icon option-${choices.indexOf(choice)} connection-selected-icon`}><choice.icon size={22}/></span>}<p className="dialog-eyebrow">{choice ? 'YOUR CONNECTION' : 'ADD A NUMBER'}</p><h2>{choice ? choice.title : 'Let’s connect your number'}</h2><p className="dialog-subtitle">{choice ? choice.detail : 'First, tell us how you use WhatsApp today.'}</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={17}/></button></div>
    {!choice ? <div className="connection-options">{choices.map((item, index) => <button key={item.id} className="connection-option" onClick={() => setChoice(item)}><span className={`connection-option-icon option-${index}`}><item.icon size={19}/></span><span><strong>{item.title}</strong><small>{item.description}</small></span><ArrowRight size={16}/></button>)}</div> : choice.id === 'personal' ? <div className="connection-preview-note"><strong>Connection coming soon</strong><p>This option is not available yet.</p></div> : !canManage ? <div className="connection-preview-note"><strong>Ask an administrator to connect a number</strong><p>Your workspace role does not have permission to manage numbers.</p></div> : choice.id === 'existing' && !method ? <div className="connection-methods"><p className="connection-methods-heading">Choose how to connect</p><button className="connection-method" onClick={() => setMethod('signup')}><span className="connection-method-icon"><LogIn size={20}/></span><span><strong>Connect with Meta</strong><small>Sign in and allow access to your number. No token needed.</small></span><ArrowRight size={17}/></button><button className="connection-method" onClick={() => setMethod('manual')}><span className="connection-method-icon manual"><KeyRound size={20}/></span><span><strong>Use my Meta app details</strong><small>Enter the details from an app your business manages.</small></span><ArrowRight size={17}/></button></div> : method === 'manual' ? <MetaManual request={request} onSaved={onSaved}/> : <MetaSignup request={request} onSaved={onSaved} coexistence={choice.id === 'business'}/>}
    <div className="connection-dialog-footer">{choice ? <button className="secondary-button" onClick={() => { if (method) setMethod(''); else setChoice(null); }}>← {method ? 'Back to connection methods' : 'Back to options'}</button> : <span>Choose the option that feels closest to your business.</span>}</div>
  </dialog>;
}

function MetaNumber({ sender, request, onUpdated, onRemoved, canManage, devEnabled, selected, onSelect }) {
  const [profileName, setProfileName] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsDialog = useRef(null);
  useEffect(() => { if (selected && detailsOpen) detailsDialog.current?.showModal(); }, [selected, detailsOpen]);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [pinRetired, setPinRetired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setProfileName('');
    request('GET', `/meta/connections/${encodeURIComponent(sender.id)}/profile`, null, controller.signal)
      .then(profile => setProfileName(profile.name || ''))
      .catch(() => {});
    return () => controller.abort();
  }, [request, sender.id]);
  const states = { authorized: 'Setup incomplete', manual_pending: 'Details saved · messaging setup incomplete', coexistence_pending: 'Setup incomplete', coexistence_subscribed: 'Connected', coexistence_subscription_unknown: 'Setup needs attention', subscribing: 'Setting up', registering: 'Setting up', registered: devEnabled ? 'Connected · test mode' : 'Connected', subscription_unknown: 'Setup needs attention', registration_unknown: 'Setup needs attention' };
  async function setupBusinessApp() {
    setBusy(true); setError('');
    try { await request('POST', `/meta/connections/${encodeURIComponent(sender.id)}/coexistence-subscribe`); onUpdated(); }
    catch (err) { setError(err.message); onUpdated(); }
    finally { setBusy(false); }
  }
  async function register(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await request('POST', `/meta/connections/${encodeURIComponent(sender.id)}/register`, pinRetired ? { pin_retired: true } : { pin });
      setPin(''); setPinRetired(false); setOpen(false); onUpdated();
    } catch (err) { setError(err.message); onUpdated(); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true); setError('');
    try {
      await request('DELETE', `/meta/connections/${encodeURIComponent(sender.id)}`);
      onRemoved(sender.id);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <article className="meta-number-entry"><button type="button" className={`meta-number-row${selected ? ' selected' : ''}`} onClick={() => { onSelect(); setDetailsOpen(true); }} aria-pressed={selected}><SenderAvatar sender={{ label: profileName || 'Meta' }}/><span className="meta-number-summary"><strong>{profileName || 'WhatsApp number'}</strong><small>{sender.phone || 'Number unavailable'}</small></span><span className="sender-status">{states[sender.state] || 'Setup needs attention'}</span></button>
    {selected && <aside className="meta-number-details" aria-label="Number details"><h3>Number details</h3><div className="meta-number-detail-grid"><div><small>Display name</small><strong>{profileName || 'Unavailable'}</strong></div><div><small>Phone number</small><strong>{sender.phone || 'Unavailable'}</strong></div><div><small>Status</small><strong>{states[sender.state] || 'Setup needs attention'}</strong></div><div><small>WhatsApp account ID</small><strong>{sender.meta_account_id || 'Unavailable'}</strong></div><div><small>Phone number ID</small><strong>{sender.meta_phone_id || 'Unavailable'}</strong></div><div><small>Connected on</small><strong>{sender.connected_at ? new Date(sender.connected_at).toLocaleDateString() : 'Unavailable'}</strong></div></div>
    <button className="secondary-button" type="button" onClick={() => setDetailsOpen(true)}>Manage number</button>
    {detailsOpen && <dialog ref={detailsDialog} className="edit-dialog number-details-dialog" onCancel={event => { event.preventDefault(); if (!busy && !sendingTest) setDetailsOpen(false); }}><div className="dialog-heading number-dialog-heading"><div className="number-dialog-identity"><SenderAvatar sender={{ label: profileName || 'Meta' }}/><div><p className="dialog-eyebrow">WHATSAPP BUSINESS NUMBER</p><h2>{profileName || 'WhatsApp number'}</h2><p className="dialog-subtitle">{sender.phone || 'Number unavailable'}</p></div></div><button className="icon-button" type="button" aria-label="Close" disabled={busy || sendingTest} onClick={() => setDetailsOpen(false)}><X size={17}/></button></div>
    <div className="number-dialog-status"><ShieldCheck size={18} aria-hidden="true"/><div><strong>{states[sender.state] || 'Setup needs attention'}</strong><span>Connection status</span></div></div>
    <section className="number-dialog-section" aria-label="Connection details"><div className="number-dialog-section-heading"><div><h3>Connection details</h3><p>Details associated with this WhatsApp number.</p></div></div><div className="number-dialog-details"><div><small>Display name</small><strong>{profileName || 'Unavailable'}</strong></div><div><small>Phone number</small><strong>{sender.phone || 'Unavailable'}</strong></div><div><small>WhatsApp account ID</small><strong>{sender.meta_account_id || 'Unavailable'}</strong></div><div><small>Phone number ID</small><strong>{sender.meta_phone_id || 'Unavailable'}</strong></div><div><small>Connected on</small><strong>{sender.connected_at ? new Date(sender.connected_at).toLocaleDateString() : 'Unavailable'}</strong></div></div></section>
    <section className="number-dialog-section number-dialog-actions"><div className="number-dialog-section-heading"><div><h3>Manage number</h3><p>Set up and test this connection.</p></div></div><div className="meta-number-actions">
    {sender.state === 'authorized' && canManage && !open && <button className="secondary-button" onClick={() => setOpen(true)}>Finish setup</button>}
    {sender.state === 'coexistence_pending' && canManage && <button className="secondary-button" disabled={busy} onClick={setupBusinessApp}>{busy ? 'Setting up…' : 'Continue setup'}</button>}
    {canManage && devEnabled && ['authorized', 'registered', 'registration_unknown', 'manual_pending', 'coexistence_subscribed'].includes(sender.state) && !showTest && <button className="secondary-button" type="button" onClick={() => setShowTest(true)}><MessageSquareText size={16} aria-hidden="true"/> Send test message</button>}
    {canManage && !confirmRemove && <button className="text-button" type="button" disabled={busy || sendingTest || ['subscribing', 'registering'].includes(sender.state)} onClick={() => setConfirmRemove(true)}>Remove from workspace</button>}
    </div>
    {sender.state === 'coexistence_subscribed' && <p className="number-dialog-note">New text messages appear in Inbox. Past chats and media are not imported yet.</p>}
    {showTest && !confirmRemove && <MetaTestMessage sender={sender} request={request} onClose={() => setShowTest(false)} onSendingChange={setSendingTest}/>}
    {sender.state === 'authorized' && open && <form className="meta-registration" onSubmit={register}><strong>Finish setting up this number</strong><p>Check your number in <a href="https://business.facebook.com/wa/manage/" target="_blank" rel="noopener noreferrer">WhatsApp Manager ↗</a>. Open its settings and look for “Two-step verification.”</p><p>If you see that setting, use your six-digit PIN. Forgot it? Choose “Change PIN” there to set a new one. If your number has no PIN yet, choose one and keep it safe.</p><label className="meta-pin-choice"><input type="checkbox" checked={pinRetired} onChange={event => { setPinRetired(event.target.checked); setPin(''); }}/> Meta no longer shows “Two-step verification” for this number</label>{pinRetired ? <p>Meta has retired the PIN for eligible numbers. You won’t need to remember one for this step.</p> : <label>Six-digit PIN<input type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength="6" required value={pin} onChange={event => setPin(event.target.value)}/></label>}<div className="heading-actions"><button className="primary-button" disabled={busy || (!pinRetired && !/^[0-9]{6}$/.test(pin))}>Finish setup</button><button className="secondary-button" type="button" disabled={busy} onClick={() => { setPin(''); setPinRetired(false); setOpen(false); }}>Cancel</button></div></form>}
    {canManage && confirmRemove && <div role="group" aria-label="Confirm removal"><p>Remove this number and its saved authorization from this workspace? Connections in other workspaces remain. This does not delete the number, revoke access in Meta, or cancel messages already being sent.</p><div className="heading-actions"><button className="secondary-button" type="button" disabled={busy} onClick={remove}>{busy ? 'Removing…' : 'Confirm removal'}</button><button className="text-button" type="button" disabled={busy} onClick={() => setConfirmRemove(false)}>Cancel</button></div></div>}
    {error && <p role="alert">{error}</p>}
    </section></dialog>}
  </aside>}</article>;
}

export function Accounts({ items, status, capabilities, retry, request, canManage, activateTestHost }) {
  const [preview, setPreview] = useState(false);
  const [devSettings, setDevSettings] = useState(false);
  const [devEnabled, setDevEnabled] = useState(false);
  const [metaItems, setMetaItems] = useState([]);
  const [selectedNumber, setSelectedNumber] = useState('');
  const [metaError, setMetaError] = useState('');
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaRevision, setMetaRevision] = useState(0);
  useEffect(() => {
    if (!canManage) { setDevEnabled(false); return; }
    const controller = new AbortController();
    request('GET', '/meta/test-messages-enabled', null, controller.signal).then(data => setDevEnabled(data.enabled)).catch(() => setDevEnabled(false));
    return () => controller.abort();
  }, [request, canManage]);
  useEffect(() => {
    const controller = new AbortController();
    setMetaLoading(true);
    request('GET', '/meta/connections', null, controller.signal)
      .then(rows => { setMetaItems(rows); setMetaError(''); setMetaLoading(false); })
      .catch(error => { if (error.name !== 'AbortError') { setMetaError(error.message); setMetaLoading(false); } });
    return () => controller.abort();
  }, [request, metaRevision]);
  return <>
    <div className="page-heading"><div><p className="eyebrow">WHATSAPP BUSINESS</p><h1>WhatsApp accounts</h1><p className="page-description">Connect and manage the numbers your business uses to message customers.</p></div><div className="heading-actions">{canManage && <button className="secondary-button" onClick={() => setDevSettings(true)}>Development settings</button>}<button className="primary-button" onClick={() => setPreview(true)}><Plus size={16}/> Add number</button></div></div>
    <div className="accounts-heading"><div><p className="accounts-kicker">YOUR WORKSPACE</p><h2>Your numbers</h2><p>Manage the WhatsApp numbers associated with this workspace.</p></div>{!status && !metaError && !metaLoading && <span className="accounts-count">{metaItems.length + items.length} {metaItems.length + items.length === 1 ? 'number' : 'numbers'}</span>}</div>
    {metaError && <div role="alert" className="state-panel">Could not refresh WhatsApp numbers: {metaError} <button className="text-button" onClick={() => setMetaRevision(value => value + 1)}>Try again</button></div>}
    {metaItems.length > 0 && <div className="meta-number-list">{metaItems.map(sender => <MetaNumber key={sender.id} selected={(metaItems.some(item => item.id === selectedNumber) ? selectedNumber : metaItems[0]?.id) === sender.id} onSelect={() => setSelectedNumber(sender.id)} sender={sender} request={request} canManage={canManage} devEnabled={devEnabled} onUpdated={() => setMetaRevision(value => value + 1)} onRemoved={id => { setMetaItems(rows => rows.filter(row => row.id !== id)); setMetaRevision(value => value + 1); }}/>)}</div>}
    {status ? <div role="status" className="state-panel">{status}{!status.includes('Loading') && <button className="text-button" onClick={retry}>Try again</button>}</div> : items.length ? <div className="sender-list">{items.map(sender => <article className="sender-card" key={sender.id}><SenderAvatar sender={sender}/><div className="sender-card-info"><div className="sender-card-title"><strong>{sender.label || sender.name || 'WhatsApp account'}</strong><span className={`sender-status ${sender.state === 'connected' && capabilities?.account_connection && capabilities.account_connection !== 'simulated' ? 'connected' : ''}`}>{sender.state === 'connected' ? !capabilities?.account_connection ? 'Connection type unavailable' : capabilities.account_connection === 'simulated' ? 'Simulated connection' : 'Connected' : (sender.state || 'Status unavailable').replaceAll('_', ' ')}</span></div><p>{sender.phone || 'Number unavailable'}</p></div></article>)}</div> : metaItems.length || metaError || metaLoading ? null : <div className="accounts-empty"><span className="accounts-empty-icon"><Smartphone size={22}/></span><strong>No WhatsApp numbers yet</strong><p>Connect a number to manage your WhatsApp messages in Studio.</p><button className="secondary-button" onClick={() => setPreview(true)}>Add your first number</button></div>}
    <div className="accounts-help"><CircleHelp size={20}/><div><strong>Not sure which option to choose?</strong><p>Explore the available setup paths before connecting a number.</p></div><button className="text-button" onClick={() => setPreview(true)}>Explore options →</button></div>
    {devSettings && <MetaDevSettings request={request} activateTestHost={activateTestHost} onClose={() => setDevSettings(false)}/>}
    {preview && <ConnectionPreview onClose={() => setPreview(false)} request={request} canManage={canManage} onSaved={() => setMetaRevision(value => value + 1)}/>}
  </>;
}
