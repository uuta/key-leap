import { defineConfig } from 'vite';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readdirSync } from 'fs';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        'content-script': resolve(__dirname, 'src/content-script.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        format: 'iife',
      },
    },
    outDir: 'dist',
    sourcemap: process.env.NODE_ENV === 'development',
    minify: process.env.NODE_ENV === 'production',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
  plugins: [
    {
      name: 'copy-assets',
      closeBundle() {
        // ビルド完了後にmanifest.jsonをコピー
        copyFileSync('manifest.json', 'dist/manifest.json');
        
        // アイコンをコピー
        const iconsDir = 'assets/icons';
        const distIconsDir = 'dist/icons';
        
        if (existsSync(iconsDir)) {
          if (!existsSync(distIconsDir)) {
            mkdirSync(distIconsDir, { recursive: true });
          }
          
          const iconFiles = readdirSync(iconsDir);
          iconFiles.forEach(file => {
            copyFileSync(`${iconsDir}/${file}`, `${distIconsDir}/${file}`);
          });
        }
      }
    }
  ],
});