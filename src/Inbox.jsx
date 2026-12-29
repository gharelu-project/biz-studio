import React, { useEffect, useMemo, useState } from 'react';
import { Inbox as InboxIcon, MessageCircle, RefreshCw, Search, Smartphone } from 'lucide-react';

function formatTime(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '';
  return new Date(value).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
function initials(value) { return (value || '?').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(); }

export function Inbox({ request, workspace, canManage, capabilities }) {
  const [threads, setThreads] = useState([]);
  const [senders, setSenders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [sender, setSender] = useState('all');
  const [status, setStatus] = useState('all');
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);
  const [error, setError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState('');
  const [replyError, setReplyError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([request('GET', '/threads', null, controller.signal), request('GET', '/senders', null, controller.signal)])
      .then(([threadData, senderData]) => { setThreads(threadData); setSenders(senderData); setLoading(false); })
      .catch(err => { if (err.name !== 'AbortError') { setError(err.message); setLoading(false); } });
    return () => controller.abort();
  }, [request, workspace, revision]);
  const visible = useMemo(() => threads.filter(thread => (sender === 'all' || thread.sender_id === sender) && (status === 'all' || thread.state === status) && `${thread.contact || ''} ${thread.contact_phone || ''} ${thread.sender_label || ''} ${thread.sender_phone || ''}`.toLowerCase().includes(query.toLowerCase().trim())), [threads, sender, status, query]);
  const selected = visible.find(thread => thread.id === selectedId) || visible[0];
  useEffect(() => {
    if (!selected?.id) { setMessages([]); setMessageError(''); return; }
    const controller = new AbortController(); setMessages([]); setMessageError(''); setReply(''); setReplyError(''); setMessageLoading(true);
    request('GET', `/threads/${encodeURIComponent(selected.id)}/messages`, null, controller.signal)
      .then(data => { setMessages(data); setMessageLoading(false); })
      .catch(err => { if (err.name !== 'AbortError') { setMessageError(err.message); setMessageLoading(false); } });
    return () => controller.abort();
  }, [selected?.id, request, revision]);
  async function toggleState() {
    if (!selected || busy) return;
    setBusy(true); setMessageError('');
    try { await request('PATCH', `/threads/${encodeURIComponent(selected.id)}`, { state: selected.state === 'closed' ? 'open' : 'closed' }); setRevision(value => value + 1); }
    catch (err) { setMessageError(err.message); }
    finally { setBusy(false); }
  }
  async function sendTestReply(event) {
    event.preventDefault();
    if (!selected || !reply.trim() || busy || capabilities?.message_delivery !== 'simulated' || !canManage || selected.stopped) return;
    setBusy(true); setReplyError('');
    try { await request('POST', `/threads/${encodeURIComponent(selected.id)}/messages`, { body: reply.trim() }); setReply(''); setRevision(value => value + 1); }
    catch (err) { setReplyError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="inbox-page"><div className="inbox-page-heading"><div><p className="eyebrow">WHATSAPP BUSINESS</p><h1>Inbox</h1><p className="page-description">Your conversations, organised by business number.</p></div><button className="secondary-button inbox-refresh" onClick={() => setRevision(value => value + 1)} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    {capabilities?.message_delivery === 'simulated' && <div className="inbox-mode-note">Test mode: WhatsApp connection and message delivery are simulated.</div>}
    {loading ? <div className="state-panel" role="status">Loading conversations…</div> : error ? <div className="state-panel" role="alert">{error}<button className="text-button" onClick={() => setRevision(value => value + 1)}>Try again</button></div> : <div className="inbox-layout">
      <section className="inbox-list" aria-label="Conversations"><div className="inbox-list-heading"><h2>Conversations <span>{visible.length}</span></h2><p>For your connected numbers</p></div><div className="inbox-filters"><label className="search-field inbox-search"><span className="sr-only">Search conversations</span><Search size={16}/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name or number"/></label><label className="inbox-filter-label">Business number<select value={sender} onChange={event => setSender(event.target.value)}><option value="all">All numbers</option>{senders.map(item => <option key={item.id} value={item.id}>{item.label} · {item.phone}</option>)}</select></label><div className="inbox-tabs" aria-label="Conversation status">{[['all','All'],['open','Open'],['closed','Closed']].map(([value,label]) => <button type="button" key={value} aria-pressed={status === value} onClick={() => setStatus(value)}>{label}</button>)}</div></div>
        <div className="inbox-thread-list">{visible.length ? visible.map(thread => <button type="button" key={thread.id} className={`inbox-thread-item${selected?.id === thread.id ? ' selected' : ''}`} aria-pressed={selected?.id === thread.id} onClick={() => setSelectedId(thread.id)}><span className="inbox-avatar">{initials(thread.contact)}</span><span className="inbox-thread-summary"><span className="inbox-thread-top"><strong>{thread.contact || 'Unknown contact'}</strong><small>{formatTime(thread.last_message_at)}</small></span><span className="inbox-sender-tag">{thread.sender_label} · {thread.sender_phone || 'Number unavailable'}</span></span></button>) : <div className="inbox-empty">{threads.length ? 'No conversations match these filters.' : 'No conversations yet.'}</div>}</div></section>
      <section className="inbox-thread" aria-label="Conversation details">{selected ? <><div className="inbox-thread-header"><span className="inbox-avatar">{initials(selected.contact)}</span><div><strong>{selected.contact || 'Unknown contact'}</strong><small>Via {selected.sender_label} · {selected.sender_phone || 'Number unavailable'}</small></div><span className="inbox-state">{selected.state}</span>{canManage && <button className="text-button" disabled={busy} onClick={toggleState}>{selected.state === 'closed' ? 'Reopen' : 'Close'}</button>}</div><div className="inbox-messages">{messageLoading ? <p role="status">Loading messages…</p> : messageError ? <p role="alert">{messageError}</p> : messages.length ? messages.map(message => <div className={`inbox-message ${message.direction === 'out' ? 'out' : ''}`} key={message.id}><p>{message.body}</p><small>{formatTime(message.at)}</small></div>) : <p>No messages in this conversation yet.</p>}</div><form className="inbox-composer" onSubmit={sendTestReply}><label htmlFor="inbox-reply">Reply</label><textarea id="inbox-reply" rows={2} maxLength={4096} value={reply} onChange={event => setReply(event.target.value)} disabled={!canManage || selected.stopped || capabilities?.message_delivery !== 'simulated'} placeholder={capabilities?.message_delivery === 'simulated' ? 'Write a test reply (links supported)' : 'Replies are not connected yet'}/><button type="submit" className="primary-button" disabled={busy || !reply.trim() || !canManage || selected.stopped || capabilities?.message_delivery !== 'simulated'}>Send test reply</button><p>{selected.stopped ? 'This contact has opted out.' : !canManage ? 'You do not have permission to reply.' : capabilities?.message_delivery === 'simulated' ? 'Test mode: this reply is simulated and will not reach WhatsApp.' : 'Text replies will be available after Meta messaging and reply-window checks are connected.'}</p>{replyError && <p className="form-error" role="alert">{replyError}</p>}</form></> : <div className="inbox-empty inbox-empty-thread"><InboxIcon size={25}/><strong>Select a conversation</strong><p>Messages will appear here.</p></div>}</section>
      <aside className="inbox-contact" aria-label="Contact details">{selected ? <><p className="inbox-contact-label">CONTACT DETAILS</p><div className="inbox-contact-person"><span className="inbox-avatar">{initials(selected.contact)}</span><strong>{selected.contact || 'Unknown contact'}</strong><small>{selected.contact_phone || 'Number unavailable'}</small></div><h3>Conversation via</h3><div className="inbox-number-card"><Smartphone size={16}/><div><strong>{selected.sender_label}</strong><small>{selected.sender_phone || 'Number unavailable'}</small></div></div><p>Conversations for the same customer are separate for each business number.</p></> : <div className="inbox-empty"><MessageCircle size={21}/><p>No conversation selected.</p></div>}</aside>
    </div>}
  </div>;
}
