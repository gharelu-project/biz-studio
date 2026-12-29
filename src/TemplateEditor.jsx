import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Sparkles, X } from 'lucide-react';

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
    setError(''); setImage(file);
  }
  return <dialog className="edit-dialog template-dialog" ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">MESSAGE TEMPLATES</p><h2>{item ? 'Edit template' : 'Create template'}</h2><p className="dialog-subtitle">Write a message and preview how it will look.</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close" disabled={busy}>×</button></div>
    <form onSubmit={save}>
      <div className="template-layout"><div className="template-fields">
        <label>Template name<input autoFocus required maxLength={120} value={name} onChange={event => setName(event.target.value)} placeholder="e.g. weekend_offer" /></label>
        <div className="template-field-row"><label>Category<select value={category} onChange={event => setCategory(event.target.value)}>{!['General','Marketing','Utility','Authentication'].includes(category) && <option>{category}</option>}<option>General</option><option>Marketing</option><option>Utility</option><option>Authentication</option></select></label><label>Language <span className="preview-tag">Preview</span><select value={language} onChange={event => setLanguage(event.target.value)}><option>English</option><option>Hindi</option></select></label></div>
        <div className="message-heading"><strong>Message</strong><button type="button" className="ai-button" onClick={() => setAiOpen(!aiOpen)} aria-expanded={aiOpen}><Sparkles size={15}/> Help me write</button></div>
        {aiOpen && <div className="ai-panel"><label>What would you like to say?<textarea value={prompt} onChange={event => setPrompt(event.target.value)} rows={2} placeholder="e.g. Invite customers to our weekend sale"/></label><div><span>AI generation is coming soon.</span><button type="button" className="secondary-button" disabled>Generate message</button></div></div>}
        <label className="sr-only" htmlFor="template-message">Message</label><textarea id="template-message" required maxLength={4096} rows={6} value={message} onChange={event => setMessage(event.target.value)} placeholder="Write your message here…" />
        <div className="image-upload"><div><strong>Image header <span className="preview-tag">Preview</span></strong><p>Add an image to see how it may appear.</p></div><label className="secondary-button image-button"><ImagePlus size={16}/>{image ? 'Change image' : 'Add image'}<input type="file" accept="image/jpeg,image/png" onChange={selectImage}/></label>{image && <button type="button" className="icon-button" aria-label="Remove image" onClick={() => setImage(null)}><X size={16}/></button>}</div>
      </div><aside className="template-preview"><div className="preview-top"><strong>Message preview</strong><span>{language}</span></div><div className="preview-chat"><div className="message-bubble">{imageUrl && <img src={imageUrl} alt="Selected header preview"/>}<p>{message || 'Your message preview will appear here.'}</p><small>12:00 ✓✓</small></div></div><p>Preview for illustration. Your message may appear differently in WhatsApp.</p></aside></div>
      <p className="preview-note">Only the name, category and message are saved today. Image, language, AI and Meta approval are previews.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : item ? 'Save changes' : 'Save draft'}</button></div>
    </form>
  </dialog>;
}
