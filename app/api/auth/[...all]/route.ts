import { toNextJsHandler } from 'better-auth/next-js';
import { connexion } from '@/lib/connexion';

export const { GET, POST } = toNextJsHandler(connexion);
