#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cwd = resolve(__dirname, '..');

const isPnpm = (process.env.npm_execpath || '').includes('pnpm');
const bin = isPnpm ? 'pnpm' : 'npx';
const args = isPnpm
  ? ['dlx', 'shadcn@latest', ...process.argv.slice(2)]
  : ['shadcn@latest', ...process.argv.slice(2)];

const result = spawnSync(bin, args, {
  cwd,
  stdio: 'inherit',
  env: {
    ...process.env,
    FORCE_COLOR: '1',
  },
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
