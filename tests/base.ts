// Une base neuve pour les tests, effacée à la fin.
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { demarrerBase } from '../scripts/base-locale';

export default async function preparer() {
  const dossier = mkdtempSync(join(tmpdir(), 'stock-test-'));
  chmodSync(dossier, 0o755);
  const { pg, env } = await demarrerBase(dossier);
  Object.assign(process.env, env);
  execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { env: process.env, stdio: 'pipe' });
  return async () => { await pg.stop(); rmSync(dossier, { recursive: true, force: true }); };
}
