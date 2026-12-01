import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const rootAssets = path.join(root, 'assets');

// Replace root ./assets with fresh build assets
fs.rmSync(rootAssets, { recursive: true, force: true });
fs.cpSync(path.join(distDir, 'assets'), rootAssets, { recursive: true });

// Write compiled HTML to root index.html for GitHub Pages main/(root)
fs.copyFileSync(path.join(distDir, 'dev.html'), path.join(root, 'index.html'));
console.log('Synced dist/ -> root index.html + assets/ for GitHub Pages.');
