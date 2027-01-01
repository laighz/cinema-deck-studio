// Starts the browser for every tool, in one place. Playwright wants exactly the build it was made for; where another one is installed
// (a container, a second Playwright in a folder above) it stops with "Executable doesn't exist". Then the build that is there does it.
// PLAYWRIGHT_MODULE: folder of the Playwright to use. CHROMIUM_PATH: the browser to use. CHROMIUM_SANDBOX: 0 or 1, off by itself for root.
import { createRequire } from 'node:module';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const INSIDE = ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-win64/chrome.exe', 'chrome-win/chrome.exe'];

/** The newest Chromium below one of the folders, the full browser before the headless shell; null if there is none. */
export const findBrowser = (roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(homedir(), '.cache/ms-playwright'), join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), 'AppData/Local/ms-playwright')]) => {
  const build = n => Number(n.match(/-(\d+)$/)?.[1] ?? 0), shell = n => /shell/.test(n) ? 1 : 0;
  for (const root of roots) {
    if (!root || !existsSync(root)) continue;
    const found = readdirSync(root).filter(n => /^chromium(_headless_shell)?-\d+$/.test(n)).sort((a, b) => shell(a) - shell(b) || build(b) - build(a));
    for (const n of found) for (const i of INSIDE) if (existsSync(join(root, n, i))) return join(root, n, i);
  }
  return null;
};

export const chromium = {
  async launch(options = {}) {
    let playwright; const which = process.env.PLAYWRIGHT_MODULE || 'playwright';
    try { playwright = createRequire(import.meta.url)(which); } catch (e) { throw e.code === 'MODULE_NOT_FOUND' ? new Error(`Playwright is missing (looked for "${which}"). Install it in the task folder (npm i playwright), or give its folder in PLAYWRIGHT_MODULE.`) : e; }
    const given = process.env.CHROMIUM_PATH || undefined, sandbox = process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0;
    const all = { chromiumSandbox: sandbox, ...options, ...(given ? { executablePath: given } : {}) };
    try { return await playwright.chromium.launch(all); } catch (e) {
      const other = given || !/Executable doesn't exist/.test(e.message) ? null : findBrowser(); if (!other) throw e;
      console.error('Cinema Deck: this Playwright wants a browser build that is not installed; using ' + other);
      const { channel, ...rest } = all; return playwright.chromium.launch({ ...rest, executablePath: other });
    }
  },
};
