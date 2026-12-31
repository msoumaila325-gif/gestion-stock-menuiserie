'use client';
export const Imprimer = ({ className = 'bouton-2', children = 'Imprimer' }: { className?: string; children?: React.ReactNode }) =>
  <button type="button" className={className} onClick={() => window.print()}>{children}</button>;
