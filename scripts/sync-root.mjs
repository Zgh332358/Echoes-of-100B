import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const rootAssets = path.join(root, 'assets');

// Ensure dist/index.html exists for GitHub Actions Pages deployment
fs.copyFileSync(path.join(distDir, 'dev.html'), path.join(distDir, 'index.html'));

// Also sync dist/ -> root index.html + assets/ for Deploy-from-branch main/(root)
fs.rmSync(rootAssets, { recursive: true, force: true });
fs.cpSync(path.join(distDir, 'assets'), rootAssets, { recursive: true });
fs.copyFileSync(path.join(distDir, 'dev.html'), path.join(root, 'index.html'));

console.log('Synced dist/index.html AND root index.html + assets/ for dual-mode GitHub Pages.');
