import express from 'express';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const proxyTarget = process.env.API_PROXY_TARGET || 'http://localhost:5000';
const port = process.env.PORT || 5173;

app.set('trust proxy', 1);
app.use(compression());

app.use('/api', createProxyMiddleware({
  target: proxyTarget,
  changeOrigin: true,
  xfwd: true,
}));

app.use('/uploads', createProxyMiddleware({
  target: proxyTarget,
  changeOrigin: true,
  xfwd: true,
}));

const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath, {
  maxAge: '1y',
  index: false,
}));

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(port, () => {
  console.log(`Frontend server running on port ${port}`);
});
