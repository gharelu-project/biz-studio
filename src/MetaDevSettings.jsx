import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export function MetaDevSettings({ request, activateTestHost, onClose }) {
  const dialog = useRef(null);
  const [form, setForm] = useState({ app_id: '', config_id: '', https_origin: '', app_secret: '' });
  const [configured, setConfigured] = useState(false);
  const [savedOrigin, setSavedOrigin] = useState('');
  const [status, setStatus] = useState('Loading settings…');
  const [busy, setBusy] = useState(false);
  const [webhook, setWebhook] = useState(null);
  const [showToken, setShowToken] = useState(false);
  const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    request('GET', '/meta/dev-settings', null, controller.signal).then(data => {
      setForm({ app_id: data.app_id, config_id: data.config_id, https_origin: data.https_origin, app_secret: '' });
      setConfigured(data.configured); setSavedOrigin(data.https_origin); setStatus('');
    }).catch(error => { if (error.name !== 'AbortError') setStatus(error.message || 'Could not load development settings.'); });
    return () => controller.abort();
  }, [request]);
  const change = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  async function save(event) {
    event.preventDefault(); setBusy(true); setStatus('');
    try {
      const data = await request('PUT', '/meta/dev-settings', form);
      setForm({ app_id: data.app_id, config_id: data.config_id, https_origin: data.https_origin, app_secret: '' });
      setConfigured(true); setSavedOrigin(data.https_origin); setWebhook(null); setShowToken(false);
      if (location.protocol === 'http:') {
        try { await activateTestHost(); setStatus('Saved and test address enabled in local Studio.'); }
        catch (error) { setStatus('Saved in Sandesh. ' + (error.message || 'Local Studio could not enable the test address.')); }
      } else setStatus('Saved. Open these settings on localhost and save once to enable this address in local Studio.');
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  async function showWebhook() {
    try { setWebhook(await request('GET', '/meta/dev-settings/webhook')); setShowToken(false); }
    catch (error) { setStatus(error.message); }
  }
  return <dialog ref={dialog} className="edit-dialog connection-dialog" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dialog-heading"><div><p className="dialog-eyebrow">DEVELOPMENT ONLY</p><h2>Meta test settings</h2><p className="dialog-subtitle">Configure the Meta app for this workspace. Settings can be changed without restarting Sandesh.</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={17}/></button></div>
    <form onSubmit={save} className="meta-settings-form">
      <label>Meta app ID<input name="app_id" inputMode="numeric" pattern="[0-9]+" required value={form.app_id} onChange={change}/></label>
      <label>Embedded Signup configuration ID<input name="config_id" inputMode="numeric" pattern="[0-9]+" required value={form.config_id} onChange={change}/></label>
      <label>HTTPS test address<input name="https_origin" type="url" placeholder="https://your-address.ngrok-free.app" required value={form.https_origin} onChange={change}/></label>
      <label>Meta app secret {configured && <small>(leave blank to keep the saved secret)</small>}<input name="app_secret" type="password" autoComplete="new-password" required={!configured} value={form.app_secret} onChange={change}/></label>
      {!secure && <p role="alert">Open Studio over HTTPS or localhost before entering a secret.</p>}
      <p className="dialog-subtitle">The secret is encrypted on the server and is not displayed after saving. Use only a test app and test data.</p>
      <div className="heading-actions"><button className="primary-button" disabled={busy || !secure}>Save settings</button>{configured && <button type="button" className="secondary-button" onClick={showWebhook}>Show webhook details</button>}</div>
    </form>
    {status && <p role="status">{status}</p>}
    {webhook && <div className="connection-preview-note"><strong>Meta webhook setup</strong><p>In Meta, configure this callback URL and verify token, and subscribe to the required fields. Keep the token private.</p><label>Callback URL<input readOnly value={webhook.callback_url}/></label><label>Verify token<input readOnly type={showToken ? 'text' : 'password'} value={webhook.verify_token}/></label><button className="text-button" type="button" onClick={() => setShowToken(!showToken)}>{showToken ? 'Hide verify token' : 'Show verify token'}</button></div>}
    {configured && savedOrigin && <div className="connection-preview-note"><strong>Addresses to allow</strong><p>Meta allowed domain: {new URL(savedOrigin).hostname}</p><p>UMS allowed origin: {savedOrigin}</p><p>UMS sign-in callback: {savedOrigin}/login/</p></div>}
    <p className="dialog-subtitle">Saving does not start the tunnel or update Meta or UMS. The address must also be allowed in those services.</p>
    <div className="connection-dialog-footer"><span>Development settings apply to this workspace.</span><button className="text-button" onClick={onClose}>Close</button></div>
  </dialog>;
}
