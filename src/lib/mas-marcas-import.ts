export const IMPORT_PROJECT = {
  name: 'MÁS MARCAS',
  slug: 'mas-marcas',
} as const;

export const DESTINATION_CLIENT = 'Pesquera Oro del Mar';
export const IMPORT_STATUS = 'internal_review' as const;
export const IMPORT_ORIGIN = 'asistente' as const;
export const IMPORT_ACTOR_LABEL = 'Hermes · BOT DE IMPORTACIÓN';
export const IMPORT_IDEA_COUNT = 15;

export type MasMarcasIdeaInput = {
  title?: unknown;
  description?: unknown;
  objective?: unknown;
  category?: unknown;
  reference_urls?: unknown;
};

export type MasMarcasIdea = {
  title: string;
  description: string;
  objective: string;
  category: string;
  reference_urls: string[];
};

type ImportResult =
  | { ok: true; ideas: MasMarcasIdea[] }
  | { ok: false; error: string };

function texto(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function urlValida(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Contract for the fixed PDF import. It validates the whole manifest before the
 * route creates a project or inserts a single idea, so malformed input cannot
 * leave a half-imported batch behind.
 */
export function normalizeMasMarcasImport(body: unknown): ImportResult {
  if (!body || typeof body !== 'object' || !Array.isArray((body as { ideas?: unknown }).ideas)) {
    return { ok: false, error: 'El cuerpo debe incluir un arreglo de ideas.' };
  }

  const rawIdeas = (body as { ideas: unknown[] }).ideas;
  if (rawIdeas.length !== IMPORT_IDEA_COUNT) {
    return { ok: false, error: `La importación de MÁS MARCAS necesita exactamente ${IMPORT_IDEA_COUNT} ideas.` };
  }

  const ideas: MasMarcasIdea[] = [];
  const seenReferences = new Set<string>();

  for (const raw of rawIdeas) {
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: 'Cada idea debe ser un objeto válido.' };
    }
    const idea = raw as MasMarcasIdeaInput;
    const title = texto(idea.title);
    if (title.length < 3 || title.length > 160) return { ok: false, error: 'Cada título debe tener entre 3 y 160 caracteres.' };
    const description = texto(idea.description);
    if (description.length < 1 || description.length > 6000) return { ok: false, error: 'Cada descripción debe tener entre 1 y 6000 caracteres.' };
    const objective = texto(idea.objective);
    if (objective.length < 1 || objective.length > 1000) return { ok: false, error: 'Cada objetivo debe tener entre 1 y 1000 caracteres.' };
    const category = texto(idea.category);
    if (category.length < 1 || category.length > 80) return { ok: false, error: 'Cada categoría debe tener entre 1 y 80 caracteres.' };

    const rawReferences = Array.isArray(idea.reference_urls) ? idea.reference_urls : [];
    const references = rawReferences.map(texto).filter(Boolean);
    if (references.length === 0) return { ok: false, error: 'Cada idea necesita al menos una URL de referencia.' };
    if (references.length > 10) return { ok: false, error: 'Cada idea admite máximo 10 URLs de referencia.' };
    if (references.some((reference) => !urlValida(reference))) {
      return { ok: false, error: 'Cada reference_urls debe ser una URL http(s) válida.' };
    }
    for (const reference of references) {
      if (seenReferences.has(reference)) return { ok: false, error: 'Una URL de referencia no puede repetirse en la importación.' };
      seenReferences.add(reference);
    }

    ideas.push({
      title: title as string,
      description: description as string,
      objective: objective as string,
      category: category as string,
      reference_urls: references,
    });
  }

  return { ok: true, ideas };
}

export function normalizedName(value: string): string {
  return value.trim().toLocaleLowerCase('es-CO');
}

export function referencesOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
}
