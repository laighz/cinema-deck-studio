// Builds every example topic of the skill into out/.
import { readdir, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const dir = 'skill/cinema-deck/assets/fidelity';
await mkdir('out', { recursive: true });
for (const f of (await readdir(dir)).filter(f => /^example.*\.json$/.test(f))) {
  execFileSync('node', [dir + '/build.mjs', dir + '/' + f, 'out/' + f.replace('.json', '.html')], { stdio: 'inherit' });
}
