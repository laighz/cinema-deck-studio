// Runs the offline Chromium test on every built example (software WebGL).
import { readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
for (const f of (await readdir('out')).filter(f => /^example.*\.html$/.test(f))) {
  console.log('== ' + f);
  execFileSync('node', ['skill/cinema-deck/assets/fidelity/test.mjs', 'out/' + f], { stdio: 'inherit', env: { ...process.env, CINEMA_TEST_WEBGL: 'software' } });
}
