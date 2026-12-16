// Waits until every dev service answers, then prints their addresses.
// Used by `yarn dev` (root package.json). Only ports and URLs are printed, never secrets.
import { readFileSync } from 'node:fs';

const TIMEOUT_MS = 180_000;
const POLL_MS = 1_000;

function readBackendEnv() {
  try {
    const text = readFileSync(new URL('../backend/.env', import.meta.url), 'utf8');
    const env = {};
    for (const line of text.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
    return env;
  } catch {
    return {};
  }
}

const env = readBackendEnv();
const qdrantUrl = (env.QDRANT_URL || 'http://localhost:6333').replace(/\/$/, '');

const services = [
  { name: 'Web', url: 'http://localhost:5173', check: '/', note: 'old app: students, admin' },
  { name: 'Web v2', url: 'http://localhost:5174', check: '/', note: 'new app: teachers' },
  { name: 'Backend', url: `http://localhost:${env.PORT || 3344}`, check: '/' },
  { name: 'Python', url: 'http://127.0.0.1:8000', check: '/', note: 'API docs: /docs' },
  { name: 'Qdrant', url: `${qdrantUrl}/dashboard`, checkUrl: `${qdrantUrl}/healthz` },
];

async function isUp(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2_000) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function waitFor(service) {
  const target = service.checkUrl ?? service.url + service.check;
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await isUp(target)) return true;
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  return false;
}

const results = await Promise.all(services.map(waitFor));

const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const line = '─'.repeat(56);

const rows = services.map((s, i) => {
  const status = results[i] ? green('UP  ') : red('DOWN');
  const note = s.note ? `  (${s.note})` : '';
  return `  ${status}  ${s.name.padEnd(9)} ${bold(s.url)}${note}`;
});
rows.push(`        ${'Postgres'.padEnd(9)} localhost:${env.DB_PORT || 5432}`);
rows.push(`        ${'MongoDB'.padEnd(9)} localhost:${env.MONGO_PORT || 27017}`);

const title = results.every(Boolean)
  ? green('course-generator is ready')
  : red('Some services did not start. Check the logs above.');

console.log(['', line, `  ${bold(title)}`, line, ...rows, line, ''].join('\n'));
