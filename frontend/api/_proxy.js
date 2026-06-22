/**
 * Proxy helper for Vercel serverless routes (same-origin /api and /uploads).
 */
export async function proxyToBackend(req, res, { basePath = '/api' }) {
  const backend = process.env.API_PROXY_TARGET;

  if (!backend) {
    return res.status(503).json({
      success: false,
      message: 'API_PROXY_TARGET is not configured on the frontend Vercel project.',
    });
  }

  const { path = [] } = req.query;
  const segments = Array.isArray(path) ? path.join('/') : String(path || '');
  const url = new URL(req.url, `http://${req.headers.host}`);
  url.searchParams.delete('path');
  const query = url.searchParams.toString();
  const target = `${backend.replace(/\/$/, '')}${basePath}/${segments}${query ? `?${query}` : ''}`;

  const headers = {};
  for (const [key, value] of Object.entries(req.headers)) {
    const lower = key.toLowerCase();
    if (lower === 'host' || lower === 'connection') continue;
    if (value !== undefined) headers[key] = value;
  }

  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    if (typeof req.body === 'string') {
      body = req.body;
    } else if (req.body && Object.keys(req.body).length > 0) {
      body = JSON.stringify(req.body);
      if (!headers['content-type']) headers['content-type'] = 'application/json';
    }
  }

  const upstream = await fetch(target, {
    method: req.method,
    headers,
    body,
  });

  res.status(upstream.status);
  upstream.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'transfer-encoding') return;
    res.setHeader(key, value);
  });

  const buffer = Buffer.from(await upstream.arrayBuffer());
  return res.send(buffer);
}
