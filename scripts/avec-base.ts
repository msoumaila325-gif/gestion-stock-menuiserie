// Lance une commande avec la base locale : tsx scripts/avec-base.ts <commande>
// Si DATABASE_URL existe déjà (dans .env par exemple), c'est cette base qui est utilisée.
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { demarrerBase } from './base-locale';

function lancer(commande: string[], env: NodeJS.ProcessEnv) {
  // Tout passe par « node » : les commandes marchent aussi sous Windows.
  const enfant = spawn(process.execPath, commande, { stdio: 'inherit', env });
  const fin = new Promise<number>((ok) => enfant.on('exit', (code) => ok(code ?? 0)));
  return { enfant, fin };
}

async function principal() {
  for (const f of ['.env.local', '.env']) if (existsSync(f)) process.loadEnvFile(f);
  const base = process.env.DATABASE_URL ? null : await demarrerBase();
  const env = { ...process.env, ...base?.env };
  const prisma = 'node_modules/prisma/build/index.js', tsx = 'node_modules/tsx/dist/cli.mjs', next = 'node_modules/next/dist/bin/next';
  const [action, ...reste] = process.argv.slice(2);

  // L'application n'est visible que sur cet ordinateur. Pour l'ouvrir au réseau : npm run dev -- -H 0.0.0.0
  const adresse = reste.some((r) => r === '-H' || r === '--hostname') ? [] : ['-H', '127.0.0.1'];

  const etapes: string[][] = {
    dev: [[prisma, 'generate'], [prisma, 'migrate', 'deploy'], ...(base ? [[tsx, 'scripts/donnees-exemple.ts']] : []), [next, 'dev', ...adresse, ...reste]],
    demo: [[prisma, 'migrate', 'deploy'], ...(base ? [[tsx, 'scripts/donnees-exemple.ts']] : []), [next, 'start', ...adresse, ...reste]],
    migration: [[prisma, 'migrate', 'dev', '--name', reste[0] ?? 'changement']],
    donnees: [[prisma, 'studio', ...reste]]
  }[action ?? ''] ?? [];
  if (!etapes.length) throw new Error(`Commande inconnue : ${action}`);

  let code = 0, courant: ReturnType<typeof lancer> | null = null;
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => courant?.enfant.kill('SIGTERM'));
  for (const etape of etapes) {
    courant = lancer(etape, env);
    code = await courant.fin;
    if (code) break;
  }
  await base?.pg.stop();
  process.exit(code);
}

principal().catch((e) => { console.error(e); process.exit(1); });
