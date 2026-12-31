import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { username } from 'better-auth/plugins';
import { base } from './base';

/** Better Auth gère les mots de passe et les connexions. Les comptes se créent dans l'écran Utilisateurs. */
export const connexion = betterAuth({
  appName: 'Gestion de stock',
  logger: { level: 'error' },
  database: prismaAdapter(base, { provider: 'postgresql' }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  user: { modelName: 'utilisateur', fields: { name: 'nom' } },
  account: { modelName: 'compte' },
  rateLimit: { storage: 'database' },
  // L'aperçu de GitHub Codespaces, seulement pendant le développement
  trustedOrigins: process.env.NODE_ENV === 'production' ? [] : ['https://*.app.github.dev'],
  disabledPaths: ['/update-user', '/is-username-available', '/sign-in/email', '/change-email', '/delete-user'],
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const personne = await base.utilisateur.findUnique({ where: { id: session.userId }, select: { actif: true } });
          return personne?.actif ? undefined : false;
        }
      }
    }
  },
  plugins: [
    username({
      displayUsername: false,
      minUsernameLength: 2,
      usernameValidator: (nom) => /^[a-z0-9._-]+$/i.test(nom),
      schema: { user: { fields: { username: 'identifiant' } } }
    }),
    nextCookies()
  ]
});
