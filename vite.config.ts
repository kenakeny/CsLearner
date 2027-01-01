import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { notionSyncPlugin } from './server/notionSync';

export default defineConfig({
  plugins: [react(), notionSyncPlugin()],
});
