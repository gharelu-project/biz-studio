import React, { useRef, useState, useEffect } from 'react';
import { ArrowRight, Building2, CircleHelp, Plus, Smartphone, UserRound, X } from 'lucide-react';

const choices = [
  { id: 'new', title: 'A new or available number', description: 'Set up a number for the WhatsApp Business Platform.', icon: Plus, detail: 'Meta guides you through choosing or creating business assets and verifying an eligible number.' },
  { id: 'business', title: 'WhatsApp Business app', description: 'Explore using your existing app number with the API.', icon: Smartphone, detail: 'Eligible businesses may be able to use the same number in the WhatsApp Business app and with the API. Meta checks eligibility during signup.' },
  { id: 'existing', title: 'Already using the WhatsApp API', description: 'Connect an existing account or explore a provider transfer.', icon: Building2, detail: 'Connecting or transferring an existing account depends on your current provider and Meta’s requirements.' },
  { id: 'personal', title: 'Personal WhatsApp or a third-party service', description: 'Understand your options before connecting.', icon: UserRound, detail: 'Personal accounts may need a different business setup. Third-party providers have different terms and connection methods; none is integrated yet.' },
];

export function SenderAvatar({ sender }) {
  const name = sender.label || sender.name || 'WhatsApp';
  return <span className="sender-avatar" aria-hidden="true">{sender.profile_photo_url ? <img src={sender.profile_photo_url} alt="" /> : name.trim().slice(0, 1).toUpperCase()}</span>;
}

function ConnectionPreview({ onClose }) {
  const dialog = useRef(null);
  const [choice, setChoice] = useState(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="edit-dialog connection-dialog" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">ADD A NUMBER</p><h2>{choice ? choice.title : 'How do you use WhatsApp?'}</h2><p className="dialog-subtitle">{choice ? choice.detail : 'Choose what you have today. We’ll guide you through the next step.'}</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={17}/></button></div>
    {!choice ? <div className="connection-options">{choices.map((item, index) => <button key={item.id} className="connection-option" onClick={() => setChoice(item)}><span className={`connection-option-icon option-${index}`}><item.icon size={19}/></span><span><strong>{item.title}</strong><small>{item.description}</small></span><ArrowRight size={16}/></button>)}</div> : <div className="connection-preview-note"><strong>Connection coming soon</strong><p>Meta signup and third-party connections aren’t available yet. This is a preview; no account will be connected.</p></div>}
    <div className="connection-dialog-footer">{choice ? <button className="secondary-button" onClick={() => setChoice(null)}>Back to options</button> : <span>This preview won’t connect an account or open Meta.</span>}<button className="text-button" onClick={onClose}>Close</button></div>
  </dialog>;
}

export function Accounts({ items, status, capabilities, retry }) {
  const [preview, setPreview] = useState(false);
  return <>
    <div className="page-heading"><div><p className="eyebrow">WHATSAPP BUSINESS</p><h1>WhatsApp accounts</h1><p className="page-description">Connect and manage the numbers your business uses to message customers.</p></div><button className="primary-button" onClick={() => setPreview(true)}><Plus size={16}/> Add number</button></div>
    <div className="accounts-intro"><span className="accounts-intro-icon"><Smartphone size={19}/></span><div><strong>All your WhatsApp numbers, in one place</strong><p>See the sender name, number and connection status for this workspace.</p></div></div>
    <div className="accounts-heading"><div><h2>Your numbers</h2><p>Choose a connected sender when preparing a campaign.</p></div></div>
    {status ? <div role="status" className="state-panel">{status}{!status.includes('Loading') && <button className="text-button" onClick={retry}>Try again</button>}</div> : items.length ? <div className="sender-list">{items.map(sender => <article className="sender-card" key={sender.id}><SenderAvatar sender={sender}/><div className="sender-card-info"><div className="sender-card-title"><strong>{sender.label || sender.name || 'WhatsApp account'}</strong><span className={`sender-status ${sender.state === 'connected' && capabilities?.account_connection && capabilities.account_connection !== 'simulated' ? 'connected' : ''}`}>{sender.state === 'connected' ? !capabilities?.account_connection ? 'Connection type unavailable' : capabilities.account_connection === 'simulated' ? 'Simulated connection' : 'Connected' : (sender.state || 'Status unavailable').replaceAll('_', ' ')}</span></div><p>{sender.phone || 'Number unavailable'}</p></div></article>)}</div> : <div className="accounts-empty"><span className="accounts-empty-icon"><Smartphone size={22}/></span><strong>No WhatsApp numbers yet</strong><p>Connect a number to manage your WhatsApp messages in Studio.</p><button className="secondary-button" onClick={() => setPreview(true)}>Add your first number</button></div>}
    <div className="accounts-help"><CircleHelp size={20}/><div><strong>Not sure which option to choose?</strong><p>Explore the available setup paths before connecting a number.</p></div><button className="text-button" onClick={() => setPreview(true)}>Explore options →</button></div>
    {preview && <ConnectionPreview onClose={() => setPreview(false)}/>}
  </>;
}
