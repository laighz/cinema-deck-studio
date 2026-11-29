const order = ['office', 'tower', 'boat', 'loop', 'swarm', 'dominoes', 'calendar',
  'lamp', 'selectall', 'aim', 'futures', 'pile', 'questions'];

const binding = {
  tower: {
    beats: 4, title: 'Scale', variable: 'My',
    warning: 'The tower chart and its projected labels use the original subject data. Use a selectable scene with supported topic controls for a new subject.',
  },
  boat: {
    beats: 3, title: 'The anchor', variable: 'Ky',
    roles: [
      ["`Your gut expects tomorrow\nto look like today.`", 0, 'caption'],
      ['"That is an anchor."', 1, 'caption'],
      ['"Let go."', 2, 'caption'],
    ],
  },
  swarm: {
    beats: 4, title: 'From one to many', variable: 'g5',
    roles: [
      ['"One."', 0, 'caption'],
      ['"30,000 at once."', 1, 'caption'],
      ['"Agents at work inside Anthropic, August 2026"', 1, 'source'],
      ["`10,000 of them, 88 hours:\nNavier\\u2013Stokes.`", 2, 'caption'],
      ['"OpenAI says it settles the Millennium Prize problem. September 2026"', 2, 'source'],
      ["`17 million lines of proof:\nRiemann.`", 2, 'secondary'],
      ['"Claude with Levent Alp\\xF6ge. Proof certified in Lean, November 2026"', 2, 'secondarySource'],
      ["`Now a million of them,\nfifty times your speed.`", 3, 'caption'],
      ['"illustration"', 3, 'source', 'Illustration'],
    ],
  },
  dominoes: {
    beats: 3, title: 'A chain of changes', variable: 'X5',
    roles: [
      ["`Say each AI builds\na successor\n1.5 times better.`", 0, 'caption'],
      ['"Thirty steps."', 2, 'caption'],
    ],
  },
  calendar: {
    beats: 4, title: 'A changing schedule', variable: 'ib',
    roles: [
      ['"Every day the same size."', 0, 'caption'],
      ["`Now size each day\nby how much happens in it.`", 1, 'caption'],
      ['"12 April: AI that beats the best human researchers"', 2, 'caption'],
      ['"1 July: superintelligence"', 2, 'secondary'],
      ["`One example run, AI Futures Project, November 2026.\nIts authors\\u2019 own medians are later.`", 2, 'source'],
      ['"Then a year fits in a day."', 3, 'caption'],
      ['"illustration"', 3, 'source', 'Illustration'],
    ],
  },
  lamp: {
    beats: 3, title: 'A wider view', variable: 'lb',
    roles: [
      ["`Intelligence is\nhow far you can see.`", 0, 'caption'],
      ['"You"', 'labels', 0],
      ['"Einstein"', 'labels', 1],
      ['"Everyone alive"', 1, 'caption'],
      ['"Superintelligence"', 2, 'caption'],
    ],
  },
  selectall: {
    beats: 3, title: 'The outward scale', variable: 'yb',
    roles: [
      ['"Then it gets hands."', 0, 'caption'],
      ["`Farming economies doubled every thousand years.\nOurs, every twenty.`", 0, 'secondary'],
      ['"Then every year."', 1, 'caption'],
      ['"Then every month."', 1, 'secondary'],
      ['"illustration"', 1, 'source', 'Illustration'],
      ["`We use one part\nin twenty trillion\nof the Sun.`", 2, 'secondary'],
      ['"Select all."', 2, 'caption'],
    ],
  },
  aim: {
    beats: 4, title: 'The direction matters', variable: 'Pb',
    roles: [
      ["`What does\nit want?`", 0, 'caption'],
      ["`Miss by\none degree.`", 1, 'caption'],
      ['"10 metres: 17 cm"', 'labels', 0, 'Near'],
      ['"The Moon: 6,700 km"', 'labels', 1, 'Moon'],
      ['"The nearest star: 4,700 times the distance to the Sun"', 'labels', 2, 'Far'],
      ['"There is no undo."', 3, 'caption'],
    ],
  },
  futures: {
    beats: 3, title: 'Two possible outcomes', variable: 'Bb',
    roles: [
      ['"Same power."', 0, 'caption'],
      ['"Different aim."', 0, 'secondary'],
      ["`The forecasters are\nasking for a pause.`", 1, 'caption'],
      ['"AI Futures Project, 10 November 2026"', 1, 'source'],
      ["`It is not\ndecided yet.`", 2, 'caption'],
    ],
  },
  pile: {
    beats: 2, title: 'The recap', variable: 'Gb',
    roles: [
      ['"You are here."', 0, 'caption'],
      ["`This is\nthe flat part.`", 1, 'caption'],
    ],
  },
};

export function originalSceneVariables() {
  return { office: '$3', loop: 'n5', questions: 'qb',
    ...Object.fromEntries(Object.entries(binding).map(([name, value]) => [name, value.variable])) };
}

export const referenceOnlyScenes = Object.fromEntries(Object.entries(binding)
  .filter(([, value]) => value.warning).map(([name, value]) => [name, value.warning]));

const fittedWidths = {
  boat: { '0:caption': 1640, '1:caption': 1640, '2:caption': 1640 },
  dominoes: { '0:caption': 1490, '2:caption': 1460 },
  lamp: {
    '0:caption': 1580, '1:caption': 1580, '2:caption': 1580,
    'labels:0': 420, 'labels:1': 420,
  },
  selectall: {
    '0:caption': 1420, '0:secondary': 1470, '1:caption': 835, '1:secondary': 835,
    '1:source': 835, '2:caption': 1075, '2:secondary': 1000,
  },
  futures: {
    '0:caption': 700, '0:secondary': 520, '1:caption': 845, '1:source': 845,
    '2:caption': 1380,
  },
  // Slots that used to clip long or translated captions at the frame edge.
  calendar: {
    '0:caption': 1500, '1:caption': 1500, '2:caption': [900, 'textMed'], '2:secondary': [900, 'textMed'],
    '2:source': [1700, 'text'], '3:caption': 1600,
  },
  aim: { '0:caption': 1640, '1:caption': 1640, '3:caption': 1700, 'labels:2': [1700, 'monoMed'] },
  pile: { '0:caption': 1640, '1:caption': 1640 },
};

// Rough advance width per character (in em) for the build-time fit warning.
const charEm = { display: 0.6, displayBold: 0.66, text: 0.5, textMed: 0.52, monoMed: 0.6 };
export function fitWarning(where, text, size, width, family = 'display') {
  const longest = Math.max(...String(text).split('\n').map(row => [...row].length));
  const px = size * Math.min(1, width / Math.max(1, longest * size * (charEm[family] ?? 0.6)));
  const minimum = family === 'display' || family === 'displayBold' ? 40 : 22;   // px on the 1920 x 1080 stage
  if (px < minimum) console.warn('Cinema Deck: ' + where + ' will render at about ' + Math.round(px) + ' px instead of ' +
    size + ' px. Shorten it or add a line break (\\n): ' + JSON.stringify(text));
}

const fitReferenceText = String.raw`
  let __cinemaReferenceMeasure;
  function __cinemaReferenceFit(text, size, width, family) {
    const ctx = __cinemaReferenceMeasure ||
      (__cinemaReferenceMeasure = document.createElement("canvas").getContext("2d"));
    ctx.font = Ln(family, size);
    const longest = Math.max(width, ...String(text).split("\n").map(row => ctx.measureText(row).width));
    return size * width / longest;
  }
`;

const textToken = String.raw`(?:"(?:[^"\\]|\\[\s\S])*"|` + '`(?:[^`\\\\]|\\\\[\\s\\S])*`' + ')';
const notesPattern = new RegExp(String.raw`notes:\[(?:\s*${textToken}(?:\s*,)?)*\s*\](?=,create\(i\)\{)`);
const bootHead = 'C3({createDeck:A3,scenes:[';

function literal(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function valueString(value, location, fallback = '') {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') throw new TypeError(location + ' must be text.');
  return value.trim() ? value : ' ';
}

function uniqueIndex(source, needle, what) {
  const start = source.indexOf(needle);
  if (start < 0 || source.indexOf(needle, start + needle.length) >= 0)
    throw new Error('Expected one reference source location for ' + what + '.');
  return start;
}

function replaceUnique(source, needle, replacement, what) {
  const point = uniqueIndex(source, needle, what);
  return source.slice(0, point) + replacement + source.slice(point + needle.length);
}

function sceneSource(html, id) {
  const marker = 'id:"' + id + '",title:';
  const point = uniqueIndex(html, marker, id);
  const next = order[order.indexOf(id) + 1];
  return { point, end: next ? uniqueIndex(html, 'id:"' + next + '",title:', next) : html.length, marker };
}

function matchScalarHeader(block, marker) {
  return block.slice(marker.length).match(new RegExp('^' + textToken + '(?=,enterWith:)'))?.[0];
}

function nativeValue(config, beat, role, fallback, id) {
  if (beat === 'labels') return valueString(config.labels?.[role], id + '.labels[' + role + ']', fallback);
  if (id === 'futures' && beat === 0 && role === 'caption')
    return valueString(config.beats[0].caption ?? config.labels?.[0], 'futures left label', fallback);
  if (id === 'futures' && beat === 0 && role === 'secondary')
    return valueString(config.beats[0].secondary ?? config.labels?.[1], 'futures right label', fallback);
  return valueString(config.beats[beat][role], id + '.beats[' + beat + '].' + role, fallback);
}

function sceneOverlay(variable, content) {
  if (content.every(item => !item.caption && !item.source)) return '';
  // The original 3D subject framing and native overlays stay in place. Add authored
  // copy only for a caption or source that has no native texture slot.
  return `
  {
    const scene = ${variable};
    const make = scene.create;
    const beats = ${literal(content)};
    scene.create = function(ctx) {
      const original = make.call(this, ctx);
      const overlay = ctx.overlay();
      const rows = beats.map(({caption,source}) => ({
        caption: caption ? ctx.text(caption, {x:120,y:86,size:62,font:"display",color:"#ffffff",leading:1.18,maxWidth:1440}) : null,
        source: source ? ctx.text(source, {x:120,y:1002,size:26,font:"text",color:"#fff3e2",maxWidth:1260}) : null
      }));
      const order = rows.flatMap(row => [row.caption,row.source].filter(Boolean));
      overlay.add(...order);
      const render = original.render;
      original.render = function(target,state) {
        const result = render.call(this,target,state);
        rows.forEach((row,index) => {
          const reveal = index === state.beat ? Math.min(1,(state.p[index]||0)*4) : 0;
          row.caption?.show(reveal, {style:"rise"});
          row.source?.show(reveal, {style:"fade"});
        });
        overlay.render(target);
        return result;
      };
      return original;
    };
  }`;
}

export function patchScenes(source, content) {
  if (!content?.scenes) return source;
  let html = source;
  const appended = [];
  let usesFit = false;
  for (const [id, config] of Object.entries(content.scenes)) {
    if (['office', 'loop', 'questions'].includes(id)) continue;
    if (!Object.hasOwn(binding, id)) throw new Error('Unknown reference scene ' + id + '.');
    const spec = binding[id];
    if (spec.warning) throw new Error(spec.warning);
    if (!config || !Array.isArray(config.beats) || config.beats.length !== spec.beats ||
      config.beats.some(beat => !beat || typeof beat !== 'object' || Array.isArray(beat)))
      throw new Error(id + ' needs exactly ' + spec.beats + ' authored beats.');

    if (config.labels !== undefined && !Array.isArray(config.labels))
      throw new Error(id + ' labels must be an array of text.');

    const {point,end,marker} = sceneSource(html,id);
    const block = html.slice(point,end);
    const header = matchScalarHeader(block, marker);
    const originalNotes = block.match(notesPattern)?.[0];
    if (!header || !originalNotes) throw new Error('Reference metadata changed for ' + id + '.');

    const edits = [];
    const add = (needle, value, what) => {
      const start = uniqueIndex(block, needle, id + ' ' + what);
      edits.push({start, end: start + needle.length, value});
    };
    const titlePrefix = marker + header;
    add(titlePrefix, marker + literal(valueString(config.title, id + '.title', spec.title)), 'title');
    add(originalNotes, 'notes:' + literal(config.beats.map((beat, index) =>
      valueString(beat.notes, id + '.beats[' + index + '].notes', '').trim())), 'notes');

    for (const [token, beat, role, fallback = ' '] of spec.roles) {
      const phrase = literal(nativeValue(config, beat, role, fallback, id));
      const maxWidth = fittedWidths[id]?.[beat + ':' + role];
      if (!maxWidth) {
        add(token, phrase, role + ' ' + beat);
        continue;
      }
      const position = uniqueIndex(block, token, id + ' ' + role + ' ' + beat);
      const options = block.slice(position + token.length).match(/^(,\{(?:x:-?\d+,y:-?\d+,)?size:)(\d+)/);
      if (!options) throw new Error('Reference text layout changed for ' + id + '.');
      const [match,prefix,size] = options;
      const [width, fontName] = Array.isArray(maxWidth) ? maxWidth
        : [maxWidth, role === 'source' ? 'text' : beat === 'labels' ? 'textMed' : 'display'];
      fitWarning(id + ' ' + (beat === 'labels' ? 'label ' + (role + 1) : 'beat ' + (beat + 1) + ' ' + role),
        nativeValue(config, beat, role, fallback, id), +size, width, fontName);
      add(token + match, phrase + prefix + '__cinemaReferenceFit(' + phrase + ',' + size + ',' +
        width + ',' + literal(fontName) + ')', role + ' layout ' + beat);
      usesFit = true;
    }

    const beatHeader = block.match(/beats:\[(.*?)\](?=,notes:)/s)?.[0];
    if (config.beats.some(beat => beat.page != null)) {
      if (!beatHeader) throw new Error('Reference beat metadata changed for ' + id + '.');
      let i = 0;
      const newBeatHeader = beatHeader.replace(/\{[^{}]+\}/g, record => {
        const page = config.beats[i++].page;
        if (page === undefined || page === null) return record;
        if (typeof page !== 'string' && !Number.isFinite(page))
          throw new Error(id + ' page labels must be text or finite numbers.');
        return replaceUnique(record, record.match(/page:"(?:[^"\\]|\\[\s\S])*"/)?.[0] || 'page:<missing>',
          'page:' + literal(String(page)), id + ' page');
      });
      if (i !== spec.beats) throw new Error('Unexpected original beat count for ' + id + '.');
      add(beatHeader, newBeatHeader, 'beat labels');
    }

    if (id === 'dominoes' && config.measurementLabels !== undefined) {
      if (!Array.isArray(config.measurementLabels) || config.measurementLabels.length !== 4)
        throw new Error('dominoes.measurementLabels needs four entries.');
      const labels = config.measurementLabels.map((value, index) => valueString(value, 'dominoes.measurementLabels[' + index + ']', ' '));
      for (const [index, token] of ['"1 cm"', '"38 cm"', '"22 m"', '"1.3 km"'].entries())
        add(token, literal(labels[index]), 'measurement ' + index);
    }
    if (id === 'calendar') {
      const label = literal(valueString(config.header, 'calendar.header', 'Plan'));
      add('k=L("2027",', 'k=L(' + label + ',', 'calendar heading');
      html = replaceUnique(html, 'e.fillText("2027",980,1302);let a=e.measureText("2027").width',
        'e.fillText(' + label + ',980,1302);let a=e.measureText(' + label + ').width', 'calendar texture heading');
    }
    if (id === 'futures') {
      add('vt.param("hum",Ct(T*.55))', 'vt.param("hum",Ct(T*.55)),vt.param("mix",1-T)', 'divider-controlled stereo mix');
    }
    if (id === 'pile' && config.showDate === false) {
      add('A.set(`${j.getDate()} ${e6[j.getMonth()]} ${j.getFullYear()}`)', 'A.set(" ")', 'live date');
    }
    if (id === 'swarm') {
      const counterRate = config.counter?.rate ?? 1;
      if (!Number.isFinite(counterRate) || counterRate <= 0 || counterRate > 1e6)
        throw new Error('swarm.counter.rate must be positive and at most 1,000,000.');
      add('Math.max(0,q.since(3)-B)*KA', 'Math.max(0,q.since(3)-B)*' + counterRate, 'live counter rate');
      html = replaceUnique(html, '"Since this slide opened they have thought for"',
        literal(valueString(config.counter?.label,'swarm.counter.label','Illustrative total since this beat began')), 'swarm live counter label');
      html = replaceUnique(html, 'i.text("years.",{x:t+600', 'i.text(' +
        literal(valueString(config.counter?.unit,'swarm.counter.unit','units')) + ',{x:t+600', 'swarm live counter units');
    }

    let changed = block;
    let boundary = block.length;
    for (const edit of edits.sort((a,b) => b.start-a.start)) {
      if (edit.end > boundary) throw new Error('Overlapping reference bindings for ' + id + '.');
      changed = changed.slice(0, edit.start) + edit.value + changed.slice(edit.end);
      boundary = edit.start;
    }
    const current = sceneSource(html,id);
    if (html.slice(current.point,current.end) !== block) throw new Error('Reference scene moved while patching ' + id + '.');
    html = html.slice(0,current.point) + changed + html.slice(current.end);
    appended.push(sceneOverlay(spec.variable, config.beats.map((beat, index) => {
      const used = new Set(spec.roles.filter(([, i]) => i === index).map(([, , role]) => role));
      return {
        caption: !used.has('caption') && valueString(beat.caption, id + '.beats[' + index + '].caption', '').trim(),
        source: !used.has('source') && valueString(beat.source, id + '.beats[' + index + '].source', '').trim(),
      };
    })));
  }
  // The fit helper is always present: tower.mjs and new scenes may call it too.
  const point = uniqueIndex(html,bootHead,'deck bootstrap');
  html = html.slice(0,point) + fitReferenceText + appended.join('') + '\n' + html.slice(point);
  return html;
}
