import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Home from '@/app/page';
import { getClientesDeLaPersona, getIdeas } from '@/lib/data';
import { quienEs } from '@/lib/quien-es';

vi.mock('next/link', () => ({
  default: (props: React.ComponentProps<'a'>) => React.createElement('a', props),
}));
vi.mock('@/lib/data', () => ({ getClientesDeLaPersona: vi.fn(), getIdeas: vi.fn() }));
vi.mock('@/lib/quien-es', () => ({ quienEs: vi.fn() }));

const proyecto = (id: string, name: string) => ({
  id, slug: id, name, client_name: name, brand_primary_color: null,
  description: 'NO_PUBLICAR_NOTA_INTERNA', rol: 'owner',
});
const datos = (abiertos: ReturnType<typeof proyecto>[], cerrados: ReturnType<typeof proyecto>[] = []) => {
  vi.mocked(getClientesDeLaPersona).mockResolvedValue({ abiertos, cerrados: cerrados.map((cliente) => ({ ...cliente, motivo: 'sin-codigo' as const })), actual: null });
};
const render = async () => renderToStaticMarkup(await Home());

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(quienEs).mockResolvedValue(null);
  vi.mocked(getIdeas).mockResolvedValue([]);
});

describe('Portada del Content Hub', () => {
  it('explica qué es y permite consultar como visitante, sin mostrar notas internas', async () => {
    datos([proyecto('alba', 'Alba Estudio')]);
    const html = await render();
    expect(html).toContain('De idea');
    expect(html).toContain('publicación');
    expect(html).toContain('Solo lectura');
    expect(html).toContain('href="/alba"');
    expect(html).toContain('Abrir tablero');
    expect(html).not.toContain('NO_PUBLICAR_NOTA_INTERNA');
  });

  it('pone primero el proyecto activo sin quitar el resto de opciones', async () => {
    datos([proyecto('alba', 'Alba Estudio'), proyecto('bruma', 'Bruma Café')]);
    vi.mocked(quienEs).mockResolvedValue({ proyecto: 'bruma' } as Awaited<ReturnType<typeof quienEs>>);
    const html = await render();
    expect(html.indexOf('href="/bruma"')).toBeLessThan(html.indexOf('href="/alba"'));
    expect(html).toContain('Volver al tablero');
    expect(html).toContain('Alba Estudio');
  });

  it('indica un estado vacío sin consultar ideas si no hay proyectos', async () => {
    datos([]);
    expect(await render()).toContain('Todavía no hay proyectos en el Hub.');
    expect(getIdeas).not.toHaveBeenCalled();
  });

  it('muestra qué hacer cuando hay proyectos que todavía no están disponibles', async () => {
    datos([], [proyecto('cerrado', 'Cerrado')]);
    const html = await render();
    expect(html).toContain('No tienes un proyecto abierto.');
    expect(html).toContain('Solicita acceso');
    expect(html).not.toContain('href="/cerrado"');
  });
});
