import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

const syncAppBrandAssets = () => {
  const copyIfAvailable = (srcRel, destRel) => {
    try {
      const srcPath = path.resolve(__dirname, srcRel);
      const destPath = path.resolve(__dirname, destRel);
      if (fs.existsSync(srcPath)) {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        if (!fs.existsSync(destPath)) {
          fs.copyFileSync(srcPath, destPath);
        }
      }
    } catch {
      // Safe no-op if external flutter_app folder is unavailable
    }
  };

  return {
    name: 'sync-app-brand-assets',
    configResolved() {
      copyIfAvailable('../flutter_app/assets/images/app_logo.png', './public/images/app-logo.png');
      copyIfAvailable('../flutter_app/assets/images/app_icon.png', './public/images/app-icon.png');
    },
    buildStart() {
      copyIfAvailable('../flutter_app/assets/images/app_logo.png', './public/images/app-logo.png');
      copyIfAvailable('../flutter_app/assets/images/app_icon.png', './public/images/app-icon.png');
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), syncAppBrandAssets()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
