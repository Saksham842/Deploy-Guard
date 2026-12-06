require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { middleware: webhookMiddleware } = require('./src/webhook');
const apiRouter = require('./src/routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1);

let frontendUrl = process.env.FRONTEND_URL || '*';
if (typeof frontendUrl === 'string') {
  frontendUrl = frontendUrl.trim().replace(/^['"]|['"]$/g, '');
}
app.use(cors({ origin: frontendUrl, credentials: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'deployguard-server', ts: new Date().toISOString() });
});

// Must come BEFORE express.json() — Octokit needs the raw body for HMAC verification
app.use(webhookMiddleware);

app.use(express.json());
app.use('/api', apiRouter);
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 DeployGuard server listening on port ${PORT}`);
  console.log(`   Webhook endpoint: POST /api/github/webhooks`);
  console.log(`   Health check:     GET  /health`);
});

module.exports = app;
