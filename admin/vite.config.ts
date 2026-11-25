import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

// index.html's policy lets the page connect only to itself and, in
// development, to the dev server's own socket. Run against an API on
// another origin (VITE_API_URL) it must reach that origin too, or every
// request is blocked with nothing but a console error. Nothing else is
// ever added.
const WRITTEN = "connect-src 'self' ws://localhost:5400";
function connectSrc(apiUrl: string | undefined): Plugin {
  return {
    name: 'csp-connect-src',
    transformIndexHtml(html, ctx) {
      // A path (the panel's own server) needs nothing added; only another origin does.
      const api = apiUrl && /^https?:/.test(apiUrl) ? new URL(apiUrl).origin : null;
      const socket = ctx.server ? `ws://localhost:${String(ctx.server.config.server.port)}` : null;
      // Fails the build rather than ship a policy this plugin silently stopped rewriting.
      if (!html.includes(WRITTEN)) throw new Error('index.html no longer has the connect-src this plugin rewrites.');
      return html.replace(WRITTEN, ['connect-src', "'self'", api, socket].filter(Boolean).join(' '));
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), connectSrc(loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL ?? process.env.VITE_API_URL)],
  resolve: { alias: { '@': resolve(import.meta.dirname, './src') } },
  // Laravel serves the built panel at /admin and answers its API on the same
  // origin, so the session cookie is first-party. In development the dev
  // server passes those paths through to Laravel (LARAVEL_URL).
  // The built files live at /admin-app/, not /admin/: a real folder named
  // like the route made PHP's server treat /admin/enquiries as a script in
  // that folder, and Laravel then routed it as /enquiries.
  base: '/admin-app/',
  server: {
    port: 5400,
    strictPort: true,
    host: 'localhost',
    proxy: Object.fromEntries(['/api', '/sanctum', '/storage', '/img', '/enquiry-signatures'].map((p) => [p, { target: process.env.LARAVEL_URL ?? 'http://127.0.0.1:8123', changeOrigin: false }])),
  },
  build: {
    outDir: '../public/admin-app',
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          // React and the router change rarely: their own file stays cached across releases.
          groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/, priority: 3 }],
        },
      },
    },
  },
}));
