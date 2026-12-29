const $ = (s) => document.querySelector(s),
  I = (k) => icons[k] || '',
  esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
const btn = (action, label, icon = '', style = 'btn', disabled = false) =>
  '<button type="button" class="' +
  style +
  '" data-act="' +
  action +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  I(icon) +
  label +
  '</button>';
const badge = (s) =>
  '<span class="pill ' +
  (['Approved', 'Sent', 'Connected', 'Opted in'].includes(s)
    ? 'ok'
    : ['In review', 'Scheduled', 'Setup pending'].includes(s)
      ? 'wait'
      : ['Rejected', 'Paused', 'Opted out'].includes(s)
        ? 'bad'
        : '') +
  '">' +
  s +
  '</span>';
const icon = (s) => '<span class="icon">' + I(s) + '</span>';
const field = (label, id, extra = '') =>
  '<label>' +
  label +
  '<input id="' +
  id +
  '" required maxlength="60" autocomplete="off" ' +
  extra +
  '></label>';
const option = (id, label, selected = false) =>
  '<option value="' + id + '" ' + (selected ? 'selected' : '') + '>' + esc(label) + '</option>';
const choice = (name, id, label, checked = false) =>
  '<label class="check"><input type="checkbox" name="' +
  name +
  '" value="' +
  id +
  '" ' +
  (checked ? 'checked' : '') +
  '><span>' +
  label +
  '</span></label>';
const picked = (name) =>
  [...document.querySelectorAll('#modal input[name="' + name + '"]:checked')].map((el) => +el.value);
const blank = (text) => '<div class="empty">' + text + '</div>';
const note = (text) => '<div class="note">' + text + '</div>';
const line = (name, value) =>
  '<div class="flex" style="justify-content:space-between"><span>' +
  name +
  '</span><strong>' +
  esc(value) +
  '</strong></div>';
const account = (name, number, ready = true) => ({ name, number, ready, templates: [], campaigns: [] });
function workspace(name) {
  return { name, accounts: [], contacts: [], groups: [], sender: 0 };
}
const cafe = workspace('June Café'),
  bakery = workspace('Fig Bakery');
const businesses = [cafe, bakery];
cafe.accounts = [account('June Café', '•••• 0142'), account('June Catering', '•••• 0386')];
bakery.accounts = [account('Fig Bakery', '•••• 0732')];
const names = [
  'Asha Rao',
  'Meera Das',
  'Dev Shah',
  'Anil Joshi',
  'Isha Jain',
  'Kabir Roy',
  'Mira Ali',
  'Leena Paul',
  'Zoya Sen',
  'Aman Verma',
  'Amal Bose',
  'Tara Gill',
  'Anu Nair',
  'Riya Kapoor',
  'Pranav Rao',
  'Aditi Singh',
  'Manu Roy',
  'Nikhil Rai',
];
cafe.contacts = names.map((name, i) => ({
  name,
  number: '•••• ' + (2100 + i),
  permission: i === 3 ? 'Opted out' : i === 6 || i === 14 ? 'Unknown' : 'Opted in',
}));
cafe.groups = [
  ['Coffee club', [0, 1, 2, 3, 4, 5, 6, 7, 8]],
  ['Weekend regulars', [1, 2, 7, 9, 10, 11, 12, 13, 14]],
  ['Workshop guests', [4, 6, 8, 15, 16, 17]],
].map(([name, ids]) => ({ name, ids }));
const templates = [
  [
    'weekend_brunch',
    'Hi {{1}}, brunch is back at June Café! Bring a friend for two coffees and pancakes at ₹499 this Sunday.',
    'Approved',
  ],
  [
    'coffee_club',
    'Hi {{1}}, your next coffee comes with a cookie on us this Friday. Show this message at the counter.',
    'Approved',
  ],
  [
    'brewing_class',
    'Hi {{1}}, join our pour-over workshop on Saturday at 11 am. Reply BOOK to reserve a spot.',
    'Approved',
  ],
  ['summer_menu', 'Hi {{1}}, try our new mango cold brew this weekend.', 'In review'],
  ['welcome_offer', 'Hi {{1}}, enjoy a welcome drink on your next visit.', 'Draft'],
];
cafe.accounts[0].templates = templates.map(([name, text, status], i) => ({
  name,
  text,
  status,
  art: i === 0,
}));
cafe.accounts[0].campaigns = [
  ['Weekend brunch', 0, 1, 'Draft', 'Today'],
  ['Coffee club Friday', 1, 0, 'Sent', 'Yesterday'],
  ['Pour-over workshop', 2, 2, 'Sent', '12 Dec'],
  ['Sunday special', 0, 0, 'Sent', '6 Dec'],
  ['Workshop invitation', 2, 1, 'Sent', '2 Dec'],
].map(([name, template, group, status, date]) => ({
  name,
  template,
  groups: [group],
  status,
  date,
  count: cafe.groups[group].ids.filter((i) => cafe.contacts[i].permission === 'Opted in').length,
}));
// The second café number shares the same WhatsApp Business Account template library.
const counter = account('June Café', '•••• 0175');
counter.templates = cafe.accounts[0].templates;
cafe.accounts.push(counter);
let w = cafe,
  a = w.accounts[0],
  view = 'Campaigns',
  chosen = 0,
  filter = 'All',
  toastTimer;
const modal = $('#modal'),
  drawer = $('#drawer'),
  rail = $('#rail'),
  mobile = matchMedia('(max-width:980px)');
function moveRail() {
  drawer.close();
  if (mobile.matches) drawer.append(rail);
  else $('#layout').prepend(rail);
}
mobile.onchange = moveRail;
moveRail();
$('#menu').innerHTML = I('Menu');
$('#menu').onclick = () => drawer.showModal();
drawer.onclick = (e) => {
  if (e.target === drawer) drawer.close();
};
function toast(msg) {
  $('#toast').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), 3400);
}
function pop(title, body, submit, save) {
  modal.innerHTML =
    '<form><div class="dataTitle"><h2 id="formTitle">' +
    esc(title) +
    '</h2><button type="button" data-act="close" aria-label="Close">' +
    I('X') +
    '</button></div><div class="pad"><div class="stack">' +
    body +
    '<div class="error" role="alert"></div></div>' +
    (submit
      ? '<div class="actions">' +
        (submit === 'Submit for review (demo)'
          ? '<button type="submit" value="draft" class="btn">Save draft</button>'
          : btn('close', 'Cancel')) +
        '<button type="submit" class="primary">' +
        submit +
        '</button></div>'
      : '') +
    '</div></form>';
  modal.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    if (save) save();
  };
  if (!modal.open) modal.showModal();
  else modal.querySelector('button').focus();
  modal.scrollTop = 0;
  $('#toast').textContent = '';
}
function error(msg) {
  $('#modal .error').textContent = msg;
}
function finish(msg, page = view) {
  modal.close();
  go(page);
  toast(msg);
}
const pages = {
  Campaigns: 'Megaphone',
  Contacts: 'Users',
  Groups: 'LayoutDashboard',
  Templates: 'PanelLeft',
  Accounts: 'Settings',
};
function go(page) {
  view = page;
  filter = 'All';
  chosen = 0;
  draw();
  scrollTo(0, 0);
}
function draw() {
  rail.innerHTML =
    '<div class="brand"><img src="../mark.svg" alt="">EaseYourBiz <span>Studio</span></div><button id="closeNav" data-act="closeNav" aria-label="Close navigation">' +
    I('X') +
    '</button><div class="overline">Channels</div><button type="button" class="channel" data-act="collapse" aria-expanded="true">' +
    I('MessageCircle') +
    'WhatsApp' +
    I('ChevronDown') +
    '</button><nav aria-label="WhatsApp">' +
    Object.entries(pages)
      .map(([p, i]) => btn('go:' + p, p, i, p === view ? 'active' : ''))
      .join('') +
    '</nav>' +
    btn('google', 'Google Business Profile', 'MapPin', '') +
    '<div class="bottom">' +
    btn('settings', 'Settings', 'Settings', '') +
    '<div class="account"><button class="profile" data-act="profile"><span class="avatar">AM</span><span>Anaya Mehta<small>Owner</small></span>' +
    I('ChevronDown') +
    '</button></div></div>';
  rail.querySelector('.active').setAttribute('aria-current', 'page');
  $('#crumb').innerHTML = 'WhatsApp <span>/</span><b>' + view + '</b>';
  $('#business').innerHTML = icon('Store') + esc(w.name) + I('ChevronDown');
  $('#business').dataset.act = 'business';
  const [action, label] = {
    Campaigns: ['compose', 'New campaign'],
    Contacts: ['add', 'Add contact'],
    Groups: ['group', 'New group'],
    Templates: ['template', 'New template'],
    Accounts: ['link', 'Connect account'],
  }[view];
  $('#page').innerHTML =
    '<div class="title"><div><h1>' +
    view +
    '</h1><p><button data-act="sender">' +
    badge(a.ready ? 'Connected' : 'Setup pending') +
    esc(a.name) +
    ' ' +
    a.number +
    I('ChevronDown') +
    '</button></p></div>' +
    btn(action, label, 'Plus', 'primary') +
    '</div>';
  ({ Campaigns: campaigns, Contacts: contacts, Groups: groups, Templates: library, Accounts: accounts })[
    view
  ]();
}
const art =
  '<svg class="poster" viewBox="0 0 320 138" role="img" aria-label="June Café weekend brunch artwork"><rect width="320" height="138" fill="#ffddaa"/><path fill="#ef975c" d="M221 0H320V138H155Q239 72 221 0"/><g fill="#653121"><text x="18" y="25" font-size="10" letter-spacing="2">JUNE CAFÉ</text><text x="16" y="69" font-size="34" font-family="Georgia" font-weight="bold" letter-spacing="-1">Sunday</text><text x="16" y="103" font-size="35" font-family="Georgia" font-style="italic">brunch</text></g><g transform="rotate(-19 237 70)"><ellipse cx="231" cy="80" rx="66" ry="48" fill="#b85738"/><ellipse cx="235" cy="74" rx="66" ry="48" fill="#fff3db"/><ellipse cx="240" cy="71" rx="50" ry="38" fill="#f3c690"/><ellipse cx="284" cy="60" rx="19" ry="11" stroke="#215c51" stroke-width="8" fill="none"/><path d="M191 49Q192 105 235 103Q277 101 278 49Z" fill="#215c51"/><ellipse cx="235" cy="49" rx="44" ry="27" fill="#fff5df"/><ellipse cx="235" cy="49" rx="39" ry="22" fill="#955231"/><path d="M235 63Q200 43 222 37Q231 35 235 42Q245 30 253 40Q261 47 235 63" fill="#ffe6bc"/></g></svg>';
function bubble(t, person = 'Asha') {
  return (
    '<div class="paper"><div class="bubble">' +
    (t.art ? art : '') +
    '<p>' +
    esc(t.text.replaceAll('{{1}}', () => person)) +
    '</p><p>Reply STOP to opt out.</p><small>10:24 am</small></div></div>'
  );
}
const row = (act, ico, title, sub, status, active = false) =>
  '<button class="row ' +
  (active ? 'selected' : '') +
  '" data-act="' +
  act +
  '"><span class="flex">' +
  icon(ico) +
  '<span><strong>' +
  esc(title) +
  '</strong><small>' +
  esc(sub) +
  '</small></span></span>' +
  badge(status) +
  I('ArrowRight') +
  '</button>';
function campaigns() {
  $('#page').insertAdjacentHTML(
    'beforeend',
    '<div class="metrics">' +
      [
        ['Contacts', 'Contacts', w.contacts.length],
        ['Groups', 'Contact groups', w.groups.length],
        ['Templates', 'Approved templates', a.templates.filter((t) => t.status === 'Approved').length],
      ]
        .map(
          ([p, name, n]) =>
            '<button class="metric" data-act="go:' +
            p +
            '">' +
            icon(pages[p]) +
            '<span><small>' +
            name +
            '</small><span class="num">' +
            n +
            '</span></span>' +
            I('ArrowUpRight') +
            '</button>',
        )
        .join('') +
      '</div><div class="columns" id="campaignBody"></div>',
  );
  showCampaigns();
}
function showCampaigns() {
  const matches = a.campaigns
    .map((c, i) => i)
    .filter((i) => filter === 'All' || a.campaigns[i].status === filter);
  if (!matches.includes(chosen)) chosen = matches[0];
  const c = a.campaigns[chosen],
    t = c && a.templates[c.template];
  $('#campaignBody').innerHTML =
    '<article class="panel"><div class="heading"><h2>Recent campaigns</h2></div><div class="toolbar"><div>' +
    ['All', 'Draft', 'Sent']
      .map((s) =>
        btn('filter:' + s, s === 'Draft' ? 'Drafts' : s, '', 'tab ' + (s === filter ? 'active' : '')),
      )
      .join('') +
    '</div></div>' +
    matches
      .map((i) => {
        const x = a.campaigns[i];
        return row(
          'select:' + i,
          x.status === 'Draft' ? 'PanelLeft' : 'Send',
          x.name,
          x.groups.map((g) => w.groups[g].name).join(', ') + ' · ' + x.date,
          x.status,
          i === chosen,
        );
      })
      .join('') +
    (c ? '' : blank('No campaigns here yet.')) +
    '</article>' +
    (c
      ? '<article class="panel preview"><div class="heading"><h2>Message preview</h2>' +
        badge(c.status) +
        '</div>' +
        bubble(
          t,
          c.example || w.contacts[audience(c.groups).eligible[0]]?.name.split(' ')[0] || 'Customer',
        ) +
        '<div class="pad"><strong>' +
        esc(c.name) +
        '</strong><small>' +
        esc(a.name) +
        ' ' +
        a.number +
        ' · ' +
        (c.status === 'Sent' ? c.count + ' simulated sends' : 'Not sent') +
        '</small>' +
        btn(
          (c.status === 'Draft' ? 'edit:' : 'result:') + chosen,
          c.status === 'Draft' ? 'Continue draft' : 'View summary',
          'ArrowRight',
        ) +
        '</div></article>'
      : note('Start with a group and an approved template for this account.'));
}
function contacts() {
  $('#page').insertAdjacentHTML(
    'beforeend',
    '<article class="panel"><div class="heading"><h2>Address book · ' +
      w.contacts.length +
      '</h2></div><div class="toolbar"><input id="search" class="search" aria-label="Search contacts" placeholder="Search name or number">' +
      btn('go:Groups', 'Manage groups', 'Users', 'link') +
      '</div><div id="results"></div></article>',
  );
  const search = $('#search');
  search.oninput = () => {
    $('#results').innerHTML =
      w.contacts
        .map((c, i) =>
          [c.name, c.number].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())
            ? row(
                'person:' + i,
                'Users',
                c.name,
                c.number +
                  ' · ' +
                  (w.groups
                    .filter((g) => g.ids.includes(i))
                    .map((g) => g.name)
                    .join(', ') || 'No groups'),
                c.permission,
              )
            : '',
        )
        .join('') || blank('No matching contacts.');
  };
  search.oninput();
}
function groups() {
  $('#page').insertAdjacentHTML(
    'beforeend',
    '<article class="panel"><div class="pad"><h2>Contact groups</h2><p>Private lists for individual messages. Members never see one another.</p></div>' +
      w.groups
        .map((g, i) =>
          row(
            'group:' + i,
            'Users',
            g.name,
            g.ids.length + ' contacts',
            audience([i]).eligible.length + ' eligible',
          ),
        )
        .join('') +
      (w.groups.length ? '' : blank('Create a group, then add contacts.')) +
      '</article>',
  );
}
function group(id) {
  const g = w.groups[id];
  pop(
    g ? 'Edit group' : 'New group',
    field('Group name', 'groupName') +
      '<div><strong>Members</strong><small>Removing someone here keeps them in your address book.</small><div class="choices">' +
      w.contacts
        .map((c, i) => choice('members', i, esc(c.name) + ' · ' + c.number, g?.ids.includes(i)))
        .join('') +
      '</div></div>' +
      btn('newMember', 'Add new contact', 'Plus', 'link'),
    'Save group',
    () => {
      const name = $('#groupName').value.trim();
      if (!name || w.groups.some((x) => x !== g && x.name.toLowerCase() === name.toLowerCase()))
        return error('Use a unique group name.');
      const value = { name, ids: picked('members') };
      if (g) Object.assign(g, value);
      else w.groups.push(value);
      finish('Group saved');
    },
  );
  $('#groupName').value = g?.name || '';
  $('#modal [data-act="newMember"]').onclick = () => {
    const name = $('#groupName').value,
      ids = picked('members');
    const restore = () => {
      group(id);
      $('#groupName').value = name;
      document.querySelectorAll('[name=members]').forEach((x) => (x.checked = ids.includes(+x.value)));
    };
    contact(undefined, (i) => {
      ids.push(i);
      restore();
    });
    modal.querySelectorAll('[data-act=close]').forEach(
      (button) =>
        (button.onclick = (e) => {
          e.stopPropagation();
          restore();
        }),
    );
  };
}
function contact(id, callback) {
  const c = w.contacts[id];
  pop(
    c ? 'Contact details' : 'Add contact',
    note('Demo only. Use a fictional name and test number.') +
      field('Name', 'personName') +
      (c
        ? note(c.number)
        : field('WhatsApp number with country code', 'number', 'type="tel" placeholder="+91 …"')) +
      '<label>WhatsApp offers<select id="permission">' +
      ['Unknown', 'Opted in', 'Opted out'].map((s) => option(s, s, c?.permission === s)).join('') +
      '</select></label><small>Choose opted in only if this business has permission to send offers.</small>' +
      (callback
        ? ''
        : '<div>Groups<div class="choices">' +
          w.groups.map((g, i) => choice('memberships', i, esc(g.name), g.ids.includes(id))).join('') +
          '</div></div>'),
    'Save contact',
    () => {
      const name = $('#personName').value.trim(),
        number = c?.number || $('#number').value.replace(/[ ()-]/g, '');
      if (!name) return error('Enter a name.');
      if (!c && (!/^\+[1-9]\d{7,14}$/.test(number) || w.contacts.some((p) => p.number === number)))
        return error('Enter a unique number starting with + and the country code.');
      const i = c ? id : w.contacts.length;
      w.contacts[i] = { name, number, permission: $('#permission').value };
      if (callback) return callback(i);
      const m = picked('memberships');
      w.groups.forEach((g, j) => {
        g.ids = g.ids.filter((x) => x !== i);
        if (m.includes(j)) g.ids.push(i);
      });
      finish('Contact saved');
    },
  );
  $('#personName').value = c?.name || '';
}
function library() {
  $('#page').insertAdjacentHTML(
    'beforeend',
    '<article class="panel"><div class="pad"><h2>' +
      esc(a.name) +
      ' templates</h2><p>English · Marketing. Only approved templates can be used in campaigns.</p></div>' +
      a.templates
        .map((t, i) => row('template:' + i, 'PanelLeft', t.name, t.text.slice(0, 65) + '…', t.status))
        .join('') +
      (a.templates.length ? '' : blank('Create your first template for this account.')) +
      '</article>',
  );
}
function template(id) {
  const t = a.templates[id];
  if (t && ['Approved', 'In review'].includes(t.status)) {
    pop(
      t.name,
      badge(t.status) +
        bubble(t) +
        note('Simulated review. No request goes to Meta.') +
        (t.status === 'Approved'
          ? btn('use:' + id, 'Use in campaign', 'Send', 'primary')
          : '<div class="actions">' +
            btn('reject:' + id, 'Simulate rejection') +
            btn('approve:' + id, 'Simulate approval', '', 'primary') +
            '</div>'),
    );
    return;
  }
  pop(
    t ? 'Edit template' : 'New template',
    note('Marketing · English · ' + esc(a.name)) +
      (t?.status === 'Rejected'
        ? note('Sample feedback: clarify the offer and expiry date before resubmitting.')
        : '') +
      '<label>Offer or announcement<input id="prompt" maxlength="350" placeholder="20% off brunch this Sunday"></label>' +
      btn('generate', 'Generate draft', 'Sparkles') +
      field('Template name', 'templateName', 'pattern="[a-z0-9_]+" placeholder="sunday_brunch"') +
      '<label>Message<textarea id="message" required maxlength="800" placeholder="Write your message or generate a draft above."></textarea></label><small>Use {{1}} for the first name. The opt-out line is included automatically.</small><div id="sample"></div>',
    'Submit for review (demo)',
    () => {
      const name = $('#templateName').value,
        text = $('#message').value.trim();
      if (a.templates.some((x) => x !== t && x.name === name))
        return error('Choose a different template name.');
      if (!text || /[{}]/.test(text.replace('{{1}}', '')))
        return error('Enter a message with at most one {{1}} placeholder.');
      const status = modal.querySelector('form').dataset.draft === 'yes' ? 'Draft' : 'In review';
      const next = { name, text, status };
      if (t) Object.assign(t, next);
      else a.templates.push(next);
      finish(
        status === 'Draft' ? 'Draft saved' : 'Review simulated. Open the template to try approval.',
        'Templates',
      );
    },
  );
  const form = modal.querySelector('form');
  form.addEventListener(
    'submit',
    (e) => (form.dataset.draft = e.submitter?.value === 'draft' ? 'yes' : 'no'),
    true,
  );
  $('#templateName').value = t?.name || '';
  const message = $('#message');
  message.value = t?.text || '';
  message.oninput = () =>
    ($('#sample').innerHTML = bubble({ text: message.value || 'Your message preview' }));
  message.oninput();
  $('#modal [data-act=generate]').onclick = () => {
    const prompt = $('#prompt').value.trim();
    if (!prompt) return error('Add an offer first.');
    $('#modal .error').textContent = '';
    if (!$('#templateName').value)
      $('#templateName').value =
        prompt
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .slice(0, 45) || 'offer';
    message.value =
      'Hi {{1}}, here’s an update from ' +
      w.name +
      '! ' +
      prompt.replace(/[.!]+$/, '') +
      '. Reply to learn more.';
    message.oninput();
  };
}
function audience(groups) {
  const all = groups.flatMap((i) => w.groups[i].ids),
    ids = [...new Set(all)];
  const by = (s) => ids.filter((i) => w.contacts[i].permission === s);
  return {
    eligible: by('Opted in'),
    unknown: by('Unknown'),
    out: by('Opted out'),
    duplicates: all.length - ids.length,
  };
}
function compose(id, templateId, draft) {
  const c = draft || a.campaigns[id];
  if (!a.ready)
    return pop(
      'Finish setup',
      note('This sender is pending. Finish setup or switch senders first.') +
        btn('go:Accounts', 'Manage accounts'),
    );
  if (!w.groups.length || !a.templates.some((t) => t.status === 'Approved')) {
    return pop(
      'Before your first campaign',
      note('You need a contact group and an approved marketing template for this sender.') +
        (!w.groups.length ? btn('go:Groups', 'Create a group', 'Users') : '') +
        (!a.templates.some((t) => t.status === 'Approved')
          ? btn('go:Templates', 'Prepare a template', 'PanelLeft')
          : ''),
    );
  }
  const read = () => ({
    name: $('#campaignName').value.trim(),
    template: +$('#templateId').value,
    groups: picked('audience'),
    status: 'Draft',
    date: 'Today',
  });
  pop(
    'New campaign',
    note('From ' + esc(a.name) + ' · ' + a.number) +
      field('Campaign name', 'campaignName') +
      '<label>Approved template<select id="templateId">' +
      a.templates
        .map((t, i) =>
          t.status === 'Approved' ? option(i, t.name, (c?.template ?? templateId) === i) : '',
        )
        .join('') +
      '</select></label><div><strong>Choose groups</strong>' +
      w.groups
        .map((g, i) => choice('audience', i, esc(g.name) + ' · ' + g.ids.length, c?.groups.includes(i)))
        .join('') +
      '</div><div id="tally"></div>' +
      btn('saveCampaign', 'Save draft'),
    'Review campaign',
    () => {
      const value = read();
      if (!value.name || !audience(value.groups).eligible.length)
        return error('Enter a name and select at least one eligible contact.');
      review(value, id);
    },
  );
  $('#campaignName').value = c?.name || '';
  const update = () => {
    const q = audience(picked('audience'));
    $('#tally').innerHTML = note(
      '<strong>' +
        q.eligible.length +
        ' eligible</strong> · ' +
        q.duplicates +
        ' duplicates removed · ' +
        q.unknown.length +
        ' unknown permission · ' +
        q.out.length +
        ' opted out',
    );
  };
  modal.querySelectorAll('input[name=audience]').forEach((el) => (el.onchange = update));
  update();
  $('#modal [data-act=saveCampaign]').onclick = () => {
    const value = read();
    if (!value.name) return error('Name your draft.');
    saveCampaign(value, id);
  };
}
function saveCampaign(value, id) {
  if (id === undefined) a.campaigns.unshift(value);
  else a.campaigns[id] = value;
  finish(
    value.status === 'Sent' ? 'Simulation complete. No messages sent.' : 'Draft saved',
    'Campaigns',
  );
  chosen = id ?? 0;
  showCampaigns();
}
function review(value, id) {
  const q = audience(value.groups),
    t = a.templates[value.template],
    example = w.contacts[q.eligible[0]].name.split(' ')[0];
  pop(
    'Review campaign',
    line('From', a.name + ' ' + a.number) +
      line('Template', t.name) +
      bubble(t, example) +
      line('Unique recipients', q.eligible.length) +
      '<details><summary>Review recipients and exclusions</summary>' +
      [
        ['Included', q.eligible],
        ['Opted out', q.out],
        ['Permission unknown', q.unknown],
      ]
        .map(
          ([label, ids]) =>
            '<p>' +
            label +
            ' · ' +
            esc(ids.map((i) => w.contacts[i].name).join(', ') || 'None') +
            '</p>',
        )
        .join('') +
      '</details>' +
      note('Preview only. No messages will be sent or charged.') +
      btn('backEdit', 'Edit campaign'),
    'Simulate send to ' + q.eligible.length,
    () => {
      if (
        !a.ready ||
        t.status !== 'Approved' ||
        audience(value.groups).eligible.join() !== q.eligible.join()
      )
        return error('Eligibility changed. Review again.');
      saveCampaign({ ...value, example, count: q.eligible.length, status: 'Sent' }, id);
    },
  );
  $('#modal [data-act=backEdit]').onclick = () => compose(id, undefined, value);
}
function accounts() {
  $('#page').insertAdjacentHTML(
    'beforeend',
    '<article class="panel"><div class="pad"><h2>WhatsApp Business accounts</h2><p>Meta business portfolio · ' +
      esc(w.name) +
      '. Select a sender to view its campaigns and account templates.</p></div>' +
      w.accounts
        .map((x, i) =>
          row(
            'switch:' + i,
            'MessageCircle',
            x.name,
            x.number + (a === x ? ' · Selected' : ''),
            x.ready ? 'Connected' : 'Setup pending',
            x === a,
          ),
        )
        .join('') +
      '</article><br>' +
      note(
        'Contacts and groups belong to ' +
          esc(w.name) +
          '. Numbers under the same WhatsApp Business account share templates. Switch businesses in the top right.',
      ),
  );
}
function signup() {
  pop(
    'Connect WhatsApp',
    note(
      'Embedded Signup walkthrough · 1 of 3. In the live product, Meta would handle sign-in and permissions. This demo never asks for credentials.',
    ) +
      '<label>Connection type<select id="route"><option value="existing">Connect an existing business account</option><option value="new">Create a new account</option><option value="app">Keep using the Business app if eligible</option></select></label><p>Have access to your Meta business portfolio and the phone you want to connect.</p>',
    'Simulate Meta sign-in',
    () => assets($('#route').value),
  );
}
function assets(route) {
  const existing = route === 'existing',
    app = route === 'app';
  const name = w.name + (existing ? ' Events' : app ? ' Mobile' : ' Online'),
    number = existing ? '•••• 0861' : app ? '•••• 0754' : '•••• 0251';
  const already = w.accounts.findIndex((x) => x.number === number);
  pop(
    'Choose business assets',
    note('Embedded Signup · 2 of 3. Example assets only.') +
      line('Business portfolio', w.name) +
      line(existing ? 'Existing account' : 'Account to create', name) +
      line('Sender', number) +
      (already >= 0
        ? note('Already linked. You can select this sender without adding it again.')
        : choice(
            'access',
            0,
            'Allow Studio to manage templates and send WhatsApp messages for this account.',
          )),
    already >= 0 ? 'Select sender' : 'Continue',
    () => {
      if (already >= 0) return switchSender(already);
      if (!picked('access').length) return error('Grant simulated access to continue.');
      pop(
        'Confirm sender',
        note('Embedded Signup · 3 of 3') +
          line('Account', name) +
          line('Phone number', number) +
          '<p>' +
          (app
            ? 'Meta checks eligibility and may ask you to scan a QR code in WhatsApp Business. No scanning here.'
            : existing
              ? 'Confirm access to the selected sender.'
              : 'A real signup would verify phone ownership with Meta. No code is needed in this demo.') +
          '</p>' +
          choice('ready', 0, 'Simulate successful verification and sender setup', true),
        'Finish demo setup',
        () => {
          w.accounts.push(account(name, number, picked('ready').length === 1));
          switchSender(w.accounts.length - 1);
        },
      );
    },
  );
}
function switchSender(i) {
  w.sender = i;
  a = w.accounts[i];
  finish(a.ready ? 'Sender selected' : 'Setup still pending', 'Accounts');
}
function pickSender(i) {
  const x = w.accounts[i];
  if (x.ready) return switchSender(i);
  pop(
    'Setup pending',
    note(esc(x.name) + ' · Sender verification or registration is incomplete. Sending is blocked.'),
    'Simulate completion',
    () => {
      x.ready = true;
      switchSender(i);
    },
  );
}
document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-act]')?.dataset.act;
  if (!action) return;
  const [key, raw] = action.split(':'),
    id = raw === undefined ? undefined : +raw;
  if (key === 'collapse') {
    const nav = rail.querySelector('nav');
    nav.hidden = !nav.hidden;
    rail.querySelector('.channel').setAttribute('aria-expanded', String(!nav.hidden));
    return;
  }
  if (drawer.open) drawer.close();
  switch (key) {
    case 'close':
      modal.close();
      break;
    case 'go':
      modal.close();
      go(raw);
      break;
    case 'business':
      pop(
        'Switch business',
        note('Each business has a separate address book, groups and connections.') +
          businesses
            .map((x, i) => btn('workspace:' + i, x.name + (x === w ? ' · Selected' : ''), 'Store'))
            .join(''),
      );
      break;
    case 'workspace':
      w = businesses[id];
      a = w.accounts[w.sender];
      finish('Workspace changed', 'Campaigns');
      break;
    case 'sender':
      pop(
        'Choose sender',
        w.accounts
          .map((x, i) =>
            btn(
              'switch:' + i,
              esc(x.name) + ' ' + x.number + (x.ready ? '' : ' · Pending'),
              'MessageCircle',
            ),
          )
          .join('') + btn('link', 'Connect account', 'Plus', 'link'),
      );
      break;
    case 'switch':
      pickSender(id);
      break;
    case 'link':
      signup();
      break;
    case 'add':
      contact();
      break;
    case 'person':
      contact(id);
      break;
    case 'group':
      group(id);
      break;
    case 'template':
      template(id);
      break;
    case 'approve':
    case 'reject':
      a.templates[id].status = key === 'approve' ? 'Approved' : 'Rejected';
      finish('Simulated status updated');
      break;
    case 'filter':
      filter = raw;
      showCampaigns();
      break;
    case 'select':
      chosen = id;
      showCampaigns();
      if (innerWidth <= 760) $('.preview').scrollIntoView();
      else $('.selected').focus({ preventScroll: true });
      break;
    case 'use':
      modal.close();
      compose(undefined, id);
      break;
    case 'compose':
      compose();
      break;
    case 'edit':
      compose(id);
      break;
    case 'result': {
      const c = a.campaigns[id];
      pop(
        c.name,
        line('Simulated sends', c.count) +
          line('Sender', a.name + ' ' + a.number) +
          note('No live delivery or read receipts.'),
      );
      break;
    }
    case 'google':
      pop(
        'Google Business Profile',
        note('Planned for the next study. Profile edits, photos and posts will live here.'),
      );
      break;
    case 'profile':
      pop('Anaya Mehta', note('Owner · ' + esc(w.name)) + btn('business', 'Switch business', 'Store'));
      break;
    case 'settings':
      pop(
        'Workspace settings',
        note(
          'Fictional data only. Changes last until you reload. Nothing is sent to Meta or saved to a server.',
        ) +
          btn('go:Accounts', 'Manage WhatsApp accounts', 'Settings') +
          btn('reset', 'Reset sample data'),
      );
      break;
    case 'reset':
      location.reload();
      break;
  }
});
draw();
