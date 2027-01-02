import { defineConfig } from 'vite';

function previewRoutes() {
  const rewrite = (request, _response, next) => {
    if (request.url?.match(/^\/(login|whatsapp)\/(?:\?|$)/)) {
      request.url = request.url.replace(/^(\/(?:login|whatsapp)\/)/, '$1index.html');
    }
    next();
  };
  return {
    name: 'preview-routes',
    configureServer(server) { server.middlewares.use(rewrite); },
    configurePreviewServer(server) { server.middlewares.use(rewrite); },
  };
}

// Development server only: accept one explicitly configured test host. The update is
// accepted only from a local Studio page and after Sandesh authorizes the workspace user.
function testHost() {
  let testHostname = '';
  return {
    name: 'local-meta-test-host',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        let hostname;
        try {
          if (!req.headers.host || !/^[a-z0-9.:[\]-]+$/i.test(req.headers.host)) throw Error();
          hostname = new URL('http://' + req.headers.host).hostname;
        } catch { res.writeHead(400).end('Invalid host'); return; }
        if (!['localhost', '127.0.0.1', '[::1]'].includes(hostname) && hostname !== testHostname) {
          res.writeHead(403).end('Test host is not configured'); return;
        }
        if (!['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
          try {
            const check = await fetch('http://127.0.0.1:19104/api/v1/meta/dev-host-safety', { signal: AbortSignal.timeout(5000) });
            if (!check.ok || !(await check.json()).public_test_allowed) throw Error();
          } catch { res.writeHead(503).end('Public testing requires authenticated Sandesh'); return; }
        }
        if (req.url !== '/__studio/meta-test-host') { next(); return; }
        const localOrigins = [`http://localhost:${server.config.server.port}`, `http://127.0.0.1:${server.config.server.port}`];
        if (req.method !== 'POST' || !localOrigins.includes(req.headers.origin) || !req.headers.authorization) {
          res.writeHead(403).end('Open development settings from local Studio'); return;
        }
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 2048) { res.writeHead(413).end(); return; }
        }
        try {
          const { workspace } = JSON.parse(body);
          if (typeof workspace !== 'string' || !/^[0-9a-f-]{36}$/i.test(workspace)) throw Error();
          const response = await fetch(`http://127.0.0.1:19104/api/v1/workspaces/${encodeURIComponent(workspace)}/meta/dev-settings`, {
            headers: { Authorization: req.headers.authorization }, signal: AbortSignal.timeout(5000),
          });
          if (!response.ok) throw Error();
          const settings = await response.json();
          if (!settings.public_test_allowed) {
            res.writeHead(409, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Public testing requires UMS authentication; development impersonation cannot be exposed.' }));
            return;
          }
          const origin = new URL(settings.https_origin);
          if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) throw Error();
          testHostname = origin.hostname;
          res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ enabled: true }));
        } catch { res.writeHead(400).end('Could not activate the saved test host'); }
      });
    },
  };
}

export default defineConfig({
  publicDir: 'mockups',
  plugins: [testHost(), previewRoutes()],
  server: {
    port: 19106,
    allowedHosts: true, // The testHost plugin performs the dynamic, exact-host check.
    proxy: {
      '/sandesh-api/api/v1': { target: 'http://127.0.0.1:19104', rewrite: path => path.replace(/^\/sandesh-api/, '') },
      '/ums-token': { target: 'http://127.0.0.1:19101', rewrite: () => '/token' },
    },
  },
  preview: { port: 19106, allowedHosts: [] },
});
