import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BarChart3, ContactRound, Layers3, Megaphone } from 'lucide-react';

export function Overview({ request, workspace, capabilities, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!workspace) return;
    const controller = new AbortController();
    setData(null); setLoading(true);
    async function getContacts() {
      let cursor = null, count = 0;
      do {
        const page = await request('GET', `/contacts?limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, null, controller.signal);
        count += page.items.length;
        cursor = page.next_cursor;
      } while (cursor);
      return count;
    }
    Promise.allSettled([getContacts(), request('GET', '/groups', null, controller.signal), request('GET', '/templates', null, controller.signal), request('GET', '/campaigns', null, controller.signal)])
      .then(results => {
        if (controller.signal.aborted) return;
        setData(results.map(result => result.status === 'fulfilled' ? result.value : null));
        setLoading(false);
      });
    return () => controller.abort();
  }, [workspace, request]);
  const [contacts, groups, templates, campaigns] = data || [];
  const recent = campaigns?.slice(0, 5) || [];
  const runs = campaigns?.flatMap(campaign => (campaign.runs || []).map(run => ({ ...run, campaign: campaign.name }))) || [];
  const recentRuns = runs.filter(run => run.created_at).sort((a,b) => new Date(a.created_at) - new Date(b.created_at)).slice(-6);
  const max = Math.max(1, ...recentRuns.map(run => Number(run.sent) || 0));
  const metrics = [
    { label: 'Contacts', value: contacts, icon: ContactRound, section: 'contacts' },
    { label: 'Groups', value: groups?.length, icon: Layers3, section: 'groups' },
    { label: 'Templates', value: templates?.length, icon: BarChart3, section: 'templates' },
    { label: 'Campaigns', value: campaigns?.length, icon: Megaphone, section: 'campaigns' },
  ];
  return <div className="overview">
    <div className="overview-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Overview</h1><p className="page-description">A snapshot of your WhatsApp activity.</p></div></div>
    {loading ? <div className="state-panel" role="status">Loading your overview…</div> : <>
      {data?.some(value => value === null) && <p className="overview-unavailable" role="status">Some metrics are unavailable for this account.</p>}
      <div className="metric-grid">{metrics.map(metric => <button type="button" className="metric-card" key={metric.label} onClick={() => onNavigate(metric.section)}><span className="metric-top"><span className="metric-icon"><metric.icon size={18}/></span><ArrowUpRight size={16}/></span><span className="metric-value">{metric.value ?? '—'}</span><span className="metric-label">{metric.label}</span></button>)}</div>
      <div className="overview-grid"><section className="overview-card usage-card"><div className="overview-card-heading"><div><h2>Message usage</h2><p>Your account limit and usage.</p></div></div><div className="usage-empty"><strong>Not available yet</strong><p>Message limits and usage will appear here when they are available for your account.</p></div></section>
      <section className="overview-card"><div className="overview-card-heading"><div><h2>Campaign activity</h2><p>Recorded sends from recent campaign runs.</p></div><button className="text-button" onClick={() => onNavigate('campaigns')}>View campaigns →</button></div>
        {recentRuns.length ? <div className="activity-chart" role="img" aria-label={recentRuns.map(run => `${run.campaign}: ${run.sent || 0} sent`).join(', ')}>{recentRuns.map((run,index) => <div className="bar-column" key={index}><strong>{run.sent || 0}</strong><div className="bar-track"><div className="bar-fill" style={{height: `${Math.max(3, (Number(run.sent) || 0) / max * 100)}%`}}/></div><small>{new Date(run.created_at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></div>)}</div> : <div className="chart-empty"><BarChart3 size={22}/><p>No campaign activity yet.</p></div>}
        {capabilities?.message_delivery === 'simulated' && <p className="simulation-note">Delivery is currently simulated.</p>}
      </section></div>
      <section className="overview-card recent-card"><div className="overview-card-heading"><div><h2>Recent campaigns</h2><p>Your latest campaign activity.</p></div><button className="text-button" onClick={() => onNavigate('campaigns')}>View all →</button></div>{campaigns === null ? <p className="overview-empty">Campaigns aren’t available for this account.</p> : recent.length ? <ul className="recent-list">{recent.map(campaign => <li key={campaign.id}><span className="record-icon"><Megaphone size={17}/></span><span><strong>{campaign.name}</strong><small>{campaign.roster_size} {campaign.roster_size === 1 ? 'contact' : 'contacts'}</small></span><time>{campaign.created_at ? new Date(campaign.created_at).toLocaleDateString() : ''}</time></li>)}</ul> : <p className="overview-empty">No campaigns yet. Create one when you’re ready.</p>}</section>
    </>}
  </div>;
}
