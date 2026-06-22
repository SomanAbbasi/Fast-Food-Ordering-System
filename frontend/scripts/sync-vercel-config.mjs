import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const backend = (
  process.env.API_PROXY_TARGET ||
  process.env.VITE_API_PROXY_TARGET ||
  'https://quick-bites-pink.vercel.app'
).replace(/\/$/, '');

const config = {
  outputDirectory: 'dist',
  framework: 'vite',
  rewrites: [
    {
      source: '/api/:path*',
      destination: `${backend}/api/:path*`,
    },
    {
      source: '/uploads/:path*',
      destination: `${backend}/uploads/:path*`,
    },
    {
      source: '/((?!api|uploads|assets|_vercel|.*\\..*).*)',
      destination: '/index.html',
    },
  ],
};

fs.writeFileSync(path.join(root, 'vercel.json'), `${JSON.stringify(config, null, 2)}\n`);
console.log(`vercel.json → proxy /api to ${backend}`);
