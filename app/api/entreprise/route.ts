import { base } from '@/lib/base';
import { route } from '@/lib/route';
import { entreprise } from '@/validations';

export const PUT = route({ droit: 'admin', corps: entreprise }, ({ corps }) => base.entreprise.upsert({ where: { id: 1 }, create: { id: 1, ...corps }, update: corps }));
