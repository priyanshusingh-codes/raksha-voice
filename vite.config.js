import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import transcribe from './api/gnani/transcribe.js';
import speak from './api/gnani/speak.js';
import answer from './api/gnani/answer.js';

function localGnaniFunctions() {
  let localEnv = {};
  const routes = [
    ['/api/gnani/transcribe', transcribe],
    ['/api/gnani/speak', speak],
    ['/api/gnani/answer', answer],
  ];
  return {
    name: 'local-gnani-functions',
    configureServer(server) {
      localEnv = loadEnv(server.config.mode, process.cwd(), '');
      for (const [path, handler] of routes) {
        server.middlewares.use(path, (req, res, next) => {
          req.gnaniEnv = localEnv;
          Promise.resolve(handler(req, res)).catch(next);
        });
      }
    },
    configurePreviewServer(server) {
      localEnv = loadEnv(server.config.mode, process.cwd(), '');
      for (const [path, handler] of routes) {
        server.middlewares.use(path, (req, res, next) => {
          req.gnaniEnv = localEnv;
          Promise.resolve(handler(req, res)).catch(next);
        });
      }
    },
  };
}

export default defineConfig({ plugins: [react(), localGnaniFunctions()] });
