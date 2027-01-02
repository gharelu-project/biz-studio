// Local Studio sign-in through UMS.
const issuer = 'http://localhost:19101',
  client = 'biz-studio',
  callback = location.protocol === 'https:' ? location.origin + '/login/' : 'http://localhost:19106/login/',
  tokenEndpoint = location.protocol === 'https:' ? '/ums-token' : issuer + '/token';
const $ = (selector) => document.querySelector(selector);
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
const nonce = () => encode(crypto.getRandomValues(new Uint8Array(32)));
const key = 'biz-studio.flow';
const accountKey = 'biz-studio.account';
function fail(message) {
  $('#entry').hidden = false;
  $('#title').textContent = 'Sign-in paused';
  $('#lead').textContent = '';
  $('#error').textContent = message;
}
async function start() {
  const verifier = nonce(),
    state = nonce();
  const challenge = encode(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  );
  const query = new URLSearchParams({
    client_id: client,
    redirect_uri: callback,
    response_type: 'code',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  if (sessionStorage.getItem('biz-studio.signedOut')) query.set('prompt', 'login');
  sessionStorage.setItem(key, JSON.stringify({ verifier, state }));
  location.replace(issuer + '/authorize?' + query);
}
async function complete() {
  const params = new URLSearchParams(location.search);
  history.replaceState(null, '', callback);
  const stored = sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  const flow = JSON.parse(stored || 'null');
  if (!flow?.state || flow.state !== params.get('state') || !params.get('code'))
    return fail('Sign-in was cancelled or expired. Please start again.');
  const res = await fetch(tokenEndpoint, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: client,
      redirect_uri: callback,
      code: params.get('code'),
      code_verifier: flow.verifier,
    }),
  });
  if (!res.ok) throw Error();
  const { access_token, expires_in, user } = await res.json();
  if (!access_token || !(expires_in > 0) || !user?.id) throw Error();
  sessionStorage.setItem(accountKey, JSON.stringify({ user, accessToken: access_token, expiresAt: Date.now() + expires_in * 1000, version: 2 }));
  sessionStorage.removeItem('biz-studio.signedOut');
  showAccount(user, access_token);
}
function showAccount() {
  location.replace('/app/');
}

if (location.origin + location.pathname !== callback) {
  $('#title').textContent = 'Local preview';
  $('#lead').textContent = 'Open ' + callback + ' with Studio and UMS running to sign in.';
} else {
  const connect = () => start().catch(() => fail('Allow session storage and try again.'));
  $('#retry').onclick = connect;
  if (location.search)
    complete().catch(() => fail('Could not complete sign-in. Please try again.'));
  else {
    let account;
    try { account = JSON.parse(sessionStorage.getItem(accountKey) || 'null'); } catch { account = null; }
    if (account?.version === 2 && account?.user?.id && account.accessToken && account.expiresAt > Date.now()) showAccount(account.user, account.accessToken);
    else { sessionStorage.removeItem(accountKey); connect(); }
  }
}
