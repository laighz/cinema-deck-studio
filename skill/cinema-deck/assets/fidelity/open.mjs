// Opens a deck for the tools. An error while the page loads means the deck will never be ready, so it ends the run at once instead of after the timeout.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const openDeck = async (page, deck) => {
  let stop; const broken = new Promise((_, no) => { stop = e => no(new Error(`${deck} does not start: ${String(e.stack || e).slice(0, 1500)}`)); }); broken.catch(() => {}); page.on('pageerror', stop);
  try { await page.goto(pathToFileURL(resolve(deck)).href + '?headless'); await Promise.race([page.waitForFunction(() => window.ready === true), broken]); } finally { page.off('pageerror', stop); }
};
