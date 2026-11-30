// Packages the Shopify theme (theme folders only) into a zip. Usage: node tools/pack-theme.mjs out.zip
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
const out = process.argv[2] || 'reborn-glam-theme.zip';
if (existsSync(out)) rmSync(out);
execFileSync('zip', ['-qr', out, 'layout', 'sections', 'snippets', 'templates', 'assets', 'config', 'locales', 'LICENSE-dawn.md', '-x', '*.DS_Store'], { stdio: 'inherit' });
console.log('wrote', out);
