import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');

async function waitForUrl(url: string, timeoutMs: number, logs: string[]): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url} after ${timeoutMs}ms.\nLogs:\n${logs.slice(-20).join('')}`);
}

function stopChild(proc: ChildProcess | undefined): void {
  if (!proc) return;
  try {
    proc.stdout?.destroy();
    proc.stderr?.destroy();
    if (!proc.killed) {
      proc.kill('SIGKILL');
    }
  } catch {
    // Ignore cleanup errors
  }
}

export default async function globalSetup() {
  const backendPort = process.env.E2E_BACKEND_PORT || '8081';
  const frontendPort = process.env.E2E_FRONTEND_PORT || '5174';
  const backendUrl = `http://127.0.0.1:${backendPort}/health`;
  const frontendUrl = `http://127.0.0.1:${frontendPort}/`;

  const backendLogs: string[] = [];
  const frontendLogs: string[] = [];

  const pythonBin = process.env.E2E_PYTHON_BIN || 'python';
  const backendProc = spawn(pythonBin, ['e2e/run_e2e_backend.py'], {
    cwd: frontendDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      E2E_BACKEND_PORT: backendPort,
    },
  });
  backendProc.stdout?.on('data', (chunk) => backendLogs.push(String(chunk)));
  backendProc.stderr?.on('data', (chunk) => backendLogs.push(String(chunk)));

  let frontendProc: ChildProcess | undefined;

  try {
    await waitForUrl(backendUrl, 30_000, backendLogs);

    frontendProc = spawn(
      process.execPath,
      ['./node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', frontendPort, '--strictPort'],
      {
        cwd: frontendDir,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: {
          ...process.env,
          VITE_PROXY_TARGET: `http://127.0.0.1:${backendPort}`,
        },
      }
    );
    frontendProc.stdout?.on('data', (chunk) => frontendLogs.push(String(chunk)));
    frontendProc.stderr?.on('data', (chunk) => frontendLogs.push(String(chunk)));

    await waitForUrl(frontendUrl, 30_000, frontendLogs);
  } catch (err) {
    stopChild(frontendProc);
    stopChild(backendProc);
    throw err;
  }

  return async () => {
    stopChild(frontendProc);
    stopChild(backendProc);
  };
}
