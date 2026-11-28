import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOKENS, TOKEN_NAMES } from '../theme/tokens.js';
import { defaultTheme } from '../theme/default-theme.js';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, '..');
const readme = readFileSync(resolve(srcDir, '../README.md'), 'utf8');

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return ['__tests__', '__mocks__'].includes(entry.name) ? [] : walk(full);
    return entry.name.endsWith('.ts') && !/\.(test|preview)\.ts$/.test(entry.name) ? [full] : [];
  });
}

const componentFiles = [...walk(join(srcDir, 'components')), ...walk(join(srcDir, 'icons')), join(srcDir, 'theme/base.ts')];
const sources = componentFiles.map((file) => ({ file: relative(srcDir, file), text: readFileSync(file, 'utf8') }));
const read = new Set(sources.flatMap(({ text }) => [...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1])));

/** The declarations in the first `:root { … }` block of the default theme. */
const lightBlock = /:root\s*{([^}]*)}/.exec(defaultTheme.cssText)?.[1] ?? '';
const filled = new Set([...lightBlock.matchAll(/(--beam-[\w-]+)\s*:/g)].map((m) => m[1]));

describe('the token contract', () => {
  it('names every custom property a component reads', () => {
    expect([...read].filter((name) => !TOKEN_NAMES.has(name))).toEqual([]);
  });

  it('lists nothing no component reads', () => {
    expect(TOKENS.map((t) => t.name).filter((name) => !read.has(name))).toEqual([]);
  });

  it('has one prefix', () => {
    const others = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/--(?!beam-)[a-z][\w-]*\s*[:)]/g)].map((m) => `${file}: ${m[0]}`),
    );
    expect(others).toEqual([]);
  });

  it('leaves every theme token to the theme: no var() fallback', () => {
    const hits = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/var\(\s*(--[\w-]+)\s*,/g)]
        .filter((m) => {
          const token = TOKENS.find((t) => t.name === m[1]);
          return !token?.local && token?.fallback === undefined;
        })
        .map((m) => `${file}: ${m[0]}`),
    );
    expect(hits).toEqual([]);
  });

  it('falls back on every read of an optional token, to the value a theme without it had', () => {
    const optional = TOKENS.filter((t) => t.fallback !== undefined);
    expect(optional.map((t) => t.name).sort()).toEqual([
      '--beam-backdrop-image',
      '--beam-color-on-status',
      '--beam-font-family-display',
      '--beam-icon-stroke',
    ]);
    const bare = sources.flatMap(({ file, text }) =>
      optional.flatMap((t) => {
        const reads = text.split(`var(${t.name}`).length - 1;
        const withFallback = text.split(`var(${t.name}, ${t.fallback})`).length - 1;
        return reads === withFallback ? [] : [`${file}: ${t.name} read ${reads}×, ${withFallback}× with its fallback`];
      }),
    );
    expect(bare).toEqual([]);
  });

  it('is filled by the default theme, all but the components’ own knobs', () => {
    const missing = TOKENS.filter((t) => !t.local && !filled.has(t.name)).map((t) => t.name);
    expect(missing).toEqual([]);
    expect([...filled].filter((name) => !TOKEN_NAMES.has(name))).toEqual([]);
  });

  it('sets each colour once: one that changes in the dark is one light-dark() value', () => {
    const names = [...defaultTheme.cssText.matchAll(/(--beam-[\w-]+)\s*:/g)].map((m) => m[1]);
    const colours = new Set<string>(TOKENS.filter((t) => t.type === 'color' || t.type === 'image').map((t) => t.name));
    expect(names.filter((name, i) => colours.has(name) && names.indexOf(name) !== i)).toEqual([]);
    expect(lightBlock).toMatch(/--beam-color-bg:\s*light-dark\(/);
  });

  it('is the README’s token table, row for row', () => {
    const rows = [...readme.matchAll(/^\| `(--beam-[\w-]+)` \| (\w[\w-]*) \| (.*) \|$/gm)].map((m) => `${m[1]} ${m[2]} ${m[3]}`);
    expect(rows).toEqual(TOKENS.map((t) => `${t.name} ${t.type} ${t.purpose}`));
  });
});
