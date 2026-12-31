import { rmSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Les essais ouvrent l'application dans un vrai navigateur, avec une base à part, neuve à chaque fois.
if (!process.env.TEST_WORKER_INDEX) rmSync('donnees-essais', { recursive: true, force: true });

export default defineConfig({
  testDir: 'tests', testMatch: '*.essai.ts', workers: 1, retries: 0, timeout: 45_000,
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3200', locale: 'fr-FR', actionTimeout: 6000, trace: 'retain-on-failure', launchOptions: { executablePath: process.env.CHROMIUM || undefined } },
  webServer: { command: 'npm run demo -- -p 3200', url: 'http://localhost:3200/connexion', env: { DOSSIER_DONNEES: 'donnees-essais', DATABASE_URL: '' }, gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 } }
});
