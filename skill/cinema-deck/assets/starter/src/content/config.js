export const templates = {
  office:    { beats: [0.6, 4.2, 23], transition: 'fade' },
  tower:     { beats: [4, 5, 6, 8], transition: 'portal-in' },
  boat:      { beats: [4, 7, 7], transition: 'fold' },
  loop:      { beats: [4, 4, 5, 7], transition: 'wash' },
  swarm:     { beats: [5, 6, 6, 7], transition: 'portal-in' },
  dominoes:  { beats: [4, 10, 5], transition: 'flaps' },
  calendar:  { beats: [4, 6, 6, 5], transition: 'slam' },
  lamp:      { beats: [5, 7, 8], transition: 'portal-out' },
  selectall: { beats: [4, 6, 7], transition: 'daybreak' },
  aim:       { beats: [4, 5, 9, 5], transition: 'line' },
  futures:   { beats: [5, 5, 6], transition: 'tear' },
  pile:      { beats: [8, 7], transition: 'portal-in' },
  questions: { beats: [0.6, 4, 12], transition: 'portal-out' },
};

export const transitionNames = ['fade', 'portal-in', 'portal-out', 'fold', 'wash',
  'flaps', 'slam', 'daybreak', 'line', 'tear'];

const defaultTheme = { ink: '#f5ead7', dark: '#152832', light: '#fff2db',
  accent: '#ee9a73', accent2: '#76d1c2', blue: '#85a9fc' };

function fail(path, message) {
  throw new Error(path + ' ' + message);
}

function str(value, path, fallback) {
  if (value == null && fallback !== undefined) return fallback;
  if (typeof value !== 'string' || !value.trim()) fail(path, 'must be non-empty text.');
  return value.trim();
}

function number(value, fallback, min, max, path) {
  if (value == null) return fallback;
  if (!Number.isFinite(value) || value < min || value > max) {
    fail(path, 'must be a number between ' + min + ' and ' + max + '.');
  }
  return value;
}

function record(value, path) {
  if (value == null) return {};
  if (typeof value !== 'object' || Array.isArray(value)) fail(path, 'must be an object.');
  return value;
}

function list(value, path, fallback = []) {
  if (value == null) return fallback;
  if (!Array.isArray(value)) fail(path, 'must be an array.');
  return value;
}

function chart(raw) {
  if (raw == null) return null;
  const input = record(raw, 'chart');
  const pts = list(input.points, 'chart.points').map((point, index) => {
    const path = 'chart.points[' + index + ']';
    const p = record(point, path);
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) ||
        Math.abs(p.x) > 1e100 || Math.abs(p.y) > 1e100) fail(path, 'needs finite numeric x and y within the supported range.');
    return { x: p.x, y: p.y, label: str(p.label, path + '.label', '') };
  });
  if (pts.length < 2 || pts.length > 120) fail('chart.points', 'requires 2 to 120 points.');
  if (pts.some((p, i) => i && p.x <= pts[i - 1].x)) fail('chart.points', 'must be in strictly ascending x order.');
  const tickStep = Math.max(1, Math.ceil(pts.length / 7));
  return {
    title: str(input.title, 'chart.title'),
    sub: str(input.source, 'chart.source'),
    officeTitle: str(input.officeTitle, 'chart.officeTitle', 'Overview'),
    pts,
    labels: pts.filter((_, index) => index % tickStep === 0 || index === pts.length - 1).map(p => p.x),
  };
}

export function normalizeDeck(raw) {
  const input = record(raw, 'deck');
  const title = str(input.title, 'title');
  const locale = str(input.locale, 'locale', 'en');
  try { new Intl.NumberFormat(locale); } catch { fail('locale', 'must be a valid language tag.'); }
  const theme = { ...defaultTheme, ...record(input.theme, 'theme') };
  for (const [key, color] of Object.entries(theme)) {
    if (typeof color !== 'string' || !/^#[\da-f]{6}$/i.test(color)) fail('theme.' + key, 'must be a six-digit hex color.');
  }
  const ids = new Set();
  let position = 0;
  const scenes = list(input.scenes, 'scenes').map((value, index) => {
    const path = 'scenes[' + index + ']';
    const s = record(value, path);
    const kind = s.kind;
    if (!Object.hasOwn(templates, kind)) fail(path + '.kind', 'must be a known scene template.');
    const template = templates[kind];
    const id = str(s.id, path + '.id', kind);
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) || /-\d+$/.test(id) || ids.has(id)) {
      fail(path + '.id', 'must be unique, lower-case and must not end with a numeric suffix after a hyphen.');
    }
    ids.add(id);
    const enterWith = str(s.transition, path + '.transition', template.transition);
    if (!transitionNames.includes(enterWith)) fail(path + '.transition', 'must be a known transition.');
    const entries = list(s.beats, path + '.beats');
    if (entries.length !== template.beats.length) fail(path + '.beats', 'requires ' + template.beats.length + ' beats.');
    const beats = entries.map((value, i) => {
      const pathOfBeat = path + '.beats[' + i + ']';
      const beat = record(value, pathOfBeat);
      position++;
      return {
        dur: number(beat.seconds, template.beats[i], .3, 180, pathOfBeat + '.seconds'),
        hold: number(beat.hold, 4, 0, 180, pathOfBeat + '.hold'),
        delay: number(beat.delay, i === 0 && index > 0 ? 0.35 : 0, 0, 30, pathOfBeat + '.delay'),
        page: beat.page != null ? String(beat.page) : kind === 'questions' ? '1' : String(position),
        caption: str(beat.caption, pathOfBeat + '.caption', ''),
        source: str(beat.source, pathOfBeat + '.source', ''),
        notes: str(beat.notes, pathOfBeat + '.notes', ''),
      };
    });
    return {
      kind, id, enterWith, beats, locale, theme,
      title: str(s.title, path + '.title', title),
      options: { ...record(s.options, path + '.options') },
    };
  });
  if (!scenes.length || scenes.length > 32) fail('scenes', 'requires 1 to 32 entries.');
  const opening = record(input.opening, 'opening');
  const agenda = list(opening.agenda, 'opening.agenda',
    scenes.filter(s => s.kind !== 'office' && s.kind !== 'questions').slice(0, 4).map(s => s.title))
    .slice(0, 5).map((item, i) => str(item, 'opening.agenda[' + i + ']'));
  return {
    title, locale, chart: chart(input.chart), theme, scenes,
    sound: number(input.sound, 0.68, 0, 1, 'sound'),
    direction: /^(ar|fa|he|ur|ps|dv|yi)(-|$)/i.test(locale) ? 'rtl' : 'ltr',
    opening: {
      agenda, subtitle: str(opening.subtitle, 'opening.subtitle', 'An overview'),
      agendaTitle: str(opening.agendaTitle, 'opening.agendaTitle', 'Agenda'),
      montageWord: str(opening.montageWord, 'opening.montageWord', title.split(/\s+/)[0]),
      critique: str(opening.critique, 'opening.critique', 'This slide needs work.'),
      repair: str(opening.repair, 'opening.repair', 'Let’s look closer.'),
      thesis: str(opening.thesis, 'opening.thesis', title),
    },
  };
}
