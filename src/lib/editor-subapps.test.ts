import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function source(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), 'utf8');
}

describe('exact Craft editor applications inside Content Hub', () => {
  it('ships both complete public editor entry points and their WASM runtimes', () => {
    const videoRoot = join(ROOT, 'public/editors/rr-motion');
    const imageRoot = join(ROOT, 'public/editors/rr-imagen');

    expect(source('public/editors/rr-motion/index.html')).toContain('<title>RR Motion</title>');
    expect(existsSync(join(videoRoot, 'filmcraft_web.js'))).toBe(true);
    expect(existsSync(join(videoRoot, 'filmcraft_web_bg.wasm'))).toBe(true);
    expect(existsSync(join(videoRoot, 'audio-worklet.js'))).toBe(true);
    expect(existsSync(join(videoRoot, 'snippets/eframe-d31a8450ea12dfc1/inline0.js'))).toBe(true);
    expect(existsSync(join(videoRoot, 'licenses/RR-FORK-NOTICE.md'))).toBe(true);
    expect(existsSync(join(videoRoot, 'licenses/ATTRIBUTION.md'))).toBe(true);

    expect(source('public/editors/rr-imagen/index.html')).toContain('<title>RR Imagen</title>');
    const imageAssets = readdirSync(imageRoot);
    const imageGlue = imageAssets.find((file) => /^photocraft-web-[a-f0-9]+\.js$/.test(file));
    const imageWasm = imageAssets.find((file) => /^photocraft-web-[a-f0-9]+_bg\.wasm$/.test(file));
    expect(imageGlue).toBeDefined();
    expect(imageWasm).toBeDefined();
    expect(existsSync(join(imageRoot, 'snippets/eframe-d31a8450ea12dfc1/inline0.js'))).toBe(true);
    expect(existsSync(join(imageRoot, 'licenses/ATTRIBUTION.md'))).toBe(true);
    expect(existsSync(join(imageRoot, 'licenses/LICENSE-brand.txt'))).toBe(true);
    expect(existsSync(join(imageRoot, 'fonts/manifest.txt'))).toBe(true);
  });

  it('keeps packaged legal references resolvable', () => {
    for (const rootName of ['public/editors/rr-imagen', 'public/editors/rr-motion']) {
      const root = join(ROOT, rootName);
      const readme = source(`${rootName}/LICENSES-README.md`);
      const docs = source(`${rootName}/licenses/ATTRIBUTION.md`);

      expect(readme).not.toMatch(/\b(source|app)\//);

      const refs = [...docs.matchAll(/(?:\[[^\]]+\]\(([^)]+)\)|`([^`]+)`)/g)]
        .map((match) => match[1] ?? match[2]!)
        .filter((ref) => /LICENSE|NOTICE/i.test(ref))
        .map((ref) => ref.split('/').pop()!);

      const missing = [...new Set(refs)].filter(
        (file) => !existsSync(join(root, 'licenses', file)),
      );

      expect(missing, rootName).toEqual([]);
    }
  });

  it('routes every Hub editing entry to the exact packaged applications', () => {
    const videoPage = source('src/app/[projectSlug]/editar/video/page.tsx');
    const imagePage = source('src/app/[projectSlug]/editar/foto/page.tsx');
    const materialPanel = source('src/components/material-panel.tsx');

    expect(videoPage).toContain("redirect('/editors/rr-motion/index.html')");
    expect(videoPage).not.toContain('VideoStudio');
    expect(imagePage).toContain("redirect('/editors/rr-imagen/index.html')");
    expect(imagePage).not.toContain('PhotoStudio');

    expect(materialPanel).not.toContain("@/components/estudio/photo-studio");
    expect(materialPanel).toContain('window.open(`/${cliente}/editar/${tipo}`, nonce)');
    expect(materialPanel).toContain("type: 'rr-editor-open'");
    expect(materialPanel).toContain("type: 'rr-editor-save-result'");

    const shell = source('src/components/workspace-shell.tsx');
    expect(shell).toContain("target={item.path.startsWith('/editar/') ? '_blank' : undefined}");
    expect(shell).toContain("rel={item.path.startsWith('/editar/') ? 'noopener noreferrer' : undefined}");
  });
});
