import React, { useCallback, useEffect, useState } from 'react';
import { WorkspaceActions } from './WorkspaceActions';
import { MetaCampaignReport } from './MetaCampaignReport';
import { MetaCampaignPlanner } from './MetaCampaignPlanner';
import { ContactAdd } from './ContactAdd';
import { TemplateEditor } from './TemplateEditor';
import { Overview } from './Overview';
import { ProfileMenu } from './ProfileMenu';
import { WorkspaceDetails } from './WorkspaceDetails';
import { Accounts } from './Accounts';
import { Inbox } from './Inbox';
import { createRoot } from 'react-dom/client';
import { Smartphone, ContactRound, UsersRound, FileText, Megaphone, Plus, Search, LayoutDashboard, ChevronDown, Building2, MessagesSquare, Layers3, PanelLeftOpen, PanelLeftClose } from 'lucide-react';
import './style.css';

const api = location.protocol === 'https:' ? '/sandesh-api/api/v1' : 'http://localhost:19104/api/v1';
const icons = { overview: LayoutDashboard, senders: Layers3, contacts: ContactRound, inbox: MessagesSquare, groups: UsersRound, templates: FileText, campaigns: Megaphone };
const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'groups', label: 'Groups' },
  { id: 'templates', label: 'Templates' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'senders', label: 'Accounts' },
];

function Choice() {
  useEffect(() => { location.replace('/login/'); }, []);
  return <main className="choice"><a href="/login/">Continue to sign in</a></main>;
}

function Workspace() {
  const [account] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('biz-studio.account') || 'null'); }
    catch { return null; }
  });
  const [spaces, setSpaces] = useState([]);
  const [workspace, setWorkspace] = useState('');
  const [section, setSection] = useState('overview');
  const [inboxFocus, setInboxFocus] = useState(true);
  const [whatsappOpen, setWhatsappOpen] = useState(() => sessionStorage.getItem('biz-studio.whatsapp') !== 'closed');
  const [templateStatus, setTemplateStatus] = useState('All');
  const [workspaceDetails, setWorkspaceDetails] = useState(false);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('Loading your workspace…');
  const [accessState, setAccessState] = useState('checking');
  const [revision, setRevision] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [capabilities, setCapabilities] = useState(null);
  const valid = account?.version === 2 && account?.accessToken && account.expiresAt > Date.now();
  useEffect(() => {
    if (!valid) { location.replace('/login/'); return; }
    setAccessState('checking');
    const controller = new AbortController();
    fetch(api + '/me', { headers: { Authorization: 'Bearer ' + account.accessToken }, signal: controller.signal })
      .then(async response => {
        if (response.status === 401) { sessionStorage.removeItem('biz-studio.account'); location.replace('/login/'); return null; }
        if (response.status === 403) { setWorkspace(''); setSpaces([]); setStatus('You don’t have access to WhatsApp Business yet. Ask your administrator to enable it for this account.'); setAccessState('denied'); return null; }
        if (!response.ok) throw new Error('Could not load your workspaces. Please try again.');
        return response.json();
      }).then(data => {
        if (!data) return;
        if (data.subject !== account.user.id || !Array.isArray(data.memberships)) throw new Error('Could not verify your account.');
        setSpaces(data.memberships);
        const saved = sessionStorage.getItem('biz-studio.workspace');
        setWorkspace(data.memberships.some(space => space.id === saved) ? saved : data.memberships[0]?.id || '');
        setStatus(data.memberships.length ? '' : 'No workspaces available for this account.');
        setAccessState(data.memberships.length ? 'ready' : 'no-workspace');
      }).catch(error => { if (error.name !== 'AbortError') { setWorkspace(''); setSpaces([]); setStatus(error.message || 'Could not connect. Please try again.'); setAccessState('error'); } });
    return () => controller.abort();
  }, [valid, attempt]);
  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    fetch(api + '/whatsapp/capabilities', { headers: { Authorization: 'Bearer ' + account.accessToken }, signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(setCapabilities)
      .catch(error => { if (error.name !== 'AbortError') setCapabilities(null); });
    return () => controller.abort();
  }, [valid, account]);
  const request = useCallback(async (method, path, body, signal, extraHeaders = {}) => {
    let response;
    try {
      const file = body instanceof Blob;
      response = await fetch(`${api}/workspaces/${encodeURIComponent(workspace)}${path}`, {
        method, signal, headers: { Authorization: 'Bearer ' + account.accessToken, ...(body ? { 'Content-Type': file ? body.type : 'application/json' } : {}), ...extraHeaders },
        body: body ? (file ? body : JSON.stringify(body)) : undefined,
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new Error('Could not reach Sandesh. Check that it is running and try again.');
    }
    if (response.status === 401) { sessionStorage.removeItem('biz-studio.account'); location.replace('/login/'); throw new Error('Session expired.'); }
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      if (path === '/meta/signup-config' && response.status === 404) throw new Error('Sandesh does not have the Meta signup endpoint. Restart Sandesh with the latest code.');
      if (path === '/meta/dev-settings' && response.status === 404) throw new Error('Development settings are not enabled. Restart Sandesh in local development mode.');
      throw new Error(data.error?.message || (response.status === 403 ? 'You do not have permission for this action.' : 'Could not complete the request. Please try again.'));
    }
    if (response.status === 204) return null;
    return response.json();
  }, [workspace, account]);
  const activateTestHost = useCallback(async () => {
    const response = await fetch('/__studio/meta-test-host', {
      method: 'POST', headers: { Authorization: 'Bearer ' + account.accessToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ workspace }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Could not enable the test address');
    }
  }, [workspace, account]);
  useEffect(() => {
    if (!workspace || !valid) return;
    if (section === 'overview' || section === 'inbox') { setItems([]); setStatus(''); return; }
    const controller = new AbortController();
    setItems([]);
    setStatus('Loading…');
    async function loadItems() {
      if (section !== 'contacts') return request('GET', `/${section}`, null, controller.signal);
      const contacts = [];
      let cursor = null;
      do {
        const page = await request('GET', `/contacts?limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, null, controller.signal);
        contacts.push(...page.items);
        cursor = page.next_cursor;
      } while (cursor);
      return contacts;
    }
    loadItems().then(data => { setItems(data); setStatus(''); })
      .catch(error => { if (error.name !== 'AbortError') setStatus(error.message || 'Could not connect. Please try again.'); });
    return () => controller.abort();
  }, [workspace, section, valid, revision, request]);
  const selectWorkspace = event => {
    setItems([]);
    setDialog(null);
    setQuery('');
    setStatus('Loading…');
    sessionStorage.setItem('biz-studio.workspace', event.target.value);
    setWorkspace(event.target.value);
  };
  const signOut = () => { sessionStorage.removeItem('biz-studio.workspace'); sessionStorage.removeItem('biz-studio.account'); sessionStorage.setItem('biz-studio.signedOut', '1'); location.replace('/'); };
  if (!valid) return null;
  const page = sections.find(item => item.id === section);
  const selectedSpace = spaces.find(space => space.id === workspace);
  const requiredPermission = { contacts: 'contacts.manage', groups: 'contacts.manage', templates: 'templates.manage', campaigns: selectedSpace?.service_policy ? 'campaigns.create' : 'campaigns.edit' }[section];
  const canEdit = requiredPermission && selectedSpace?.permissions?.includes(requiredPermission);
  const actions = { contacts: 'Add contact', groups: 'New group', templates: 'New template', campaigns: 'New campaign' };
  const filtered = items.filter(item => `${item.name || item.label || ''} ${item.phone_e164 || item.phone || ''} ${item.category || ''}`.toLowerCase().includes(query.toLowerCase()));
  const switchSection = id => { setItems([]); setQuery(''); setTemplateStatus('All'); setDialog(null); setSection(id); if (id !== 'overview') setWhatsappOpen(true); };
  const toggleWhatsapp = () => setWhatsappOpen(value => { sessionStorage.setItem('biz-studio.whatsapp', value ? 'closed' : 'open'); return !value; });
  return <div className={`workspace-layout${section === 'inbox' ? ' inbox-workspace' : ''}${section === 'inbox' && inboxFocus ? ' inbox-focus' : ''}`}>
    <aside className="sidebar">
      <div className="sidebar-brand"><div className="brand"><img src="/mark.svg" alt="" /><span className="brand-copy">EaseYourBiz <b>Studio</b></span></div><p className="brand-tagline">Your business. Our technologies. Endless possibilities.</p></div>
      <nav className="studio-navigation" aria-label="Studio navigation">
        <button aria-label="Overview" title="Overview" className={section === 'overview' ? 'nav-active' : ''} aria-current={section === 'overview' ? 'page' : undefined} onClick={() => switchSection('overview')}><LayoutDashboard size={19} className="nav-mark" aria-hidden="true"/><span>Overview</span></button>
      </nav>
      <p className="sidebar-label">YOUR TOOLS</p>
      <button type="button" className="channel-heading" aria-expanded={whatsappOpen} aria-controls="whatsapp-navigation" onClick={toggleWhatsapp}><span className="channel-icon"><Smartphone size={17} aria-hidden="true" /></span><strong className="channel-text">WhatsApp Business</strong><ChevronDown size={16} className={`channel-chevron${whatsappOpen ? ' is-open' : ''}`} aria-hidden="true" /></button>
      <nav id="whatsapp-navigation" aria-label="WhatsApp Business sections" hidden={!whatsappOpen}>{sections.filter(item => item.id !== 'overview').map(item => <button key={item.id} disabled={accessState !== 'ready'} title={accessState !== 'ready' ? 'WhatsApp Business is not available for this account' : item.label} aria-label={item.label} className={section === item.id ? 'nav-active' : ''} aria-current={section === item.id ? 'page' : undefined} onClick={() => switchSection(item.id)}>{React.createElement(icons[item.id], { size: 19, className: 'nav-mark', 'aria-hidden': true })}<span className="nav-label">{item.label}</span></button>)}{accessState === 'denied' && <p className="service-unavailable">Not enabled for this account</p>}</nav>
      <div className="future-tools" aria-label="Upcoming tools"><div><span>Google Business Profile</span><small>Coming soon</small></div><div><span>Customer retention</span><small>Coming soon</small></div></div>
      <div className="sidebar-footer">
        <ProfileMenu account={account} api={api} onSignOut={signOut}/>
      </div>
    </aside>
    <main className="workspace-main">
      <header className="workspace-header"><span className="header-location">{section === 'inbox' && <button type="button" className="inbox-nav-toggle icon-button" aria-label={inboxFocus ? 'Expand navigation' : 'Minimize navigation'} title={inboxFocus ? 'Expand navigation' : 'Minimize navigation'} onClick={() => setInboxFocus(value => !value)}>{inboxFocus ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}</button>}{section === 'overview' ? 'Overview' : section === 'inbox' ? 'Inbox' : 'WhatsApp Business'}</span>{spaces.length > 0 && <div className="header-workspace"><span className="workspace-symbol"><Building2 size={17} aria-hidden="true"/></span><div className="header-workspace-select"><small>Workspace</small><div className="select-wrap"><select aria-label="Workspace" value={workspace} onChange={selectWorkspace}>{spaces.map(space => <option key={space.id} value={space.id}>{space.name}</option>)}</select><ChevronDown size={15} aria-hidden="true"/></div></div><button className="workspace-detail-link" onClick={() => setWorkspaceDetails(true)}>Details</button></div>}</header>
      <div className="workspace-content">
        {section === 'overview' ? (workspace ? <Overview request={request} workspace={workspace} capabilities={capabilities} onNavigate={switchSection}/> : <div role="status" className="state-panel">{status}{!status.includes('Loading') && <button className="text-button" onClick={() => setAttempt(value => value + 1)}>Try again</button>}</div>) : section === 'inbox' ? (workspace ? <Inbox key={workspace} request={request} workspace={workspace} capabilities={capabilities} canManage={selectedSpace?.permissions?.includes('inbox.manage')}/> : <div className="state-panel" role="status">{status || 'No workspace available.'}</div>) : section === 'senders' ? <Accounts key={workspace} items={items} status={status} capabilities={capabilities} request={request} activateTestHost={activateTestHost} canManage={selectedSpace?.permissions?.includes('numbers.manage')} retry={() => workspace ? setRevision(value => value + 1) : setAttempt(value => value + 1)}/> : <>
        <div className="page-heading"><div><p className="eyebrow">WHATSAPP BUSINESS</p><h1>{page.label}</h1><p className="page-description">{{senders: 'Manage the numbers used for your WhatsApp messages.', contacts: 'Keep your contacts together in one place.', groups: 'Organise contacts into groups for your campaigns.', templates: 'Write and manage messages for your campaigns.', campaigns: 'Plan messages and keep track of your campaigns.'}[section]}</p></div>
          {canEdit && !status && <div className="heading-actions"><button className="primary-button" onClick={() => setDialog({ section: section === 'campaigns' ? 'campaign-planner' : section === 'contacts' ? 'contact-add' : section })}><Plus size={17} aria-hidden="true" /> {section === 'contacts' ? 'Add contacts' : actions[section]}</button></div>}
        </div>
        {section === 'templates' && <div className="template-status-wrap"><div className="template-tabs" aria-label="Template status">{['All', 'Drafts', 'In review', 'Approved', 'Rejected'].map(tab => <button type="button" key={tab} aria-pressed={templateStatus === tab} onClick={() => setTemplateStatus(tab)}>{tab}</button>)}</div><p>Approval status is a preview until Meta is connected.</p></div>}
        {section === 'templates' && !['All','Drafts'].includes(templateStatus) ? <div className="state-panel">Approval status is not available yet.</div> : status ? <div role="status" className="state-panel">{status}{!status.includes('Loading') && <button className="text-button" onClick={() => workspace ? setRevision(value => value + 1) : setAttempt(value => value + 1)}>Try again</button>}</div> : <div className="data-panel">
          {items.length > 0 && <div className="data-toolbar"><strong>{page.label}</strong><label className="search-field"><span className="sr-only">Search {page.label.toLowerCase()}</span><Search size={17} aria-hidden="true" /><input type="search" placeholder={`Search ${page.label.toLowerCase()}`} value={query} onChange={event => setQuery(event.target.value)} /></label></div>}
          {filtered.length === 0 ? <div className="empty-panel"><div className="empty-icon" aria-hidden="true">{React.createElement(icons[section], { size: 23, 'aria-hidden': true })}</div><strong>{query ? 'No matching results' : `No ${page.label.toLowerCase()} yet`}</strong><p>{query ? 'Try a different search.' : section === 'contacts' ? 'Add people one at a time, paste numbers, or upload a CSV.' : section === 'senders' ? 'Your connected numbers will appear here.' : 'Items you add will appear here.'}</p>{!query && canEdit && <button className="secondary-button" onClick={() => setDialog({ section: section === 'campaigns' ? 'campaign-planner' : section })}>{section === 'contacts' ? 'Add contacts' : actions[section]}</button>}</div> : <ul className="record-list">{filtered.map(item => <li key={item.id}><span className="record-icon" aria-hidden="true">{(item.name || item.label || '?').slice(0, 1).toUpperCase()}</span><div className="record-content"><strong>{item.name || item.label || 'Untitled'}</strong><small>{section === 'groups' ? `${item.member_count} ${item.member_count === 1 ? 'contact' : 'contacts'}` : section === 'campaigns' ? `${item.roster_size} ${item.roster_size === 1 ? 'contact' : 'contacts'}` : item.phone_e164 || item.phone || item.category || item.state || ''}</small>{section === 'templates' && <p className="record-preview">{item.body}</p>}</div>{((canEdit && section !== 'campaigns') || section === 'campaigns') && <button className="text-button" onClick={() => setDialog({ section, item })}>{section === 'groups' ? 'Manage contacts' : section === 'campaigns' ? 'Open' : 'Edit'}</button>}</li>)}</ul>}
        </div>}
        </>}
      </div>
      {workspaceDetails && selectedSpace && <WorkspaceDetails space={selectedSpace} onClose={() => setWorkspaceDetails(false)}/>}
      {dialog && (dialog.section === 'contact-add' || (dialog.section === 'contacts' && !dialog.item) ? <ContactAdd request={request} onClose={() => { setDialog(null); setRevision(value => value + 1); }}/> : dialog.section === 'campaign-planner' ? <MetaCampaignPlanner key={workspace} request={request} onClose={() => { setDialog(null); setRevision(value => value + 1); }}/> : dialog.section === 'templates' ? <TemplateEditor key={`${workspace}-${dialog.item?.id || 'new'}`} item={dialog.item} request={request} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); setRevision(value => value + 1); }}/> : dialog.section === 'campaigns' && dialog.item ? <MetaCampaignReport key={`${workspace}-${dialog.item.id}`} campaign={dialog.item} canEdit={selectedSpace?.permissions?.includes('campaigns.edit')} request={request} onClose={() => setDialog(null)} onSaved={() => setRevision(value => value + 1)} onDeleted={() => { setDialog(null); setRevision(value => value + 1); }} /> : <WorkspaceActions key={`${workspace}-${dialog.section}-${dialog.item?.id || 'new'}`} section={dialog.section} item={dialog.item} request={request} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); setRevision(value => value + 1); }} />)}
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(location.pathname.startsWith('/app') ? <Workspace /> : <Choice />);
