import { test, expect, type Page } from '@playwright/test';
import { spawn, execFileSync, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, symlinkSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * A theme written for 0.2.0 looks exactly as it did under 0.2.0.
 *
 * Every preview state, light and dark, is drawn twice: by beam 0.2.0's own
 * preview page, built from the v0.2.0 tag, and by this tree's preview page
 * under e2e/theme-0.2.0.css, 0.2.0's default theme, which sets none of the
 * tokens added since. The two screenshots must be the same bytes. A preview
 * 0.2.0 did not have is held to this tree's own default theme instead.
 */

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_PORT = 9192;
const CURRENT = 'http://localhost:9193';
const BASELINE = `http://localhost:${BASELINE_PORT}`;

interface Manifest {
  previews: { id: string; states: string[] }[];
}

let baselineDir = '';
let baselineServer: ChildProcess | undefined;

async function waitFor(url: string, timeoutMs: number): Promise<void> {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`${url} did not come up`);
}

/** v0.2.0's tree in a temp folder, sharing this tree's packages but not its Vite cache. */
function checkOutBaseline(): string {
  const dir = mkdtempSync(join(tmpdir(), 'beam-0.2.0-'));
  execFileSync('sh', ['-c', `git -C "${root}" archive v0.2.0 | tar -x -C "${dir}"`]);
  const modules = join(dir, 'node_modules');
  mkdirSync(modules);
  for (const entry of readdirSync(join(root, 'node_modules'))) {
    if (entry !== '.vite') symlinkSync(join(root, 'node_modules', entry), join(modules, entry));
  }
  execFileSync('npx', ['tsc', '-p', 'tsconfig.build.json'], { cwd: dir });
  execFileSync('node', ['scripts/build-css.js'], { cwd: dir });
  return dir;
}

async function shoot(page: Page, url: string): Promise<Buffer> {
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
}

const stateUrl = (base: string, page: string, id: string, state: string) =>
  `${base}/${page}?preview=${encodeURIComponent(id)}&state=${encodeURIComponent(state)}&mode=preview`;

test.beforeAll(async () => {
  test.setTimeout(120_000);
  baselineDir = checkOutBaseline();
  baselineServer = spawn('npx', ['vite', '--config', 'preview/vite.config.ts', '--port', String(BASELINE_PORT), '--strictPort'], {
    cwd: baselineDir,
    stdio: 'ignore',
  });
  await waitFor(`${BASELINE}/previews.json`, 60_000);
});

test.afterAll(() => {
  baselineServer?.kill();
  if (baselineDir) rmSync(baselineDir, { recursive: true, force: true });
});

test('every preview under a 0.2.0 theme is the same, pixel for pixel, as under 0.2.0', async ({ browser }) => {
  test.setTimeout(20 * 60_000);
  const current = (await (await fetch(`${CURRENT}/previews.json`)).json()) as Manifest;
  const baseline = (await (await fetch(`${BASELINE}/previews.json`)).json()) as Manifest;
  const inBaseline = new Set(baseline.previews.flatMap((p) => p.states.map((s) => `${p.id}/${s}`)));

  const differ: string[] = [];
  let compared = 0;
  let against020 = 0;
  for (const scheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      colorScheme: scheme,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    for (const preview of current.previews) {
      for (const state of preview.states) {
        const old = inBaseline.has(`${preview.id}/${state}`);
        const expected = old
          ? await shoot(page, stateUrl(BASELINE, '', preview.id, state))
          : await shoot(page, stateUrl(CURRENT, '', preview.id, state));
        const actual = await shoot(page, stateUrl(CURRENT, 'theme-0.2.html', preview.id, state));
        compared += 1;
        if (old) against020 += 1;
        if (!expected.equals(actual)) differ.push(`${scheme} ${preview.id} "${state}"${old ? '' : ' (new since 0.2.0)'}`);
      }
    }
    await context.close();
  }

  console.log(`compared ${compared} states, ${against020} of them against 0.2.0 itself`);
  expect(against020).toBeGreaterThan(0);
  expect(differ).toEqual([]);
});
