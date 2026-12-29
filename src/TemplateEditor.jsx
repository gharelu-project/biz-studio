import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, ImagePlus, Megaphone, PackageCheck, Sparkles, X } from 'lucide-react';

const starters = [
  { name: 'appointment_reminder', title: 'Appointment reminder', category: 'Utility', icon: CalendarDays, description: 'Remind a customer about a booked appointment.', body: 'Hello [customer name], this is a reminder of your appointment with [business name] on [date] at [time]. Please contact us if you need to make a change.' },
  { name: 'order_update', title: 'Order update', category: 'Utility', icon: PackageCheck, description: 'Share an update about a customer’s order.', body: 'Hello [customer name], your order [order number] from [business name] is ready for pickup. Please contact us if you have any questions.' },
  { name: 'booking_confirmation', title: 'Booking confirmation', category: 'Utility', icon: CalendarDays, description: 'Confirm a customer’s booking.', body: 'Hello [customer name], your booking with [business name] is confirmed.\n\nDate: [date]\nTime: [time]\nLocation: [address]\n\nPlease contact us if you need to change your booking.' },
  { name: 'delivery_update', title: 'Delivery update', category: 'Utility', icon: PackageCheck, description: 'Update a customer on an existing delivery.', body: 'Hello [customer name], your order [order number] is on its way. The expected delivery date is [date]. Contact [business name] if you need help.' },
  { name: 'payment_receipt', title: 'Payment confirmation', category: 'Utility', icon: PackageCheck, description: 'Confirm a payment the customer made.', body: 'Hello [customer name], we have received your payment of [amount] for [order or service]. Your reference is [reference number]. Thank you, [business name].' },
  { name: 'special_offer', title: 'Special offer', category: 'Marketing', icon: Megaphone, image: '/starter-images/weekend-offer.svg', description: 'Tell opted-in customers about an offer.', body: 'Hello [customer name], [business name] is offering [offer details] until [date]. Visit [website or store details] to learn more.' },
  { name: 'new_arrivals', title: 'New arrivals', category: 'Marketing', icon: Megaphone, image: '/starter-images/new-arrivals.svg', description: 'Introduce a new collection to customers.', body: 'Hello [customer name], new arrivals have landed at [business name]!\n\nExplore [collection details] and find something you love. Visit us at [website or store details] to see more.' },
  { name: 'seasonal_update', title: 'Seasonal update', category: 'Marketing', icon: Sparkles, description: 'Share a seasonal announcement or event.', body: 'Hello [customer name], we have something special planned at [business name].\n\nJoin us on [date] for [event details]. We would love to see you there.\n\nFind us at [address or website].' },
  { name: 'welcome_message', title: 'Welcome message', category: 'Marketing', icon: Sparkles, description: 'Welcome customers who opted in.', body: 'Hello [customer name], welcome to [business name]! We’re glad you’re here. We’ll share occasional news and updates you’ve asked to receive.' },
];

export function TemplateEditor({ item, request, onClose, onSaved }) {
  const dialog = useRef(null);
  const [name, setName] = useState(item?.name || '');
  const [category, setCategory] = useState(item?.category || 'General');
  const [message, setMessage] = useState(item?.body || '');
  const [language, setLanguage] = useState('English');
  const [image, setImage] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [starterImage, setStarterImage] = useState('');
  const [libraryOpen, setLibraryOpen] = useState(!item);
  const [selectedStarter, setSelectedStarter] = useState(starters[0]);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    if (!image) { setImageUrl(''); return; }
    const url = URL.createObjectURL(image);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setError(''); setBusy(true);
    try {
      await request(item ? 'PATCH' : 'POST', item ? `/templates/${encodeURIComponent(item.id)}` : '/templates', { name, category, body: message });
      onSaved();
    } catch (err) { setError(err.message); setBusy(false); }
  }
  function selectImage(event) {
    const file = event.target.files?.[0];
    if (!file) { setImage(null); return; }
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Choose a JPG or PNG image smaller than 5 MB.'); event.target.value = ''; return;
    }
    setError(''); setStarterImage(''); setImage(file);
  }
  function useStarter(starter) {
    if ((name || message) && !window.confirm('Replace the current name and message with this starter?')) return;
    setName(starter.name); setCategory(starter.category); setMessage(starter.body); setImage(null); setStarterImage(starter.image || ''); setLibraryOpen(false);
  }
  return <dialog className={`edit-dialog template-dialog${libraryOpen ? ' template-library-dialog' : ''}`} ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">MESSAGE TEMPLATES</p><h2>{libraryOpen ? 'Start with a template' : item ? 'Edit template' : 'Create template'}</h2><p className="dialog-subtitle">{libraryOpen ? 'Pick an example and make it your own, or start from scratch.' : 'Write a message and preview how it will look.'}</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close" disabled={busy}>×</button></div>
    {libraryOpen ? <div className="starter-library">
      <div className="starter-browser"><div className="starter-list" aria-label="Starter templates">
        {['Utility', 'Marketing'].map(category => <section key={category} className="starter-group"><h3>{category}</h3>{starters.filter(starter => starter.category === category).map(starter => <button type="button" key={starter.name} className={`starter-item${selectedStarter.name === starter.name ? ' selected' : ''}`} aria-pressed={selectedStarter.name === starter.name} onClick={() => setSelectedStarter(starter)}><span className={`starter-icon ${category === 'Marketing' ? 'starter-2' : 'starter-1'}`}><starter.icon size={18}/></span><span><strong>{starter.title}</strong><small>{starter.name}</small></span></button>)}</section>)}
      </div><section className="starter-detail" aria-label="Selected template preview"><div className="starter-detail-header"><div><span className="starter-category">{selectedStarter.category} · STARTER</span><h3>{selectedStarter.title}</h3><p>{selectedStarter.description}</p></div></div><div className="starter-chat-label">WHATSAPP PREVIEW <span>Illustrative example</span></div><div className="starter-phone"><div className="starter-phone-header"><span className="starter-back">‹</span><span className="starter-phone-avatar">B</span><span><strong>Your business</strong><small>Business account</small></span><span className="starter-phone-menu">⋮</span></div><div className="starter-chat"><span className="starter-date">TODAY</span><div className="starter-bubble">{selectedStarter.image && <img src={selectedStarter.image} alt="Example header artwork"/>}<p>{selectedStarter.body}</p><small>12:00 ✓✓</small></div></div></div><p className="starter-preview-note">Sample images are for preview only. Replace bracketed text with your details; it won’t be filled in automatically.</p></section></div>
      <div className="starter-footer"><span>Starter drafts aren’t Meta-approved. Approval is not guaranteed.</span><div><button type="button" className="secondary-button" onClick={() => setLibraryOpen(false)}>Start from scratch</button><button type="button" className="primary-button" onClick={() => useStarter(selectedStarter)}>Use this template →</button></div></div>
    </div> : <form onSubmit={save}>
      <div className="template-layout"><div className="template-fields">
        {!item && <button type="button" className="text-button starter-return" onClick={() => setLibraryOpen(true)}>← Browse starter templates</button>}
        <label>Template name<input autoFocus required maxLength={120} value={name} onChange={event => setName(event.target.value)} placeholder="e.g. weekend_offer" /></label>
        <div className="template-field-row"><label>Category<select value={category} onChange={event => setCategory(event.target.value)}>{!['General','Marketing','Utility','Authentication'].includes(category) && <option>{category}</option>}<option>General</option><option>Marketing</option><option>Utility</option><option>Authentication</option></select></label><label>Language <span className="preview-tag">Preview</span><select value={language} onChange={event => setLanguage(event.target.value)}><option>English</option><option>Hindi</option></select></label></div>
        <div className="message-heading"><strong>Message</strong><button type="button" className="ai-button" onClick={() => setAiOpen(!aiOpen)} aria-expanded={aiOpen}><Sparkles size={15}/> Help me write</button></div>
        {aiOpen && <div className="ai-panel"><label>What would you like to say?<textarea value={prompt} onChange={event => setPrompt(event.target.value)} rows={2} placeholder="e.g. Invite customers to our weekend sale"/></label><div><span>AI generation is coming soon.</span><button type="button" className="secondary-button" disabled>Generate message</button></div></div>}
        <label className="sr-only" htmlFor="template-message">Message</label><textarea id="template-message" required maxLength={4096} rows={6} value={message} onChange={event => setMessage(event.target.value)} placeholder="Write your message here…" />
        <div className="image-upload"><div><strong>Image header <span className="preview-tag">Preview</span></strong><p>{starterImage && !image ? 'Sample artwork only. Add your own image to preview it.' : 'Add an image to see how it may appear.'}</p></div><label className="secondary-button image-button"><ImagePlus size={16}/>{image || starterImage ? 'Change image' : 'Add image'}<input type="file" accept="image/jpeg,image/png" onChange={selectImage}/></label>{(image || starterImage) && <button type="button" className="icon-button" aria-label="Remove image" onClick={() => { setImage(null); setStarterImage(''); }}><X size={16}/></button>}</div>
      </div><aside className="template-preview"><div className="preview-top"><strong>Message preview</strong><span>{language}</span></div><div className="preview-chat"><div className="message-bubble">{(imageUrl || starterImage) && <img src={imageUrl || starterImage} alt={imageUrl ? 'Selected header preview' : 'Sample header artwork'}/>}<p>{message || 'Your message preview will appear here.'}</p><small>12:00 ✓✓</small></div></div><p>Preview for illustration. Your message may appear differently in WhatsApp.</p></aside></div>
      <p className="preview-note">Replace bracketed text before saving; it is not filled automatically. Only the name, category and message are saved today. Image, language, AI and Meta approval are previews.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : item ? 'Save changes' : 'Save draft'}</button></div>
    </form>}
  </dialog>;
}
