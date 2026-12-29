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

export default defineConfig({
  publicDir: 'mockups',
  plugins: [previewRoutes()],
  server: { port: 19106 },
  preview: { port: 19106 },
});
