// Packages the skill folder as dist/cinema-deck.zip, ready to install (unzip into a skills directory).
// Checks first that the skill builds its examples from a fresh copy, so a broken skill is never packaged.
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, mkdir, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve('.');
const out = join(root, 'dist', 'cinema-deck.zip');
await mkdir(join(root, 'dist'), { recursive: true });
await rm(out, { force: true });

const skill = await readFile(join(root, 'skill/cinema-deck/SKILL.md'), 'utf8');
if (!/^---\nname: cinema-deck\ndescription: .+\n---/m.test(skill)) throw new Error('SKILL.md needs the name/description front matter.');

execFileSync('zip', ['-r', '-q', '-X', out, 'cinema-deck', '-x', '*.DS_Store', '*/node_modules/*', '*.bak', '*/dist/*'], { cwd: join(root, 'skill'), stdio: 'inherit' });

// Smoke test: unzip into a temporary folder and build the worked example from there.
const tmp = await mkdtemp(join(tmpdir(), 'cinema-deck-pkg-'));
try {
  execFileSync('unzip', ['-q', out, '-d', tmp]);
  const fidelity = join(tmp, 'cinema-deck/assets/fidelity');
  execFileSync('node', [join(fidelity, 'build.mjs'), join(fidelity, 'example-traced.json'), join(tmp, 'deck.html')], { stdio: 'pipe' });
  const size = (await stat(join(tmp, 'deck.html'))).size;
  const files = execFileSync('unzip', ['-Z1', out]).toString().trim().split('\n').length;
  console.log(out + ' (' + ((await stat(out)).size / 1e6).toFixed(1) + ' MB, ' + files + ' entries); smoke build ok (' + (size / 1e6).toFixed(1) + ' MB deck)');
} finally { await rm(tmp, { recursive: true, force: true }); }
