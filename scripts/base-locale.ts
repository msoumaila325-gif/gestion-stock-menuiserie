// Démarre une vraie base PostgreSQL dans le dossier donnees/, sans rien installer d'autre.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

function portLibre(): Promise<number> {
  return new Promise((ok, echec) => {
    const s = createServer();
    s.once('error', echec);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => ok(port));
    });
  });
}

export async function demarrerBase(dossier = process.env.DOSSIER_DONNEES || 'donnees') {
  const racine = resolve(dossier);
  mkdirSync(racine, { recursive: true });
  const fichierSecret = resolve(racine, 'secret');
  if (!existsSync(fichierSecret)) writeFileSync(fichierSecret, randomBytes(32).toString('hex'), { mode: 0o600 });
  const secret = readFileSync(fichierSecret, 'utf8').trim();

  const port = await portLibre();
  const pg = new EmbeddedPostgres({
    databaseDir: resolve(racine, 'postgres'),
    user: 'stock', password: secret, port, persistent: true,
    createPostgresUser: process.getuid?.() === 0,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
    onLog: () => {}, onError: () => {}
  });
  const nouvelle = !existsSync(resolve(racine, 'postgres', 'PG_VERSION'));
  if (nouvelle) await pg.initialise();
  await pg.start();
  if (nouvelle) await pg.createDatabase('stock');
  return {
    pg, nouvelle,
    env: {
      DATABASE_URL: `postgresql://stock:${secret}@127.0.0.1:${port}/stock`,
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || secret
    }
  };
}
