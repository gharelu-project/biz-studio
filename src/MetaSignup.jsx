import React, { useEffect, useRef, useState } from 'react';

const origins = new Set(['https://www.facebook.com', 'https://web.facebook.com']);

// Meta returns the code and asset IDs through two independent callbacks.
export function MetaSignup({ request, onSaved, coexistence = false }) {
  const [config, setConfig] = useState(null);
  const [message, setMessage] = useState('Loading Meta signup…');
  const [busy, setBusy] = useState(false);
  const [publicTestAllowed, setPublicTestAllowed] = useState(false);
  const [revision, setRevision] = useState(0);
  const attempt = useRef(null);
  const live = useRef(true);

  useEffect(() => {
    live.current = true;
    request('GET', '/meta/signup-config').then(value => {
      if (!live.current) return;
      setConfig(value);
      setMessage(location.protocol !== 'https:'
        ? 'To continue, open Studio at the secure test address saved in Development settings.'
        : value.https_origin && location.origin !== value.https_origin
          ? 'To continue, open Studio at the secure test address saved in Development settings.'
          : 'Meta will help you choose your business and confirm your number.');
    }).catch(error => { if (live.current) setMessage(error.message); });
    return () => { live.current = false; attempt.current = null; };
  }, [request, revision]);

  useEffect(() => {
    const controller = new AbortController();
    request('GET', '/meta/dev-settings', null, controller.signal)
      .then(value => setPublicTestAllowed(value.public_test_allowed === true))
      .catch(() => setPublicTestAllowed(false));
    return () => controller.abort();
  }, [request]);

  useEffect(() => {
    if (!config) return;
    const listener = event => {
      if (!attempt.current || !origins.has(event.origin)) return;
      let value = event.data;
      try { if (typeof value === 'string') value = JSON.parse(value); } catch { return; }
      if (value?.type !== 'WA_EMBEDDED_SIGNUP') return;
      if (value.event === (coexistence ? 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING' : 'FINISH') && value.data?.waba_id && value.data?.phone_number_id) {
        attempt.current.assets = { account_id: value.data.waba_id, phone_id: value.data.phone_number_id };
        finish();
      } else if (value.event === (coexistence ? 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING' : 'FINISH')) {
        attempt.current = null;
        setBusy(false);
        setMessage('Meta did not return a number. Setup is incomplete; check your Meta account before trying again.');
      } else if (value.event === 'CANCEL' || value.event === 'ERROR') {
        attempt.current = null;
        setBusy(false);
        setMessage('Meta signup was not completed. You can try again.');
      }
    };
    async function finish() {
      const current = attempt.current;
      if (!current?.code || !current?.assets || current.sent) return;
      current.sent = true;
      try {
        await request('POST', '/meta/signup', { code: current.code, ...current.assets, mode: coexistence ? 'coexistence' : 'standard' });
        if (!live.current) return;
        setMessage(coexistence ? 'Your details are saved. This connection is still being built and cannot send messages yet.' : 'Your details are saved. Finish setting up your number before sending messages.');
        onSaved();
      } catch (error) { if (live.current) setMessage(error.message); }
      finally { attempt.current = null; if (live.current) setBusy(false); }
    }
    window.addEventListener('message', listener);
    attempt.current = null;
    window.__sandeshMetaFinish = finish;
    return () => { window.removeEventListener('message', listener); delete window.__sandeshMetaFinish; attempt.current = null; };
  }, [config, request, onSaved, coexistence]);

  function launch() {
    if (!window.FB) { setMessage('Meta’s signup could not load. Check your connection and try again.'); return; }
    setBusy(true);
    setMessage('Complete the signup window from Meta.');
    attempt.current = {};
    window.FB.init({ appId: config.app_id, version: config.graph_version, xfbml: false });
    window.FB.login(response => {
      if (!live.current || !attempt.current) return;
      if (!response?.authResponse?.code) {
        attempt.current = null; setBusy(false); setMessage('Meta signup was not completed. You can try again.'); return;
      }
      attempt.current.code = response.authResponse.code;
      window.__sandeshMetaFinish?.();
    }, { config_id: config.config_id, response_type: 'code', override_default_response_type: true,
         extras: { setup: {}, sessionInfoVersion: '3', version: 'v4', ...(coexistence ? { featureType: 'whatsapp_business_app_onboarding' } : {}) } });
  }

  useEffect(() => {
    if (!config || document.getElementById('meta-signup-sdk')) return;
    const script = document.createElement('script');
    script.id = 'meta-signup-sdk'; script.async = true; script.crossOrigin = 'anonymous';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    document.head.appendChild(script);
  }, [config]);

  const correctOrigin = location.protocol === 'https:' && (!config?.https_origin || location.origin === config.https_origin);
  let secureAddress = '';
  try {
    const url = new URL(config?.https_origin);
    if (url.protocol === 'https:' && !url.username && !url.password) secureAddress = url.origin + '/app/';
  } catch { /* An address is optional outside development settings. */ }
  return <div className="connection-preview-note"><strong>Continue with Meta</strong>{coexistence && <p>This connection is still being built. Meta approval is required for some Business app numbers, and messaging is not yet available in Sandesh.</p>}<p role="status">{message}</p>{config && !correctOrigin && secureAddress && publicTestAllowed && <p><a href={secureAddress}>Open secure Studio ↗</a></p>}{config && !correctOrigin && !publicTestAllowed && <p>Use a UMS-authenticated test setup before opening Studio through a public address.</p>}<div className="meta-signup-actions"><button className="primary-button" type="button" onClick={launch} aria-busy={busy} disabled={!config || busy || !correctOrigin}>Continue with Meta</button>{busy && <button className="text-button" type="button" onClick={() => { attempt.current = null; setBusy(false); setMessage('Setup stopped. You can try again.'); }}>Stop waiting</button>}{!config && <button className="text-button" type="button" onClick={() => { setMessage('Loading Meta signup…'); setRevision(value => value + 1); }}>Try again</button>}</div></div>;
}
