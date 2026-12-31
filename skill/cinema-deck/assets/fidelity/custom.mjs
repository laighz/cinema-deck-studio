import { readdirSync } from 'node:fs';
import { readFile, realpath } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const imageTypes = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
});

async function localFile(directory, name, extensions) {
  if (typeof name !== 'string' || !name.trim() || isAbsolute(name) || !extensions.includes(extname(name).toLowerCase())) {
    throw new Error('Use a relative ' + extensions.join(' / ') + ' file path: ' + name);
  }
  const file = await realpath(resolve(directory, name));
  const location = relative(directory, file);
  if (!location || isAbsolute(location) || location === '..' || location.startsWith('..' + sep)) {
    throw new Error('Keep the scene file inside the topic JSON folder: ' + name);
  }
  return file;
}

// The kit's landscapes and rooms use scanned grounds and real plants from assets/library. A scene that calls them gets the files
// it needs embedded without listing them; a scene asset with the same name replaces the built-in one.
const KIT_NEEDS = [
  [/\b(?:terrain|outside)\s*\(/, { meadow: 'meadow.jpg', soil: 'soil.jpg', crop: 'crop.jpg', rock: 'rock.jpg', snow: 'snow.jpg', pasture: 'pasture.jpg' }],
  [/\boutside\s*\(/, { shrub: 'shrub.glb' }],
  [/\broom\s*\(/, { floor: 'floor.jpg', wall: 'wall.jpg' }],
];
const SHAPES = { pine: 'pine.glb', tree: 'tree.glb', oak: 'oak.glb', rock: 'boulder.glb', house: "house.glb" };
const STOCK = new Map(readdirSync(new URL('../library/', import.meta.url)).filter(f => /\.(glb|jpg)$/.test(f) && !/-n\.jpg$/.test(f)).map(f => [f.replace(/\.\w+$/, ''), f]));
export function builtIns(expression, wanted = new Map(), options = {}) {
  const out = new Map(), named = [...expression.matchAll(/\b(?:surface|ground|models?|tumble)\s*\(\s*\w+\s*,\s*\[?\s*['"`]([\w-]+)['"`]/g)].map(m => m[1]);   // kit.surface(S, 'floor'), kit.models(S, 'wheat', …)
  for (const m of expression.matchAll(/\blayers\s*\(\s*\w+\s*,\s*\[([^\]]*)\]/g)) named.push(...[...m[1].matchAll(/['"`]([\w-]+)['"`]/g)].map(q => q[1]));
  // a name that comes from the topic file: options: { kind: 'pine' } for kit.models(S, o.kind || 'tree', …)
  if (/\b(?:models?|tumble|outside)\s*\(/.test(expression)) named.push(...Object.values(options || {}).flat().filter(v => typeof v === 'string' && /\.glb$/.test(STOCK.get(v) || '')));
  for (const name of named) if (STOCK.has(name) && !wanted.has(name)) out.set(name, STOCK.get(name));
  for (const [re, files] of KIT_NEEDS) if (re.test(expression)) for (const [key, file] of Object.entries(files)) if (!wanted.has(key)) out.set(key, file);
  if (/\boutside\s*\(/.test(expression)) { const kind = expression.match(/\boutside\s*\([\s\S]{0,400}?\bkind\s*:\s*['"`]([\w-]+)['"`]/)?.[1] || 'tree'; if (STOCK.has(kind) && !wanted.has(kind)) out.set(kind, STOCK.get(kind)); }
  if (/\bscatter\s*\(|\bfield\s*\(/.test(expression)) for (const [shape, file] of Object.entries(SHAPES)) if (!wanted.has(shape) && (new RegExp('\\bshape\\s*:[^,}]*[\'"`]' + shape + '[\'"`]').test(expression) || (shape === 'pine' && /\bscatter\s*\((?![^;]*(shape|model)\s*:)/.test(expression)))) out.set(shape, file);
  return out;
}

/** Things a scene asks for by name that nobody embedded: kit.model(S, 'plugs') without "plugs" in the scene's "assets". assets: the names that are there. */
export function unlisted(expression, assets) {
  const code = String(expression).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const asked = [...code.matchAll(/\bkit\.(?:models?|tumble|surface|ground)\s*\(\s*\w+\s*,\s*(['"])([\w-]+)\1|\bcinema\.asset\s*\(\s*(['"])([\w-]+)\3/g)].map(m => m[2] || m[4]);
  for (const [, list] of code.matchAll(/\bskins\s*:\s*\[([^\]]*)\]/g)) asked.push(...[...list.matchAll(/(['"])([\w-]+)\1/g)].map(m => m[2]));   // scanned surfaces of a computed world
  return [...new Set(asked)].filter(name => !Object.hasOwn(assets, name));
}

export async function loadCustomFiles(input, directory) {
  const entries = (input?.sequence || []).filter(id => input.scenes?.[id]?.module);
  if (!entries.length) return new Map();
  const root = await realpath(directory);
  const files = await Promise.all(entries.map(async id => {
    const scene = input.scenes[id];
    const path = await localFile(root, scene.module, ['.js', '.mjs']);
    const source = (await readFile(path, 'utf8')).trim().replace(/^export\s+default\s+/, '');
    const expression = source.replace(/;\s*$/, '').replace(/<\/(script\b)/gi, '<\\/$1');
    // Validate the one-expression file without evaluating author code in the build process.
    try {
      new Script('(' + expression + '\n)', { filename: path });
    } catch (error) {
      throw new Error('Custom scene ' + id + ' needs one JavaScript factory expression. ' + error.message);
    }
    const wanted = new Map(Object.entries(scene.assets || {}).map(([key, name]) => [key, name]));
    for (const [key, name] of builtIns(expression, wanted, scene.options)) wanted.set(key, 'library/' + name);
    const load = async (key, name) => {
      const image = String(name).startsWith('library/') ? fileURLToPath(new URL('../' + name, import.meta.url)) : await localFile(root, name, Object.keys(imageTypes));
      const bytes = await readFile(image);
      return [key, 'data:' + imageTypes[extname(name).toLowerCase()] + ';base64,' + bytes.toString('base64')];
    };
    const files = await Promise.all([...wanted].map(([key, name]) => load(key, name)));
    // A scanned surface is two pictures: name.jpg brings its slope picture name-n.jpg along
    for (const [key, name] of wanted) if (/\.jpg$/i.test(name)) try { files.push(await load(key + '-n', name.replace(/\.jpg$/i, '-n.jpg'))); } catch {}
    const assets = Object.fromEntries(files);
    return [id, { expression, assets, files: [...wanted] }];
  }));
  return new Map(files);
}

// Serialized into the renderer's existing browser script, along with the authored factory.
export function customScene(spec, factory, previousInOrder) {
  if (typeof factory !== 'function') {
    throw new TypeError('Custom scene ' + spec.id + ' must provide a factory function.');
  }
  const full = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  const clamp = value => Math.min(1, Math.max(0, value));
  const page = { ink: '#ffffff' };   // colour of the page number: white over pictures, the ink of the sheet on flat print
  return {
    id: spec.id,
    title: spec.title,
    enterWith: spec.transition,
    beats: spec.beats,
    notes: spec.beats.map(beat => beat.notes),
    hud: spec.hud || { color: () => page.ink },
    create(ctx) {
      const world = new ctx.THREE.Vector3();
      const screen = new ctx.THREE.Vector3();
      const cinema = {
        previousFrame() {
          const previous = ctx.cinemaIncoming[spec.id] ?? previousInOrder;
          return previous ? ctx.snapshots[previous]?.texture ?? null : null;
        },
        projectQuad(mesh, camera, width, height) {
          mesh.updateWorldMatrix(true, false);
          camera.updateWorldMatrix(true, false);
          const corners = [];
          for (const [x, y] of full) {
            world.set(x * width / 2, y * height / 2, 0).applyMatrix4(mesh.matrixWorld);
            screen.copy(world).applyMatrix4(camera.matrixWorldInverse);
            if (!(screen.z < -0.0001)) return null;
            screen.copy(world).project(camera);
            if (!Number.isFinite(screen.x) || !Number.isFinite(screen.y)) return null;
            corners.push([screen.x, screen.y]);
          }
          return corners;
        },
        portalQuad(corners, progress) {
          const weight = clamp(progress);
          return full.map(([x, y], index) => {
            const [px, py] = corners?.[index] ?? [x, y];
            return [x + (px - x) * weight, y + (py - y) * weight];
          });
        },
        asset(name) {
          if (!Object.hasOwn(spec.assets, name)) {
            throw new Error('Unknown embedded asset in ' + spec.id + ': ' + name);
          }
          const key = spec.assets[name];
          return typeof __cinemaAssets === 'object' ? __cinemaAssets[key] ?? key : key;
        },
        assetKey(name) { return Object.hasOwn(spec.assets, name) ? spec.assets[name] : name; },
        after: [],   // work for the GPU once the pictures are there (views of distant trees)
        clocks: [],   // the time of every stage of this scene: it is set before update() runs, so that a scene may ask where a wave stands now
        pending: [],   // pictures that are still decoding; the deck waits for them before it shows the scene
      };
      // every line of type the scene sets, for the test: a beat that rests on a fact has to show its source
      const said = (globalThis.__cinemaSaid ||= {})[spec.id] = [], scoped = { ...ctx, cinema, page, text(line, look) { said.push(String(line)); return ctx.text(line, look); } };
      // The scene kit (kit.mjs) is serialized next to this function: palettes, worlds, materials, camera, captions.
      scoped.kit = typeof __cinemaKit === 'function' ? __cinemaKit(scoped) : null;
      const instance = factory(scoped, spec);
      if (!instance || typeof instance.update !== 'function' || typeof instance.render !== 'function') {
        throw new TypeError('Custom scene ' + spec.id + ' must return update(state) and render(target, state).');
      }
      const update = instance.update; instance.update = state => { for (const c of cinema.clocks) c.value = state.t; return update.call(instance, state); };
      const init = instance.init;
      instance.init = async () => { await Promise.all(cinema.pending); cinema.after.splice(0).forEach(task => task()); if (init) await init.call(instance); };
      return instance;
    },
  };
}
