import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

const app = express();

app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'observatorio-fce-unmsm',
  });
});

app.use(express.static(distDir));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  if (req.method === 'GET' || req.method === 'HEAD') {
    res.sendFile(path.join(distDir, 'index.html'));
    return;
  }
  res.status(405).json({ error: 'Method not allowed' });
});

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`Observatorio Económico FCE-UNMSM listening on http://localhost:${PORT}`);
});
