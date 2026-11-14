import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const approvals = readFileSync(new URL('../app/[projectSlug]/aprobaciones/page.tsx', import.meta.url), 'utf8');
const queue = readFileSync(new URL('../components/queue-section.tsx', import.meta.url), 'utf8');
const dashboard = readFileSync(new URL('../components/project-dashboard.tsx', import.meta.url), 'utf8');

describe('Pesquería client confirmation flow', () => {
  it('explains the count and the exact decision path in the approval queue', () => {
    expect(approvals).toContain('ideas esperan');
    expect(approvals).toContain('referencia exacta');
    expect(approvals).toContain('actionLabel="ABRIR Y CONFIRMAR"');
  });

  it('puts an explicit open-and-confirm action on each queue card', () => {
    expect(queue).toContain('actionLabel?: string');
    expect(queue).toContain('{actionLabel &&');
    expect(queue).toContain('→</span>');
  });

  it('links the dashboard waiting count directly to confirmation', () => {
    expect(dashboard).toContain('CONFIRMAR {esperandoCliente.length}');
    expect(dashboard).not.toContain('VER DECISIONES');
  });
});
