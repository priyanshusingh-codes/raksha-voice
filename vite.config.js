import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import transcribe from './api/gnani/transcribe.js';
import speak from './api/gnani/speak.js';

function localGnaniFunctions() {
  const routes = [
    ['/api/gnani/transcribe', transcribe],
    ['/api/gnani/speak', speak],
  ];
  return {
    name: 'local-gnani-functions',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const [path, handler] of routes) {
        server.middlewares.use(path, (req, res, next) => {
          req.gnaniEnv = env;
          Promise.resolve(handler(req, res)).catch(next);
        });
      }
    },
    configurePreviewServer(server) {
      for (const [path, handler] of routes) {
        server.middlewares.use(path, (req, res, next) => Promise.resolve(handler(req, res)).catch(next));
      }
    },
  };
}

export default defineConfig({ plugins: [react(), localGnaniFunctions()] });
