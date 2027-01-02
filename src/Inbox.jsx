import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Inbox as InboxIcon, MessageCircle, RefreshCw, Search, Smartphone, Plus, Paperclip, X } from 'lucide-react';
import { NewConversation } from './NewConversation';
import { attachmentAccept, attachmentInfo } from './attachment';

function formatTime(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '';
  return new Date(value).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
function initials(value) { return (value || '?').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(); }

export function Inbox({ request, workspace, canManage }) {
  const [newConversation, setNewConversation] = useState(false);
  const [threads, setThreads] = useState([]);
  const [senders, setSenders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [sender, setSender] = useState('all');
  const [threadCursor, setThreadCursor] = useState(null);
  const [messageCursor, setMessageCursor] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);
  const [error, setError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState('');
  const [attachment, setAttachment] = useState(null);
  const fileInput = useRef(null);
  const [replyError, setReplyError] = useState('');
  const [revision, setRevision] = useState(0);
  const pending = useRef(null);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    request('GET', '/meta/inbox/conversations?limit=100', null, controller.signal)
      .then(threadData => { setThreads(threadData.items); setThreadCursor(threadData.next_cursor); setSenders([...new Map(threadData.items.map(t => [t.connection_id, {id: t.connection_id, label: 'WhatsApp', phone: t.business_phone}])).values()]); setLoading(false); })
      .catch(err => { if (err.name !== 'AbortError') { setError(err.message); setLoading(false); } });
    return () => controller.abort();
  }, [request, workspace, revision]);
  const visible = useMemo(() => threads.filter(thread => (sender === 'all' || thread.connection_id === sender) && `${thread.contact || ''} ${thread.phone || ''} ${thread.business_phone || ''}`.toLowerCase().includes(query.toLowerCase().trim())), [threads, sender, query]);
  const selected = visible.find(thread => thread.id === selectedId) || visible[0];
  useEffect(() => { setReply(''); setAttachment(null); setReplyError(''); pending.current = null; if (fileInput.current) fileInput.current.value = ''; }, [selected?.id]);
  useEffect(() => {
    if (!selected?.id) { setMessages([]); setMessageError(''); return; }
    const controller = new AbortController(); setMessages([]); setMessageError(''); setMessageLoading(true);
    request('GET', `/meta/inbox/conversations/${encodeURIComponent(selected.id)}/messages`, null, controller.signal)
      .then(data => { setMessages(data.items.reverse()); setMessageCursor(data.next_cursor); setMessageLoading(false); })
      .catch(err => { if (err.name !== 'AbortError') { setMessageError(err.message); setMessageLoading(false); } });
    return () => controller.abort();
  }, [selected?.id, request, revision]);
  async function loadMoreThreads() {
    try {
      const page = await request('GET', `/meta/inbox/conversations?limit=100&cursor=${encodeURIComponent(threadCursor)}`);
      setThreads(current => [...current, ...page.items]);
      setSenders(current => [...new Map([...current, ...page.items.map(t => ({id: t.connection_id, label: 'WhatsApp', phone: t.business_phone}))].map(item => [item.id, item])).values()]);
      setThreadCursor(page.next_cursor);
    } catch (err) { setError(err.message); }
  }
  async function loadOlderMessages() {
    try {
      const page = await request('GET', `/meta/inbox/conversations/${encodeURIComponent(selected.id)}/messages?cursor=${encodeURIComponent(messageCursor)}`);
      setMessages(current => [...page.items.reverse(), ...current]);
      setMessageCursor(page.next_cursor);
    } catch (err) { setMessageError(err.message); }
  }
  async function sendTestReply(event) {
    event.preventDefault();
    if (!selected || (!reply.trim() && !attachment) || busy || !canManage || selected.stopped) return;
    const body = reply.trim();
    let info;
    try {
      if (attachment) {
        info = attachmentInfo(attachment);
        if (info.kind === 'audio' && body) throw new Error('Audio attachments cannot have a caption. Clear the text before sending.');
        if (body.length > 1024) throw new Error('Attachment captions can be at most 1,024 characters.');
      }
    } catch (err) { setReplyError(err.message); return; }
    if (!pending.current || pending.current.id !== selected.id || pending.current.body !== body || pending.current.file !== attachment)
      pending.current = { id: selected.id, body, file: attachment, key: crypto.randomUUID() };
    setBusy(true); setReplyError('');
    try {
      const base = `/meta/inbox/conversations/${encodeURIComponent(selected.id)}`;
      const result = attachment
        ? await request('POST', `${base}/attachments`, attachment, undefined, { 'Content-Type': info.mime, 'X-File-Name': encodeURIComponent(attachment.name), 'X-Caption': encodeURIComponent(body), 'X-Request-ID': pending.current.key })
        : await request('POST', `${base}/messages`, { body, request_id: pending.current.key });
      if (result.state === 'accepted' || result.state === 'sent' || result.state === 'delivered' || result.state === 'read') {
        pending.current = null; setReply(''); setAttachment(null); if (fileInput.current) fileInput.current.value = '';
      } else {
        if (result.state === 'failed') pending.current = null;
        setReplyError(result.state === 'failed' ? 'Meta rejected this message. Check the attachment and try again.' : 'Meta did not confirm whether this message was sent. Check the conversation before retrying.');
      }
      setRevision(value => value + 1);
    } catch (err) { setReplyError('Could not confirm the request. Check the conversation before retrying. ' + err.message); }
    finally { setBusy(false); }
  }
  return <div className="inbox-page"><div className="inbox-page-heading"><div><p className="eyebrow">WHATSAPP BUSINESS</p><h1>Inbox</h1><p className="page-description">Your conversations, organised by business number.</p></div><div className="heading-actions"><button className="secondary-button inbox-refresh" onClick={() => setRevision(value => value + 1)} disabled={loading}><RefreshCw size={15}/> Refresh</button>{canManage && <button className="primary-button" type="button" onClick={() => setNewConversation(true)}><Plus size={16}/> New conversation</button>}</div></div>

    {loading ? <div className="state-panel" role="status">Loading conversations…</div> : error ? <div className="state-panel" role="alert">{error}<button className="text-button" onClick={() => setRevision(value => value + 1)}>Try again</button></div> : <div className="inbox-layout">
      <section className="inbox-list" aria-label="Conversations"><div className="inbox-list-heading"><h2>Conversations <span>{visible.length}</span></h2><p>For your connected numbers</p></div><div className="inbox-filters"><label className="search-field inbox-search"><span className="sr-only">Search conversations</span><Search size={16}/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search loaded conversations"/></label><label className="inbox-filter-label">Business number<select value={sender} onChange={event => setSender(event.target.value)}><option value="all">All numbers</option>{senders.map(item => <option key={item.id} value={item.id}>{item.label} · {item.phone}</option>)}</select></label></div>
        <div className="inbox-thread-list">{visible.length ? visible.map(thread => <button type="button" key={thread.id} className={`inbox-thread-item${selected?.id === thread.id ? ' selected' : ''}`} aria-pressed={selected?.id === thread.id} onClick={() => setSelectedId(thread.id)}><span className="inbox-avatar">{initials(thread.contact)}</span><span className="inbox-thread-summary"><span className="inbox-thread-top"><strong>{thread.contact || 'Unknown contact'}</strong><small>{formatTime(thread.last_message_at)}</small></span><span className="inbox-sender-tag">WhatsApp · {thread.business_phone || 'Number unavailable'}</span></span></button>) : <div className="inbox-empty">{threads.length ? 'No conversations match these filters.' : 'No conversations yet.'}</div>}{threadCursor && <button className="text-button" type="button" onClick={loadMoreThreads}>Load more conversations</button>}</div></section>
      <section className="inbox-thread" aria-label="Conversation details">{selected ? <><div className="inbox-thread-header"><span className="inbox-avatar">{initials(selected.contact)}</span><div><strong>{selected.contact || 'Unknown contact'}</strong><small>Via WhatsApp · {selected.business_phone || 'Number unavailable'}</small></div></div><div className="inbox-messages">{messageCursor && <button className="text-button" type="button" onClick={loadOlderMessages}>Load older messages</button>}{messageLoading ? <p role="status">Loading messages…</p> : messageError ? <p role="alert">{messageError}</p> : messages.length ? messages.map(message => <div className={`inbox-message ${message.direction === 'out' ? 'out' : ''}`} key={message.id}><p>{message.body}</p><small>{formatTime(message.occurred_at)}{message.direction === 'out' && message.state ? ` · ${message.state}` : ''}</small></div>) : <p>No messages in this conversation yet.</p>}</div><form className="inbox-composer" onSubmit={sendTestReply}><label className="sr-only" htmlFor="inbox-reply">Reply or attachment caption</label>{attachment && <div className="inbox-attachment"><Paperclip size={15}/><span>{attachment.name}</span><button type="button" aria-label="Remove attachment" disabled={busy} onClick={() => { setAttachment(null); if (fileInput.current) fileInput.current.value = ''; }}><X size={15}/></button></div>}<div className="inbox-composer-row"><label className="inbox-attach-button" title="Attach a file"><Paperclip size={19}/><span className="sr-only">Attach a file</span><input ref={fileInput} type="file" accept={attachmentAccept} disabled={busy || !canManage || selected.stopped} onChange={event => { setAttachment(event.target.files?.[0] || null); setReplyError(''); }}/></label><textarea id="inbox-reply" rows={1} maxLength={4096} value={reply} onChange={event => setReply(event.target.value)} disabled={busy || !canManage || selected.stopped} placeholder={attachment ? 'Add a caption (optional)' : 'Write a reply'}/><button type="submit" className="primary-button" disabled={busy || (!reply.trim() && !attachment) || !canManage || selected.stopped}>{busy ? 'Sending…' : 'Send'}</button></div><p>{selected.stopped ? 'This contact has opted out.' : !canManage ? 'You do not have permission to reply.' : 'Replies and attachments are available within 24 hours of the customer’s last message.'}</p>{replyError && <p className="form-error" role="alert">{replyError}</p>}</form></> : <div className="inbox-empty inbox-empty-thread"><InboxIcon size={25}/><strong>Select a conversation</strong><p>Messages will appear here.</p></div>}</section>
      <aside className="inbox-contact" aria-label="Contact details">{selected ? <><p className="inbox-contact-label">CONTACT DETAILS</p><div className="inbox-contact-person"><span className="inbox-avatar">{initials(selected.contact)}</span><strong>{selected.contact || 'Unknown contact'}</strong><small>{selected.phone || 'Number unavailable'}</small></div><h3>Conversation via</h3><div className="inbox-number-card"><Smartphone size={16}/><div><strong>WhatsApp</strong><small>{selected.business_phone || 'Number unavailable'}</small></div></div><p>Conversations for the same customer are separate for each business number.</p></> : <div className="inbox-empty"><MessageCircle size={21}/><p>No conversation selected.</p></div>}</aside>
    </div>}
    {newConversation && <NewConversation request={request} onClose={() => setNewConversation(false)} onSent={id => { setNewConversation(false); setSender('all'); setQuery(''); setSelectedId(id); setRevision(value => value + 1); }}/>}
  </div>;
}
