// Local integration only. The fictional WhatsApp demo never receives credentials.
const issuer = 'http://localhost:19101',
  client = 'biz-studio',
  callback = 'http://localhost:19106/login/';
const $ = (selector) => document.querySelector(selector);
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
const nonce = () => encode(crypto.getRandomValues(new Uint8Array(32)));
const key = 'biz-studio.flow';
function busy(flag) {
  document.querySelectorAll('[data-mode]').forEach((b) => (b.disabled = flag));
}
function fail(message) {
  busy(false);
  $('#error').textContent = message;
}
async function start(mode) {
  busy(true);
  const verifier = nonce(),
    state = nonce();
  const challenge = encode(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  );
  const query = new URLSearchParams({
    client_id: client,
    redirect_uri: callback,
    response_type: 'code',
    mode,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  if (sessionStorage.getItem('biz-studio.signedOut')) query.set('prompt', 'login');
  sessionStorage.setItem(key, JSON.stringify({ verifier, state }));
  location.assign(issuer + '/authorize?' + query);
}
async function complete() {
  const params = new URLSearchParams(location.search);
  history.replaceState(null, '', callback);
  busy(true);
  const stored = sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  const flow = JSON.parse(stored || 'null');
  if (!flow?.state || flow.state !== params.get('state') || !params.get('code'))
    return fail('Sign-in was cancelled or expired. Please start again.');
  const res = await fetch(issuer + '/token', {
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
  const { access_token, expires_in } = await res.json();
  if (!access_token || !(expires_in > 0)) throw Error();
  // No protected API is connected yet. Discard the token after testing the exchange.
  sessionStorage.removeItem('biz-studio.signedOut');
  $('#entry').hidden = true;
  $('#signed').hidden = false;
  $('#title').textContent = 'Sign-in confirmed';
  $('#lead').textContent =
    'Gharelu verified your account. Studio currently opens a sample business with fictional data.';
  $('#exit').onclick = () => {
    sessionStorage.setItem('biz-studio.signedOut', '1');
    location.replace(callback);
  };
}
if (location.origin + location.pathname !== callback) {
  busy(true);
  $('#error').textContent =
    'For local sign-in, open ' +
    callback +
    ' with Studio and UMS running. You can still explore the demo.';
} else {
  document
    .querySelectorAll('[data-mode]')
    .forEach(
      (b) =>
        (b.onclick = () =>
          start(b.dataset.mode).catch(() => fail('Allow session storage and try again.'))),
    );
  if (location.search)
    complete().catch(() => fail('Could not complete sign-in. Try again or open the demo.'));
}
