import React, { useEffect, useRef, useState } from 'react';

export function MetaCampaignReport({ campaign, request, onClose }) {
  const dialog = useRef(null);
  const [runs, setRuns] = useState([]);
  const [recipients, setRecipients] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    request('GET', `/meta/campaigns/${encodeURIComponent(campaign.id)}/runs`, null, controller.signal)
      .then(setRuns).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [campaign.id, request, revision]);
  async function showRecipients(id) {
    try { const page = await request('GET', `/meta/runs/${encodeURIComponent(id)}/recipients?limit=200`); setRecipients(current => ({...current, [id]: page})); }
    catch (err) { setError(err.message); }
  }
  async function moreRecipients(id) {
    try {
      const page = await request('GET', `/meta/runs/${encodeURIComponent(id)}/recipients?limit=200&after=${encodeURIComponent(recipients[id].next_cursor)}`);
      setRecipients(current => ({...current, [id]: {...page, items: [...current[id].items, ...page.items]}}));
    } catch (err) { setError(err.message); }
  }
  async function retry(id) {
    if (!window.confirm('Some unconfirmed messages may already have been delivered. Retry eligible messages anyway?')) return;
    setBusy(true); setError('');
    try { const result = await request('POST', `/meta/runs/${encodeURIComponent(id)}/retry-unconfirmed`); setError(`${result.queued} messages queued for retry.`); setRevision(value => value + 1); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="edit-dialog campaign-dialog" onCancel={event => {event.preventDefault(); onClose();}}><div className="dialog-heading"><div><p className="dialog-eyebrow">CAMPAIGN</p><h2>{campaign.name}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close">×</button></div>{error && <p role="status">{error}</p>}{!runs.length ? <p>No WhatsApp sends yet.</p> : runs.map(run => <section className="campaign-block" key={run.id}><h3>{run.template_name}</h3><p>{new Date(run.created_at).toLocaleString()} · {run.state}</p><p>{Object.entries(run.counts).map(([state, count]) => `${state}: ${count}`).join(' · ')}</p><button className="secondary-button" onClick={() => showRecipients(run.id)}>Show recipients</button> <button className="text-button" disabled={busy} onClick={() => retry(run.id)}>Retry unconfirmed after 2 hours</button>{recipients[run.id] && <><ul>{recipients[run.id].items.map(item => <li key={item.id}>{item.name} · {item.phone} · {item.state} · {item.attempts} attempts</li>)}</ul>{recipients[run.id].next_cursor && <button type="button" className="text-button" onClick={() => moreRecipients(run.id)}>Load more recipients</button>}</>}</section>)}<button className="secondary-button" onClick={onClose}>Close</button></dialog>;
}
