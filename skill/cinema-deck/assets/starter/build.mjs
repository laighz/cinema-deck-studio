import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeDeck } from './src/content/config.js';

const root = dirname(fileURLToPath(import.meta.url));
const files = {
  'geist.woff2': ['@fontsource-variable/geist', 'geist-latin-wght-normal.woff2'],
  'newsreader.woff2': ['@fontsource-variable/newsreader', 'newsreader-latin-wght-normal.woff2'],
  'newsreader-italic.woff2': ['@fontsource-variable/newsreader', 'newsreader-latin-wght-italic.woff2'],
  'geistmono400.woff2': ['@fontsource/geist-mono', 'geist-mono-latin-400-normal.woff2'],
  'geistmono500.woff2': ['@fontsource/geist-mono', 'geist-mono-latin-500-normal.woff2'],
  'unbounded300.woff2': ['@fontsource/unbounded', 'unbounded-latin-300-normal.woff2'],
  'unbounded800.woff2': ['@fontsource/unbounded', 'unbounded-latin-800-normal.woff2'],
  'anton.woff2': ['@fontsource/anton', 'anton-latin-400-normal.woff2'],
  'jbmono700.woff2': ['@fontsource/jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff2'],
};
const escapeHTML = value => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;',
  '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const source = resolve(process.argv[2] || join(root, 'example.json'));
const output = resolve(process.argv[3] || join(root, 'dist/index.html'));
try {
  const conf = normalizeDeck(JSON.parse(await readFile(source, 'utf8')));
  const fonts = Object.fromEntries(await Promise.all(Object.entries(files).map(async ([name, [pkg, file]]) => {
    const data = await readFile(join(root, 'node_modules', pkg, 'files', file));
    return [name, 'data:font/woff2;base64,' + data.toString('base64')];
  })));
  const result = await build({
    absWorkingDir: root, entryPoints: ['src/main.js'], bundle: true, minify: true,
    format: 'iife', write: false, target: 'es2022', legalComments: 'inline',
    plugins: [{
      name: 'deck-content',
      setup(plugin) {
        plugin.onResolve({ filter: /^cinema:deck$/ }, () => ({ path: 'deck', namespace: 'cinema' }));
        plugin.onLoad({ filter: /./, namespace: 'cinema' }, () => ({ contents: JSON.stringify(conf), loader: 'json' }));
      },
    }],
  });
  const ui = await readFile(join(root, 'src/engine/ui.js'), 'utf8');
  const css = ui.match(/export const CSS = `([\s\S]*?)`;/)[1];
  const template = await readFile(join(root, 'template.html'), 'utf8');
  const values = {
    LANG: escapeHTML(conf.locale), DIR: conf.direction, TITLE: escapeHTML(conf.title), CSS: css,
    FONTS: JSON.stringify(fonts), JS: result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'),
  };
  const html = template.replace(/__(LANG|DIR|TITLE|CSS|FONTS|JS)__/g, (_, name) => values[name]);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html);
  console.log(output, '(' + (Buffer.byteLength(html) / 1e6).toFixed(2) + ' MB)');
} catch (error) {
  console.error('Cinema Deck build failed:', error.message);
  process.exitCode = 1;
}
