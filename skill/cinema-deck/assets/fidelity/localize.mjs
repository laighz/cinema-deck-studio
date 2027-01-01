// Topic-neutral page numbers and locale-aware fixed words for the reference renderer.
// The reference counts its pages along its own story (Fibonacci, powers of ten, infinity).
// pages: "count" (default) numbers every beat in order; "reference" keeps the original labels.

const UI = {
  en: { edit: 'Edit', undo: 'Undo', cut: 'Cut', copy: 'Copy', paste: 'Paste', selectAll: 'Select All' },
  de: { edit: 'Bearbeiten', undo: 'Rückgängig', cut: 'Ausschneiden', copy: 'Kopieren', paste: 'Einfügen', selectAll: 'Alles auswählen' },
  fr: { edit: 'Édition', undo: 'Annuler', cut: 'Couper', copy: 'Copier', paste: 'Coller', selectAll: 'Tout sélectionner' },
  es: { edit: 'Edición', undo: 'Deshacer', cut: 'Cortar', copy: 'Copiar', paste: 'Pegar', selectAll: 'Seleccionar todo' },
  it: { edit: 'Modifica', undo: 'Annulla', cut: 'Taglia', copy: 'Copia', paste: 'Incolla', selectAll: 'Seleziona tutto' },
};

const literal = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');

function once(source, needle, replacement, what) {
  const at = source.indexOf(needle);
  if (at < 0 || source.indexOf(needle, at + needle.length) >= 0) throw new Error('Expected one reference source location for ' + what + '.');
  return source.slice(0, at) + replacement + source.slice(at + needle.length);
}

export function pageMode(content) {
  const mode = content.pages ?? 'count';
  if (!['count', 'none', 'reference'].includes(mode)) throw new Error('Set pages to "count", "none" or "reference".');
  return mode;
}

// Fill missing page labels with a running count, or empty all of them ("none": for blind pairs of pictures). The opener's montage shows 1–12 by itself,
// and the closing slide keeps its "1" (the talk returns to the start).
export function countPages(content, input) {
  const mode = pageMode(content); if (mode === 'reference') return content;
  let n = 0;
  const scenes = { ...content.scenes };
  for (const id of content.sequence) {
    if (id === 'office') { n = 12; continue; }
    if (id === 'questions') continue;
    const scene = scenes[id];
    const beats = scene.beats.map((beat, i) => {
      n += 1;
      const authored = input.scenes?.[id]?.beats?.[i]?.page;
      if (mode === 'none') return { ...beat, page: '' };
      return authored !== undefined && authored !== null ? { ...beat, page: String(authored) } : { ...beat, page: String(n) };
    });
    scenes[id] = { ...scene, beats };
  }
  return { ...content, scenes };
}

// Write page labels into reference scene definitions (custom scenes take them from their config).
export function patchPages(html, content, referenceIds) {
  if (pageMode(content) === 'reference') return html;
  // the corner starts with a "1" and only changes when the new label differs from the last one, which starts empty
  if (pageMode(content) === 'none') html = once(html, 'G.add(B);let ot="",', 'G.add(B);let ot=null,', 'first page label');
  for (const id of content.sequence) {
    if (!referenceIds.has(id) || id === 'office' || id === 'questions') continue;
    const marker = 'id:"' + id + '",title:';
    const start = html.indexOf(marker);
    if (start < 0 || html.indexOf(marker, start + marker.length) >= 0) throw new Error('Expected one reference definition for ' + id + '.');
    const open = html.indexOf('beats:[', start);
    const close = html.indexOf('],notes:', open);
    if (open < 0 || close < 0 || close - open > 2000) throw new Error('Reference beat metadata changed for ' + id + '.');
    const header = html.slice(open, close);
    let i = 0;
    const labels = content.scenes[id].beats.map(beat => String(beat.page));
    const patched = header.replace(/\{[^{}]+\}/g, record => {
      const page = literal(labels[i++] ?? '');
      return /page:"(?:[^"\\]|\\[\s\S])*"/.test(record)
        ? record.replace(/page:"(?:[^"\\]|\\[\s\S])*"/, () => 'page:' + page)
        : record.slice(0, -1) + ',page:' + page + '}';
    });
    if (i !== labels.length) throw new Error('Unexpected original beat count for ' + id + '.');
    html = html.slice(0, open) + patched + html.slice(close);
  }
  return html;
}

// Month names, the live date and the Edit menu follow the deck's locale. "ui" overrides any word.
export function patchLocale(html, content) {
  const locale = content.locale || 'en';
  const base = UI[locale.toLowerCase().split('-')[0]] || UI.en;
  if (content.ui !== undefined && (!content.ui || typeof content.ui !== 'object' || Array.isArray(content.ui))) throw new Error('Use an object for ui.');
  for (const [key, value] of Object.entries(content.ui || {})) {
    if (!Object.hasOwn(UI.en, key)) throw new Error('Unknown ui word ' + key + '. Use ' + Object.keys(UI.en).join(', ') + '.');
    if (typeof value !== 'string' || !value.trim()) throw new Error('Use text for ui.' + key + '.');
  }
  const ui = { ...base, ...(content.ui || {}) };
  const months = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2021, m, 15))));
  const english = '["January","February","March","April","May","June","July","August","September","October","November","December"]';
  html = once(html, 'uR=' + english, 'uR=' + literal(months), 'calendar month names');
  html = once(html, 'e6=' + english, 'e6=' + literal(months), 'recap month names');
  const date = 'A.set(`${j.getDate()} ${e6[j.getMonth()]} ${j.getFullYear()}`)';
  if (html.includes(date)) html = once(html, date, 'A.set(new Intl.DateTimeFormat(' + literal(locale) + ',{day:"numeric",month:"long",year:"numeric"}).format(j))', 'live date');
  html = once(html, 'x=p("Edit",', 'x=p(' + literal(ui.edit) + ',', 'edit menu title');
  html = once(html, '["Undo","Cut","Copy","Paste","Select All"]', literal([ui.undo, ui.cut, ui.copy, ui.paste, ui.selectAll]), 'edit menu items');
  return html;
}

// The reference talk's own chart data and headings, renamed to neutral keys so no trace of its
// subject ends up in a topic deck. Keys stay consistent, so every lookup still works.
// "o1" and "o3" stay: the bundle reads them as properties (ws.o3), and they carry no readable subject.
const MODELS = ['GPT-2', 'GPT-3', 'GPT-3.5', 'GPT-4', 'GPT-4o', 'Claude 3.5 Sonnet', 'Claude 3.7 Sonnet', 'GPT-5',
  'Opus 4.5', 'GPT-5.2', 'Opus 4.6', 'Mythos Preview', 'GPT-6 Astra'];
const LABELS = ['GPT-4, 4 minutes', 'o3, 2 hours', 'Opus 4.5, 4.9 hours', 'Opus 4.6, 12 hours', 'Mythos Preview, 17 hours', 'GPT-6 Astra, 40 hours'];
const HEADINGS = ['How long a task AI can finish on its own', 'METR, 50% success, linear scale'];

export function scrubReference(html) {
  for (const label of LABELS) html = html.split('label:' + JSON.stringify(label)).join('label:" "');
  MODELS.forEach((name, i) => { html = html.split(JSON.stringify(name)).join(JSON.stringify('p' + (i + 1))); });
  for (const heading of HEADINGS) html = html.split(JSON.stringify(heading)).join('" "');
  return html;
}

// Words from the reference talk that should never appear in a topic deck unless the author wrote them.
const TRACES = ['Anthropic', 'Claude', 'METR', 'OpenAI', 'Navier', 'Riemann', 'uperintelligence', 'AI Futures', 'Einstein',
  'GPT-', 'Mythos', 'Alp\\xF6ge', 'Levent', 'forecasters'];
export function reportTraces(html, input) {
  const authored = JSON.stringify(input);
  const plain = html.replace(/data:[a-z/]+;base64,[A-Za-z0-9+/=]+/g, '');
  const found = TRACES.filter(word => plain.includes(word) && !authored.includes(word.replace('\\xF6', 'ö')));
  if (found.length) console.warn('Cinema Deck: reference text still in the file: ' + found.join(', ') + '.');
  return found;
}

// captionShadow above 0 gives light text a dark rim. Off by default: the kit darkens the picture behind the words (kit.captions, scrim), and on top of that the rim
// only looked like a default text effect. Seven scenes measured without it: the weakest line stands at 3.7 : 1.
const TEXT_END = 'a*=vF.x*uAlpha; vec3 c=vC.rgb; if(uLinear>.5) c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); c*=uGain; o=vec4(c*a,a*vC.a); }';
export function patchCaptionShadow(html, content) {
  const k = content.captionShadow ?? 0;
  if (!Number.isFinite(k) || k < 0 || k > 1) throw new Error('Set captionShadow between 0 and 1.');
  if (k === 0) return html;
  return once(html, TEXT_END, 'a*=vF.x*uAlpha; vec3 c=vC.rgb; float lum=dot(c,vec3(.2126,.7152,.0722)), sh=0.;' +
    ' if(lum>.6&&uLinear<.5){ float w=0.; for(int i=0;i<16;i++){ float f=(float(i)+.5)/16.; float t=float(i)*2.399963;' +
    ' float g=exp(-1.6*f); sh+=g*s(vUv-vec2(0.,2.*uPpu)*uPx+vec2(cos(t),sin(t))*sqrt(f)*8.*uPpu*uPx); w+=g; }' +
    ' sh=smoothstep(0.,.55,sh/w)*' + k.toFixed(3) + '*vF.x*uAlpha*smoothstep(.6,.8,lum); }' +
    ' if(uLinear>.5) c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); c*=uGain; float A=a*vC.a; o=vec4(c*a,A+sh*(1.-A)); }',
    'caption text shader');
}
