import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, LogOut, UserRound, X } from 'lucide-react';

export function ProfileMenu({ account, onSignOut }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const container = useRef(null);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setError('');
    fetch('http://localhost:19104/api/v1/me/profile', { headers: { Authorization: 'Bearer ' + account.accessToken }, signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Profile details are temporarily unavailable.'); return response.json(); })
      .then(setProfile).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [open, account]);
  useEffect(() => {
    if (!photo) { setPreview(''); return; }
    const url = URL.createObjectURL(photo); setPreview(url); return () => URL.revokeObjectURL(url);
  }, [photo]);
  useEffect(() => {
    if (!open) return;
    const close = event => { if (event.key === 'Escape') setOpen(false); };
    const outside = event => { if (!container.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('keydown', close); document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', outside); };
  }, [open]);
  const name = profile?.display_name || account.user.display_name || 'Your account';
  const initials = name.split(/\s+/).filter(Boolean).slice(0,2).map(part => part[0]).join('').toUpperCase();
  function choosePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Choose a JPG or PNG smaller than 5 MB.'); return; }
    setError(''); setPhoto(file);
  }
  return <div className="profile-menu" ref={container}>
    <button className="profile-trigger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Your profile" title="Your profile"><span className="profile-trigger-avatar">{preview ? <img src={preview} alt="" /> : initials || <UserRound size={18}/>}</span><span className="profile-trigger-name"><strong>{name}</strong><small>Your account</small></span><ChevronUp size={16} aria-hidden="true"/></button>
    {open && <section className="profile-popover" aria-label="Your profile details"><div className="profile-heading"><div className="profile-avatar">{preview ? <img src={preview} alt="" /> : initials || <UserRound size={24}/>}</div><div><strong>{name}</strong><small>{profile?.email || 'Your Studio account'}</small></div><button className="icon-button" aria-label="Close profile" onClick={() => setOpen(false)}><X size={16}/></button></div>
      <label className="photo-link">Add photo preview<input type="file" accept="image/jpeg,image/png" onChange={choosePhoto}/></label><p className="profile-note">Profile photos are preview-only and aren’t saved yet.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {profile ? <dl className="profile-details">{[['First name',profile.given_name],['Last name',profile.family_name],['User ID',profile.user_id],['Phone',profile.phone],['Email',profile.email]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Not provided'}</dd></div>)}</dl> : !error && <p role="status" className="profile-note">Loading profile…</p>}
      <button className="profile-signout" onClick={onSignOut}><LogOut size={16}/> Sign out</button>
    </section>}
  </div>;
}
