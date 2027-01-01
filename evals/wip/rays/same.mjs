// same.mjs deck out scene:beat:sec ... : one picture each, as raw hash and png
import { createRequire } from 'node:module'; import { writeFile, mkdir } from 'node:fs/promises'; import { createHash } from 'node:crypto'; import { openDeck } from './skill/assets/fidelity/open.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright'); const [deck, out, ...L] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } }); page.on('console', m => { if (/shader|ERROR/i.test(m.text())) console.log(m.text().slice(0, 400)); }); await mkdir(out, { recursive: true }); await openDeck(page, deck);
for (const x of L) { const [id, b, t] = x.split(':'); await page.evaluate(([id, i, t]) => window.__deck.test.seek(id, i, t), [id, b - 1, +t]); const p = await page.screenshot({ timeout: 90000 }); await writeFile(`${out}/${id}-${b}.png`, p); console.log(id, b, createHash('sha256').update(p).digest('hex').slice(0, 16)); }
await browser.close();
