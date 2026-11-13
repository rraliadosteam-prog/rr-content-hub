import { describe, expect, it } from 'vitest';
import { MAS_MARCAS_PDF_IDEAS } from './mas-marcas-payload';
import { normalizeMasMarcasImport } from './mas-marcas-import';

describe('PDF manifest embedded for admin import', () => {
  it('contains the 15 source ideas and 15 distinct URLs', () => {
    const result = normalizeMasMarcasImport({ ideas: MAS_MARCAS_PDF_IDEAS });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.ideas).toHaveLength(15);
    expect(new Set(result.ideas.flatMap((idea) => idea.reference_urls)).size).toBe(15);
    expect(result.ideas[0].title).toBe('El Origen del Producto (El muelle antes del amanecer)');
    expect(result.ideas.at(-1)?.title).toBe('El Sello de Garantía (Inviolabilidad y Frescura)');
  });
});
