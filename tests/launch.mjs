import { chromium } from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
// Pictures and texts of the screens go to tests/out.
fs.mkdirSync(new URL('out/', import.meta.url), { recursive: true });
process.chdir(path.join(import.meta.dirname, 'out'));
export const EXT = path.resolve(import.meta.dirname, '../extension');
export async function launch(ext, { size = '1400,900', extra = [], dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pinar-')) } = {}) {
  const ctx = await chromium.launchPersistentContext(dir, { headless: false, viewport: null,
    executablePath: process.env.CH || undefined, ignoreDefaultArgs: ['--disable-extensions'],
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, `--window-size=${size}`, '--window-position=0,0', ...extra] });
  let sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 20000 });
  return { ctx, sw, dir, id: sw.url().split('/')[2] };
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
