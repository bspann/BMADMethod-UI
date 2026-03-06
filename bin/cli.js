#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const net = require('net');
const fs = require('fs');

const DEFAULT_PORT = 3000;
const MAX_PORT = 3010;
const HOSTNAME = 'localhost';

async function findAvailablePort(start) {
  for (let port = start; port <= MAX_PORT; port++) {
    const available = await new Promise((resolve) => {
      const server = net.createServer();
      server.once('error', () => resolve(false));
      server.once('listening', () => {
        server.close();
        resolve(true);
      });
      server.listen(port, HOSTNAME);
    });
    if (available) return port;
  }
  throw new Error(`No available port found between ${start} and ${MAX_PORT}`);
}

function ensureStaticAssets(standaloneDir) {
  const pkgRoot = path.join(__dirname, '..');

  // Next.js standalone requires .next/static alongside server.js
  const staticSrc = path.join(pkgRoot, '.next', 'static');
  const staticDest = path.join(standaloneDir, '.next', 'static');
  if (fs.existsSync(staticSrc) && !fs.existsSync(staticDest)) {
    fs.cpSync(staticSrc, staticDest, { recursive: true });
  }

  // Copy public/ for favicon, images, etc.
  const publicSrc = path.join(pkgRoot, 'public');
  const publicDest = path.join(standaloneDir, 'public');
  if (fs.existsSync(publicSrc) && !fs.existsSync(publicDest)) {
    fs.cpSync(publicSrc, publicDest, { recursive: true });
  }
}

async function main() {
  const port = await findAvailablePort(DEFAULT_PORT);
  const standaloneDir = path.join(__dirname, '..', '.next', 'standalone');
  const serverPath = path.join(standaloneDir, 'server.js');

  if (!fs.existsSync(serverPath)) {
    console.error('Error: Next.js standalone build not found.');
    console.error('If developing locally, run:  npm run build');
    process.exit(1);
  }

  ensureStaticAssets(standaloneDir);

  console.log(`Starting BMAD Method UI on http://${HOSTNAME}:${port}`);

  const child = spawn('node', [serverPath], {
    env: {
      ...process.env,
      PORT: String(port),
      HOSTNAME,
      // Pass the user's working directory so the API route can find _bmad/
      BMAD_CWD: process.cwd(),
    },
    stdio: 'inherit',
    cwd: standaloneDir,
  });

  // Wait briefly for server startup, then open browser
  setTimeout(async () => {
    try {
      const open = (await import('open')).default;
      await open(`http://${HOSTNAME}:${port}`);
    } catch (e) {
      // Browser open is best-effort
      console.log(`Open your browser to http://${HOSTNAME}:${port}`);
    }
  }, 1500);

  // Clean shutdown
  process.on('SIGINT', () => { child.kill('SIGINT'); process.exit(0); });
  process.on('SIGTERM', () => { child.kill('SIGTERM'); process.exit(0); });
  child.on('exit', (code) => process.exit(code ?? 0));
}

main().catch((err) => {
  console.error('Failed to start BMAD Method UI:', err.message);
  process.exit(1);
});
