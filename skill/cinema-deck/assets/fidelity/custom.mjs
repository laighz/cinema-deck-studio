import { readFile, realpath } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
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
    const assets = Object.fromEntries(await Promise.all(Object.entries(scene.assets || {}).map(async ([key, name]) => {
      const image = await localFile(root, name, Object.keys(imageTypes));
      const bytes = await readFile(image);
      return [key, 'data:' + imageTypes[extname(name).toLowerCase()] + ';base64,' + bytes.toString('base64')];
    })));
    return [id, { expression, assets }];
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
  return {
    id: spec.id,
    title: spec.title,
    enterWith: spec.transition,
    beats: spec.beats,
    notes: spec.beats.map(beat => beat.notes),
    ...(spec.hud ? { hud: spec.hud } : {}),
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
          return spec.assets[name];
        },
      };
      const scoped = { ...ctx, cinema };
      // The scene kit (kit.mjs) is serialized next to this function: palettes, worlds, materials, camera, captions.
      scoped.kit = typeof __cinemaKit === 'function' ? __cinemaKit(scoped) : null;
      const instance = factory(scoped, spec);
      if (!instance || typeof instance.update !== 'function' || typeof instance.render !== 'function') {
        throw new TypeError('Custom scene ' + spec.id + ' must return update(state) and render(target, state).');
      }
      return instance;
    },
  };
}
