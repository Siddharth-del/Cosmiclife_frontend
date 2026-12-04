import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_DEV_PROXY_TARGET;

  return {
    plugins: [react()],
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
    server: {
      port: 5173,
      // The backend issues its JWT as a `Secure; SameSite=None; Path=/api` cookie and only
      // allows CORS from its production origins. In development we therefore talk to it
      // through this same-origin proxy, and relax the cookie flags so it is also accepted on
      // plain-http localhost (Safari rejects Secure cookies there). Production is untouched.
      proxy: target
        ? {
            '/api': {
              target,
              changeOrigin: true,
              secure: true,
              configure: (proxy) => {
                proxy.on('proxyRes', (proxyRes) => {
                  const cookies = proxyRes.headers['set-cookie'];
                  if (cookies) {
                    proxyRes.headers['set-cookie'] = cookies.map((c) =>
                      c
                        .replace(/;\s*Secure/gi, '')
                        .replace(/;\s*SameSite=None/gi, '; SameSite=Lax'),
                    );
                  }
                });
              },
            },
          }
        : undefined,
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            vendor: ['axios', 'zustand', 'react-hook-form'],
          },
        },
      },
    },
  };
});
