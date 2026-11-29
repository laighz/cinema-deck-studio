import { drawChart } from './hook.js';
import { FULL_QUAD, lerpQuad } from '../transitions/index.js';
import { realm, space, cameraAt, captions, projectedQuad, surface, beatProgress, E,
  bounded, clamp, lerp, rnd, W, H, oneShots, text, dot, selection, labelsOf } from './shared.js';

const between = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

function mesh(ctx, scene, geo, mat, [x, y, z] = [0, 0, 0]) {
  const m = new ctx.THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  scene.add(m);
  return m;
}

function box(ctx, scene, size, data, pos) {
  return mesh(ctx, scene, new ctx.THREE.BoxGeometry(...size), new ctx.THREE.MeshStandardMaterial(data), pos);
}

function plate(ctx, scene, w, h, material, pos) {
  return mesh(ctx, scene, new ctx.THREE.PlaneGeometry(w, h), material, pos);
}

function worldQuad(ctx, object, w, h, camera) {
  object.updateWorldMatrix(true, false);
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) =>
    object.localToWorld(new ctx.THREE.Vector3(x * w / 2, y * h / 2, 0)).toArray());
  return projectedQuad(ctx, corners, camera);
}

function textureFrom(ctx, width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const tex = new ctx.THREE.CanvasTexture(canvas);
  tex.colorSpace = ctx.THREE.SRGBColorSpace;
  return tex;
}

function putTexture(material, texture) {
  if (material.map !== texture) {
    material.map = texture;
    material.needsUpdate = true;
  }
}

function path(s, frames) {
  let pos = frames[0][0], target = frames[0][1];
  for (let i = 0; i < frames.length; i++) {
    const k = beatProgress(s, i, .04, .94);
    pos = between(pos, frames[i][0], k);
    target = between(target, frames[i][1], k);
  }
  return [pos, target];
}

export function tower(spec, chart, opening) {
  return realm(spec, ctx => {
    const { THREE } = ctx;
    const world = space(ctx, '#637a93', { hazeDistance: 280, grain: .02 });
    const frame = captions(ctx, spec);
    const shots = oneShots(ctx);
    const background = new THREE.Color(), dusk = new THREE.Color('#6f859e'), spaceColor = new THREE.Color('#15243e');
    const data = chart?.pts;
    const low = data ? Math.min(0, ...data.map(p => p.y)) : 0;
    const high = data ? Math.max(0, ...data.map(p => p.y)) : 1;
    const plot = 60 / (high - low || 1);
    const textMap = textureFrom(ctx, 1536, 864, (c, w, h) => {
      if (chart) drawChart(c, w, h, { look: 'real', ...chart });
      else {
        c.fillStyle = '#f0e8d4'; c.fillRect(0, 0, w, h);
        text(c, opening.thesis, 86, 78, 66, '#283e4c', { max: 1360 });
        for (let i = 0; i < 4; i++) {
          c.fillStyle = i % 2 ? spec.theme.accent : spec.theme.accent2;
          c.fillRect(110 + i * 358, 510 - i * 68, 250, 210 + i * 48);
        }
      }
    });
    const wall = plate(ctx, world.scene, 68, 38.25,
      new THREE.MeshStandardMaterial({ map: textMap, roughness: .8, side: THREE.DoubleSide }), [0, 18, -14]);
    const floorY = Math.min(-.16, low * plot - 1);
    const floor = plate(ctx, world.scene, 500, 500, new THREE.MeshStandardMaterial({ color: '#596477' }), [0, floorY, 0]);
    floor.rotation.x = -Math.PI / 2;
    const grid = new THREE.GridHelper(270, 32, '#abc5d4', '#748492');
    grid.position.y = floorY + .04; world.scene.add(grid);
    const columns = (data || Array.from({ length: 6 }, (_, i) => ({ x: i, y: (i + 2) / 7 }))).map((p, i, all) => {
      const spacing = 60 / all.length;
      const color = i === all.length - 1 ? spec.theme.accent : spec.theme.accent2;
      const x = lerp(-30, 30, (p.x - all[0].x) / (all.at(-1).x - all[0].x || 1));
      const value = p.y * plot;
      const column = box(ctx, world.scene, [Math.min(3.4, spacing * .65), 1, 5],
        { color, roughness: .45, metalness: .17 }, [x, 0, 1]);
      if (value === 0) column.visible = false;
      return { column, value, x: p.x };
    });
    const horizon = mesh(ctx, world.scene, new THREE.SphereGeometry(95, 48, 32),
      new THREE.MeshBasicMaterial({ color: '#466683' }), [46, -106, -88]);
    const veil = mesh(ctx, world.scene, new THREE.SphereGeometry(97, 32, 20),
      new THREE.MeshBasicMaterial({ color: '#96b5d3', transparent: true, opacity: .16, side: THREE.BackSide }),
      [46, -106, -88]);
    const random = rnd(710);
    const points = new Float32Array(640 * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = random() * 650 - 325; points[i + 1] = 15 + random() * 320; points[i + 2] = -130 - random() * 260;
    }
    const stars = new THREE.BufferGeometry();
    stars.setAttribute('position', new THREE.BufferAttribute(points, 3));
    const sprites = new THREE.Points(stars, new THREE.PointsMaterial({
      color: '#e8e7d5', size: 1.05, transparent: true, opacity: 0, fog: false,
    }));
    world.scene.add(sprites);
    const camera = [
      [[0, 22, 71], [0, 18, -10]],
      [[17, 33, 85], [0, 26, -5]],
      [[42, 60, 76], [0, 35, -10]],
      [[70, 120, 133], [6, 5, -32]],
    ];
    return {
      enter() { shots.reset(); },
      get values() { return columns.map(({ value }) => value); },
      portal: {
        in(s) {
          const q = worldQuad(ctx, wall, 68, 38.25, world.camera);
          return { c: lerpQuad(FULL_QUAD, q, E.io3(clamp(s.enter / .8))),
            a: 1 - E.io3(clamp((s.enter - .62) / .38)), shade: .98 };
        },
      },
      update(s) {
        const emerge = beatProgress(s, 1, .01, .8);
        const orbit = beatProgress(s, 3, .04, .93);
        const factor = .075 + .925 * emerge;
        for (const { column, value } of columns) {
          column.position.y = value * factor / 2;
          column.scale.y = Math.max(.0001, Math.abs(value * factor));
        }
        world.scene.background = background.copy(dusk).lerp(spaceColor, orbit);
        world.scene.fog.color.copy(background);
        sprites.material.opacity = orbit;
        horizon.visible = veil.visible = orbit > .28;
        floor.visible = grid.visible = orbit < .73;
        const [pos, look] = path(s, camera);
        cameraAt(ctx, world.camera, pos, look);
        ctx.audio.param('wind', .14 + emerge * .4 - orbit * .3);
        ctx.audio.param('speed', .2 + Math.sin(orbit * Math.PI) * .68);
        shots.at(s, 'lift', (s.p[2] || 0) > .2, 'riser', { gain: .55 });
        shots.at(s, 'orbit', orbit > .67, 'sub', { gain: .4 });
      },
      render(target, s) { world.render(target, s); frame(target, s); },
    };
  }, { notes: [3, 5, 8, 12], type: 'sine', gain: .045, lp: 1250 });
}

export function swarm(spec) {
  return realm(spec, ctx => {
    const { THREE } = ctx;
    const world = space(ctx, '#202c4a', { hazeDistance: 330, bloom: .33, grain: .013 });
    const cap = captions(ctx, spec);
    const meter = surface(ctx);
    const shots = oneShots(ctx);
    const size = Math.round(bounded(spec.options.density, 25, 9, 36));
    const n = size * size;
    const random = rnd(124);
    const points = Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / size) - size / 2;
      const col = i % size - size / 2;
      return { x: col * 7.5, z: -26 + row * 7.5, w: 2 + random() * 3, h: 1.7 + random() * 4,
        rank: (row * row + col * col) ** .5 + random() * 3, tint: random() };
    }).sort((a, b) => a.rank - b.rank);
    const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }), n);
    city.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    const dummy = new THREE.Object3D();
    const colors = ['#70aaca', '#e4ba8c', '#586a9b', '#a4d2dd', '#f0d8a8'].map(c => new THREE.Color(c));
    points.forEach((p, i) => {
      dummy.position.set(p.x, p.h / 2, p.z); dummy.scale.set(p.w, p.h, p.w); dummy.updateMatrix();
      city.setMatrixAt(i, dummy.matrix); city.setColorAt(i, colors[Math.floor(p.tint * colors.length)]);
    });
    city.count = 0;
    city.frustumCulled = false;
    world.scene.add(city);
    const mat = new THREE.MeshStandardMaterial({ color: '#2b425a', roughness: .8 });
    const ground = plate(ctx, world.scene, 600, 600, mat, [0, -.04, 0]); ground.rotation.x = -Math.PI / 2;
    const edge = box(ctx, world.scene, [13, .8, 5.8], { color: '#967357' }, [0, 2.6, 9.5]);
    const upright = box(ctx, world.scene, [1, 2.45, .7], { color: '#6d727d' }, [0, 4.2, 8]);
    const monitorSize = [11.2, 6.3];
    const graphic = textureFrom(ctx, 640, 360, (c, w, h) => {
      c.fillStyle = '#f2ddba'; c.fillRect(0, 0, w, h);
      text(c, spec.title, 38, 108, 44, '#293442', { max: w - 76 });
    });
    const screenMat = new THREE.MeshBasicMaterial({ map: graphic, side: THREE.DoubleSide });
    const screen = plate(ctx, world.scene, ...monitorSize, screenMat, [0, 7.5, 8]);
    const rear = box(ctx, world.scene, [11.8, 6.77, .52], { color: '#bd9b76' }, [0, 7.5, 7.66]);
    const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .15, .95),
      new THREE.MeshBasicMaterial({ color: '#e2c8a8' }), 110);
    confetti.frustumCulled = false;
    world.scene.add(confetti);
    const fragments = Array.from({ length: 110 }, () => [random() * 6.28, 8 + random() * 46, random(), random()]);
    const camera = [
      [[0, 8, 29], [0, 7, 8]],
      [[26, 77, 100], [0, 5, -17]],
      [[72, 102, 147], [-16, 8, -49]],
      [[112, 170, 221], [10, 0, -32]],
    ];
    const rate = bounded(spec.options.rate, 0, 0, 1e12);
    const format = new Intl.NumberFormat(spec.locale, { maximumFractionDigits: 1 });
    const label = typeof spec.options.counterLabel === 'string' ? spec.options.counterLabel : '';
    return {
      enter() { shots.reset(); },
      portal: {
        in(s) {
          return { c: lerpQuad(FULL_QUAD, worldQuad(ctx, screen, ...monitorSize, world.camera),
            E.io3(clamp(s.enter / .84))), a: 1 - E.io3(clamp((s.enter - .67) / .33)) };
        },
      },
      update(s) {
        const expand = beatProgress(s, 1, .05, .83);
        const burst = beatProgress(s, 2, .05, .89);
        const far = beatProgress(s, 3);
        city.count = Math.round(n * Math.min(1, .021 + expand * .54 + burst * .3 + far * .18));
        city.visible = expand > .008;
        edge.visible = upright.visible = rear.visible = screen.visible = expand < .97;
        putTexture(screenMat, ctx.previousSnapshot() || graphic);
        confetti.count = Math.round(fragments.length * burst);
        for (let j = 0; j < confetti.count; j++) {
          const [angle, radius, k, turn] = fragments[j];
          const q = burst * (.5 + k * .65);
          dummy.position.set(Math.cos(angle) * radius * q, 3 + 43 * Math.sin(q * 2) * Math.max(.2, k),
            -42 + Math.sin(angle) * radius * q);
          dummy.rotation.set(s.t * turn, angle, turn / 2); dummy.scale.setScalar(1 + k * 2);
          dummy.updateMatrix(); confetti.setMatrixAt(j, dummy.matrix);
        }
        confetti.instanceMatrix.needsUpdate = true;
        const [pos, look] = path(s, camera);
        cameraAt(ctx, world.camera, pos, look);
        ctx.audio.param('hum', .12 + expand * .51 + .19 * burst);
        ctx.audio.param('speed', .18 + .35 * expand);
        shots.at(s, 'fragments', burst > .3, 'rise', { gain: .73 });
      },
      render(target, s) {
        world.render(target, s); cap(target, s);
        if (s.beat === 3) {
          const c = meter.begin();
          text(c, format.format(rate ? s.since[3] * rate : city.count), 145, 705, 112, '#fff0d6', { weight: 640 });
          if (label) text(c, label, 150, 828, 32, '#ecddcc', { max: 1180 });
          meter.render(target);
        }
      },
    };
  }, { notes: [4, 6, 7, 12], type: 'triangle', gain: .036, lp: 970 });
}

export function dominoes(spec) {
  return realm(spec, ctx => {
    const { THREE } = ctx;
    const world = space(ctx, '#83899e', { hazeDistance: 225, bloom: .06, grain: .024 });
    const cap = captions(ctx, spec);
    const shots = oneShots(ctx);
    const count = Math.round(bounded(spec.options.count, 30, 5, 30));
    const ratio = bounded(spec.options.ratio, 1.15, 1.03, 1.5);
    const number = new Intl.NumberFormat(spec.locale);
    const cards = [];
    const floor = plate(ctx, world.scene, 500, 500,
      new THREE.MeshStandardMaterial({ color: '#735e65', roughness: .93 }), [57, -.15, 0]);
    floor.rotation.x = -Math.PI / 2;
    let distance = 0;
    for (let i = 0; i < count; i++) {
      const height = 28 * ratio ** (i - count + 1);
      const w = height * .48, depth = height * .125;
      const pivot = new THREE.Group();
      pivot.position.x = distance; world.scene.add(pivot);
      box(ctx, pivot, [depth, height, w], { color: i % 2 ? '#cfb291' : '#e9d3b4', roughness: .45 }, [0, height / 2, 0]);
      const label = textureFrom(ctx, 192, 384, (c, tw) => {
        c.fillStyle = i % 2 ? '#cfb291' : '#e9d3b4'; c.fillRect(0, 0, 192, 384);
        c.strokeStyle = '#655161'; c.lineWidth = 7; c.strokeRect(12, 12, 168, 360);
        text(c, number.format(i + 1), tw / 2, 136, 71, '#3a3649', { align: 'center', weight: 700 });
        dot(c, 96, 265, 12, '#6c667f');
      });
      const plaque = plate(ctx, pivot, w, height, new THREE.MeshStandardMaterial({ map: label, roughness: .68 }), [depth / 2 + .002, height / 2, 0]);
      plaque.rotation.y = Math.PI / 2;
      cards.push({ height, x: distance, pivot });
      distance += height * .62;
    }
    const stripes = new THREE.GridHelper(250, 36, '#b18e84', '#927983');
    stripes.position.set(60, -.13, 0); world.scene.add(stripes);
    return {
      enter() { shots.reset(); },
      update(s) {
        const move = clamp((s.p[1] || 0) * 1.11);
        const position = move * (count + .08);
        const rise = beatProgress(s, 2, .04, .8);
        for (let j = 0; j < count; j++) {
          const fall = E.in3(clamp((position - j + .02) / 1.05));
          cards[j].pivot.rotation.z = -fall * 1.47;
          shots.at(s, 'stone-' + j, fall > .64, 'domino',
            { pitch: lerp(1.48, .59, j / (count - 1)), gain: lerp(.34, .82, j / (count - 1)) });
        }
        const index = Math.min(count - 1, Math.floor(position));
        const a = cards[index], b = cards[Math.min(count - 1, index + 1)];
        const h = Math.max(.11, lerp(a.height, b.height, position - Math.floor(position)));
        const x = lerp(a.x, b.x, position - Math.floor(position));
        const y = h * lerp(.92, 2.7, rise);
        world.camera.near = Math.max(.008, h * .025);
        cameraAt(ctx, world.camera, [x + h * 2.22, y, h * lerp(2.68, 4.7, rise)], [x, h * .48, 0]);
        ctx.audio.param('speed', .15 + Math.sin(move * Math.PI) * .66);
        ctx.audio.param('tension', .16 + .72 * move * (1 - rise));
      },
      render(target, s) { world.render(target, s); cap(target, s); },
    };
  }, { notes: [3, 4, 6, 9], type: 'triangle', gain: .046, lp: 1230 });
}

function sphereGraphic(ctx, theme, outer) {
  return textureFrom(ctx, 1024, 512, (c, w, h) => {
    const random = rnd(outer ? 75 : 37);
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [at, color] of (outer
      ? [[0, '#dc9170'], [.5, '#705976'], [1, '#c67966']]
      : [[0, '#406281'], [.56, '#214958'], [1, '#506389']])) g.addColorStop(at, color);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 390; i++) {
      const x = random() * w, y = random() * h;
      const radius = 1 + random() ** 4 * (outer ? 48 : 17);
      dot(c, x, y, radius, i % 5 === 0 ? theme.accent : i % 4 === 0 ? '#e8bf8ec2' : '#f5eee748');
    }
    c.strokeStyle = '#dbf0df4a'; c.lineWidth = 1;
    for (let i = 0; i < 13; i++) { c.beginPath(); c.moveTo(0, i * 40); c.lineTo(w, i * 40); c.stroke(); }
    for (let i = 0; i < 23; i++) { c.beginPath(); c.moveTo(i * 48, 0); c.lineTo(i * 48, h); c.stroke(); }
  });
}

export function selectall(spec) {
  return realm(spec, ctx => {
    const { THREE } = ctx;
    const cap = captions(ctx, spec);
    const marker = surface(ctx);
    const world = space(ctx, '#252c48', { hazeDistance: 530, bloom: .13 });
    const rng = rnd(515);
    const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    const points = new Float32Array(700 * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = rng() * 670 - 320; points[i + 1] = rng() * 330 - 160; points[i + 2] = -340 - rng() * 170;
    }
    const field = new THREE.BufferGeometry();
    field.setAttribute('position', new THREE.BufferAttribute(points, 3));
    world.scene.add(new THREE.Points(field, new THREE.PointsMaterial({ color: '#ddd9ea', size: .64, fog: false })));
    const near = mesh(ctx, world.scene, new THREE.SphereGeometry(12, 64, 32),
      new THREE.MeshStandardMaterial({ map: sphereGraphic(ctx, spec.theme, false), roughness: .57 }), [-10, -1, 0]);
    const far = mesh(ctx, world.scene, new THREE.SphereGeometry(38, 72, 40),
      new THREE.MeshBasicMaterial({ map: sphereGraphic(ctx, spec.theme, true), color: '#ffddc8' }), [116, -6, -90]);
    const panels = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, .9, .24),
      new THREE.MeshStandardMaterial({ color: '#a9c0cf', metalness: .46, roughness: .36 }), 620);
    panels.frustumCulled = false;
    world.scene.add(panels);
    const node = new THREE.Object3D();
    const centers = Array.from({ length: 620 }, (_, i) => {
      const lat = Math.asin(2 * (i + .5) / 620 - 1);
      return [lat, i * 2.39996 + rng() * .13, .3 + rng() * .8];
    });
    const shots = oneShots(ctx);
    const labels = labelsOf(spec.options.labels, []);
    const modes = [
      [[20, 14, 54], [-8, 1, 0]],
      [[25, 25, 72], [-8, 1, 0]],
      [[161, 38, 32], [114, -4, -82]],
    ];
    return {
      enter() { shots.reset(); },
      update(s) {
        const build = beatProgress(s, 1, .03, .88);
        const travel = beatProgress(s, 2, .03, .94);
        panels.count = Math.floor(build * 390 + travel * 230);
        for (let i = 0; i < panels.count; i++) {
          const [lat, lng, scale] = centers[i];
          const distance = lerp(12.4, 40 + 7 * scale, travel);
          const theta = lng + s.t * .085;
          node.position.set(lerp(-10, 116, travel) + Math.cos(theta) * Math.cos(lat) * distance,
            lerp(-1, -6, travel) + Math.sin(lat) * distance, lerp(0, -90, travel) + Math.sin(theta) * Math.cos(lat) * distance);
          node.rotation.set(-lat, -theta + Math.PI / 2, .04 * Math.sin(s.t + i));
          node.scale.setScalar(scale * lerp(1, 3.3, travel)); node.updateMatrix();
          panels.setMatrixAt(i, node.matrix);
        }
        panels.instanceMatrix.needsUpdate = true;
        near.rotation.y = s.t * .12;
        far.rotation.y = s.t * .15;
        const [pos, look] = path(s, modes);
        cameraAt(ctx, world.camera, pos, look);
        ctx.audio.param('speed', .14 + Math.sin(Math.PI * travel) * .67);
        ctx.audio.param('hum', .25 + .47 * build + .23 * travel);
        for (let i = 1; i <= 6; i++) shots.at(s, 'ring-' + i, build >= i * .153, 'tick',
          { gain: .44, pitch: .85 + i * .1 });
        shots.at(s, 'scale', travel > .75, 'shimmer', { gain: .6 });
      },
      render(target, s) {
        world.render(target, s); cap(target, s);
        const progress = beatProgress(s, 1);
        if (progress < .07) return;
        const move = beatProgress(s, 2);
        const c = marker.begin();
        const center = new THREE.Vector3(lerp(-10, 116, move), lerp(-1, -6, move), lerp(0, -90, move));
        const radius = lerp(12, 38, move);
        const centerScreen = center.clone().project(world.camera);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(world.camera.quaternion);
        const edge = center.clone().addScaledVector(right, radius).project(world.camera);
        const r = Math.min(530, Math.abs(edge.x - centerScreen.x) * ctx.view.w / 2);
        if (Number.isFinite(r) && r > 6) {
          const [x, y] = ctx.view.fromClip(centerScreen.x, centerScreen.y);
          const turn = .12 + .16 * Math.sin(s.t * .8);
          const points = corners.map(([u, v]) => [
            x + r * (u * Math.cos(turn) - v * Math.sin(turn)),
            y + r * (u * Math.sin(turn) + v * Math.cos(turn)),
          ]);
          selection(c, points, '#a0bcff', .9);
          const label = labels[move > .55 ? 1 : 0];
          if (label) text(c, label, x - r * .87, Math.min(H - 115, y + r + 40), 32, '#f7e9d5', { max: 450 });
        }
        marker.render(target);
      },
    };
  }, { notes: [3, 7, 9, 12], type: 'sine', gain: .042, lp: 1070 });
}

export function pile(spec) {
  return realm(spec, ctx => {
    const { THREE } = ctx;
    const world = space(ctx, '#749eb7', { hazeDistance: 250, bloom: .18, grain: .014 });
    const cap = captions(ctx, spec);
    const legal = surface(ctx);
    const w = 18, h = 10.125;
    const candidates = ctx.deck.scenes.slice(0, ctx.deck.scenes.findIndex(s => s.id === spec.id)).slice(-14);
    const cards = candidates.length ? candidates : [{ id: '', title: spec.title }];
    const track = [];
    const material = new THREE.MeshStandardMaterial({ color: '#e5dac4', roughness: .63, side: THREE.DoubleSide });
    const curveY = x => 2.9 * (Math.exp(x * .31) - 1);
    const floor = plate(ctx, world.scene, 400, 330, material, [0, -1, -5]); floor.rotation.x = -Math.PI / 2;
    for (let i = 0; i <= cards.length; i++) {
      const entry = cards[i];
      const column = i - 1;
      const y = curveY(column * 6 / Math.max(4, cards.length)) * 4 + i * .85;
      const z = -i * 10.5;
      const tilt = -.5 + .67 * (i / cards.length);
      const back = plate(ctx, world.scene, w + .55, h + .55, material, [0, y, z - .16]);
      back.rotation.x = tilt;
      const fallback = textureFrom(ctx, 720, 405, (c, width, height) => {
        c.fillStyle = i ? '#eadbc5' : '#d1e1df'; c.fillRect(0, 0, width, height);
        c.fillStyle = i % 2 ? '#477c7d' : '#7c91a9'; c.fillRect(0, height - 29, width, 29);
        text(c, entry?.title || spec.title, 42, 135, 56, '#2c4049', { max: width - 84 });
      });
      const boardMaterial = new THREE.MeshBasicMaterial({ map: fallback, side: THREE.DoubleSide });
      const board = plate(ctx, world.scene, w, h, boardMaterial, [0, y, z]);
      board.rotation.x = tilt;
      track.push({ entry, board, boardMaterial, fallback, y, z });
    }
    const random = rnd(277);
    const spacePoints = new Float32Array(260 * 3);
    for (let i = 0; i < spacePoints.length; i += 3) {
      spacePoints[i] = random() * 90 - 45; spacePoints[i + 1] = random() * 55 - 12; spacePoints[i + 2] = -random() * 190;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(spacePoints, 3));
    const flecks = new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#f4e7d7', size: .32, opacity: .78, transparent: true }));
    world.scene.add(flecks);
    const format = new Intl.DateTimeFormat(spec.locale, { dateStyle: 'long' });
    const shots = oneShots(ctx);
    return {
      enter() { shots.reset(); },
      portal: {
        in(s) {
          const newest = track[Math.max(0, track.length - 2)];
          return { c: lerpQuad(FULL_QUAD, worldQuad(ctx, newest.board, w, h, world.camera),
            E.io3(clamp(s.enter / .84))), a: 1 - E.io3(clamp((s.enter - .64) / .36)) };
        },
        out(s) {
          const next = track[0];
          return { c: lerpQuad(worldQuad(ctx, next.board, w, h, world.camera), FULL_QUAD,
            E.io3(clamp((s.exit - .08) / .92))), a: E.io3(clamp(s.exit * 3)) };
        },
      },
      update(s) {
        const newest = track[Math.max(0, track.length - 2)];
        const ride = beatProgress(s, 0, .08, .97);
        const reveal = beatProgress(s, 1, .03, .86);
        const pos = between([.1, newest.y + .6, newest.z + 25], [9, 8, 24], ride);
        const target = between([0, newest.y, newest.z], [0, 2, -7], ride);
        cameraAt(ctx, world.camera, between(pos, [24, 12, 33], reveal), between(target, [0, 9, -27], reveal));
        flecks.position.y = Math.sin(s.t * .32) * 1.5;
        track.forEach(({ entry, boardMaterial, fallback }) => putTexture(boardMaterial,
          (entry?.id && ctx.snapshots.get(entry.id)?.texture) || fallback));
        ctx.audio.param('speed', .12 + Math.sin(Math.PI * ride) * .65);
        ctx.audio.param('wind', .3 + Math.sin(Math.PI * reveal) * .43);
        shots.at(s, 'returned', ride > .83, 'paper', { gain: .48 });
      },
      render(target, s) {
        world.render(target, s); cap(target, s);
        if (s.beat === 0 && (s.p[0] || 0) > .62 && spec.options.showDate !== false) {
          const c = legal.begin();
          text(c, format.format(new Date()), 107, 369, 34, '#203743', { weight: 600, max: 840 });
          legal.render(target);
        }
      },
    };
  }, { notes: [4, 6, 8, 12], type: 'sine', gain: .039, lp: 1540 });
}
