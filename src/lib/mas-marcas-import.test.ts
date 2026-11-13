import { describe, expect, it } from 'vitest';
import {
  DESTINATION_CLIENT,
  IMPORT_PROJECT,
  IMPORT_STATUS,
  normalizeMasMarcasImport,
  type MasMarcasIdeaInput,
} from './mas-marcas-import';

const ideas: MasMarcasIdeaInput[] = Array.from({ length: 15 }, (_, index) => ({
  title: `Idea ${index + 1} de Oro del Mar`,
  description: 'Descripción factual de la pieza tomada del PDF.',
  objective: 'Mostrar el producto y su propuesta de valor.',
  category: 'Contenido audiovisual',
  reference_urls: [`https://example.com/referencia-${index + 1}`],
}));

describe('MÁS MARCAS import contract', () => {
  it('keeps the fixed project, destination and pending-review status', () => {
    expect(IMPORT_PROJECT).toEqual({ name: 'MÁS MARCAS', slug: 'mas-marcas' });
    expect(DESTINATION_CLIENT).toBe('Pesquera Oro del Mar');
    expect(IMPORT_STATUS).toBe('internal_review');
  });

  it('accepts exactly the 15 PDF ideas and normalizes their fields', () => {
    const result = normalizeMasMarcasImport({ ideas });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.ideas).toHaveLength(15);
    expect(result.ideas[0]).toEqual({
      title: 'Idea 1 de Oro del Mar',
      description: 'Descripción factual de la pieza tomada del PDF.',
      objective: 'Mostrar el producto y su propuesta de valor.',
      category: 'Contenido audiovisual',
      reference_urls: ['https://example.com/referencia-1'],
    });
  });

  it('rejects a count different from the PDF source', () => {
    const result = normalizeMasMarcasImport({ ideas: ideas.slice(0, 14) });

    expect(result).toEqual({ ok: false, error: 'La importación de MÁS MARCAS necesita exactamente 15 ideas.' });
  });

  it('rejects non-http references before any database write', () => {
    const result = normalizeMasMarcasImport({
      ideas: ideas.map((idea, index) => index === 3
        ? { ...idea, reference_urls: ['javascript:alert(1)'] }
        : idea),
    });

    expect(result).toEqual({ ok: false, error: 'Cada reference_urls debe ser una URL http(s) válida.' });
  });

  it('rejects malformed bodies and overlong fields', () => {
    expect(normalizeMasMarcasImport(null)).toEqual({ ok: false, error: 'El cuerpo debe incluir un arreglo de ideas.' });
    expect(normalizeMasMarcasImport({ ideas: ideas.map((idea, index) => index === 0 ? { ...idea, title: 'x' } : idea) }))
      .toEqual({ ok: false, error: 'Cada título debe tener entre 3 y 160 caracteres.' });
    expect(normalizeMasMarcasImport({ ideas: ideas.map((idea, index) => index === 0 ? { ...idea, reference_urls: [] } : idea) }))
      .toEqual({ ok: false, error: 'Cada idea necesita al menos una URL de referencia.' });
  });
});
