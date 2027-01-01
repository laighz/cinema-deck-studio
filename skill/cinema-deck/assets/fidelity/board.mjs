// Storyboard check: every slide needs its own picture and a reason why it follows the one before.
// The method and the format of the "board" block are in references/storyboard.md.

import { bodyOf, checkScripts } from './script.mjs';

const LINKS = ['but', 'so', 'therefore', 'because'];
const MADE = ['paper', 'terrain', 'water', 'sky', 'light', 'type', 'print', 'line', 'crowd', 'rock', 'ice', 'cloud', 'world'];
// How a scene is rendered. The choice follows from the claim (references/storyboard.md, step 7).
// techniques in scenes/worlds (references/worlds.md)
const WORLDS = ['traced', 'coins', 'scales', 'snowball', 'stamps', 'lanterns', 'planet', 'valleys', 'word', 'recap', 'page', 'homes'];
const HOW = ['traced', 'scanned', 'landscape', 'simulated', 'crowd', 'paper', 'print', 'type'];
// Flat scenes. Flat is only what is flat in reality: paper, a map, a poster, type, a chart (references/flat.md)
const FLAT = ['print', 'type'];
const TABLE = /\b(table(?:top)?|desk|nightstand|night ?stand|workbench|bench|countertop|counter|shelf|sideboard|tray)s?\b/i;
const FAR = /\b(land|landscapes?|valleys?|mountains?|hills?|fields?|forests?|city|cities|towns?|harbou?rs?|coasts?|sea|oceans?|lakes?|rivers?|deserts?|planets?|earth|moon|sun|stars?|space|sky|horizon|aerial|atoms?|cells?|molecules?|bacteri\w*|grains?|microscop\w*|crystals?|under ?water|seabed|glaciers?|icebergs?|runways?|airports?|streets?)\b/i;
// Where a scene stands: under an open sky, or so far inside a thing that the walls are gone
const OPEN = /\b(landscapes?|valleys?|mountains?|hills?|fields?|farm ?land|meadows?|forests?|woods|city|cities|towns?|villages?|harbou?rs?|coasts?|shores?|beach\w*|sea|oceans?|lakes?|rivers?|deserts?|planets?|earth|moon|space|sky|horizon|aerial|streets?|roads?|bridges?|glaciers?|icebergs?|runways?|aprons?|outdoors|atoms?|cells?|molecules?|bacteri\w*|inside the (?!(?:same |old )?(?:room|house|hall|office|shop|kitchen|school|club\w*)\b)\w+)\b/i;
// The last slide of every other talk
const LISTED = /\b(?:(?:check)?lists?(?! to)|bullets?|bullet points?|agenda)\b/i;
const DIM = /\b(night\w*|midnight|dusk|dawn|before sunrise|evening|dark\w*|dim(?:ly)?|unlit|black|moonl\w+|starl\w+|candle\w*|lamplight|cellar|tunnel|deep sea)\b/i;
const STOP = new Set(('a an the of on in at to and or with from by for into onto over under out up down off it its is are was be that this these those one two three four same other next then as he she they their his her which who what ' +
  'than no not has have all only still more most very between through against along around behind beside near left right small large big long short new old first last where while when until each every').split(' '));
// Words that belong to presentations and stock pictures, not to a topic
const GENERIC = /\b(bars?|bar chart|columns?|pie chart|charts?|graphs?|infographics?|diagrams?|cubes?|spheres?|plinths?|pedestals?|podiums?|icons?|networks?|nodes?|particles?|data points?|hologra\w*|futuristic|abstract|digital world|glowing (?:lines|orbs?|globe|nodes?)|floating (?:shapes|objects|text)|light ?bulbs?|puzzle pieces?|gears? turning|rocket|handshake)\b/gi;
// An amount shown as many small equal things in rows. The eye reads 24 and 36 of them as the same picture.
const COUNTED = /\b(?:\d{2,}|ten|eleven|twelve|sixteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundreds?|dozens?)(?:[\s-]+(?:and|of|a|one|two|three|four|five|six|seven|eight|nine|small|little|large|big|empty|equal|round|red|blue|green|yellow|black|white|grey|gray|coloured|colored|school|printed))*[\s-]+(?:heads?|dots?|figures?|people|persons?|children|kids|students?|pupils?|faces?|squares?|circles?|outlines?|silhouettes?|marks?|houses?|suitcases?|bags?|seats?|tiles?)\b|\b(?:grids?|rows?) of (?:\w+ ){0,3}(?:heads?|dots?|figures?|people|children|squares?|circles?|outlines?|silhouettes?)\b/i;
// A bar chart under another name: "a post of water", "ten pegs on a lawn"
const POSTS = /\b(?:posts?|pillars?|poles?|pegs?|rods?|cylinders?|slabs?|tubes?|bars?|columns?|prisms?)\s+(?:made\s+)?of\s+(?!the\b|a\b|an\b)[a-z]+|\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundreds?|dozens?)\s+(?:\w+\s+)?(?:posts|pillars|pegs|rods|cylinders|slabs|columns|prisms)\b/i;
// The cut "wash" is a breaking wave with foam
const SURF = /\b(seas?|oceans?|coasts?\w*|beach\w*|shores?\w*|surf\w*|waves?|tides?|tidal|harbou?rs?|ships?|boats?|islands?|floods?\w*|storms?|swim\w*|forg[eo]t\w*|memor\w+)\b/i;
// What the other cuts bring into the picture, and what has to be there so that it belongs: [the words, where they are looked for, what is said when they are missing]
const CUTS = {
  flaps: [/\b(boards?|timetables?|departures?|arrivals?|calendars?|schedules?|price(?: list)?s?|tiles?|cards?|pages?|ledgers?|displays?|drawers?|forms?|records?|entries|registers?)\b/i, 'both', 'white flaps with lines of text cover the frame, and neither slide has a board, a calendar or pages that turn'],
  slam: [/\b(falls?|fell|falling|drops?|lands?|hits?|slams?|str(?:ikes?|uck)|breaks?|broken?|cracks?\w*|snaps?|shatter\w*|crash\w*|stamp\w*|bangs?|collapse\w*|hammer\w*|blows?|bursts?|splinters?)\b/i, 'edge', 'a blank sheet covers the picture and takes a blow, and nothing falls, hits or breaks on either side of the cut'],
  line: [/\b(lines?|horizon|wires?|cables?|ropes?|threads?|rivers?|roads?|edges?|cracks?|pulse|beams?|rails?|tracks?|strings?|borders?|fuse|seams?|coast(?:line)?|waterline|filament)\b/i, 'edge', 'the picture closes to a glowing line and opens again, and neither the last frame nor the first one has a line in it'],
  tear: [/\b(papers?|sheets?|posters?|photo\w*|prints?|printed|maps?|pages?|letters?|newspapers?|tickets?|wallpapers?|canvas|screens?|contracts?|covers?|pictures? on)\b/i, 'before', 'the last picture rips like a poster, and it was a place, not a sheet of paper'],
};
// What a camera, a lens or a film does by itself
const FILMED = /\b(photograph(?:s|ed|ing)?|exposures?|time-?\s?lapse|slow[ -]motion|drone|helicopter|zoom(?:s|ed)? (?:lens|in|out)|tele(?:photo)? lens|macro (?:lens|shot)|x-?ray (?:photo|picture)|satellite (?:photo|picture|image))\b/i;
const CAMERA = /^(the )?(camera|shot|view|we)\b|\b(camera (?:moves|pans|orbits|pushes|pulls|flies|circles|zooms))\b/i;

const LOOKS = /\b(smooth\w*|elegant\w*|seamless\w*|dynamic\w*|stylish\w*|cinematic\w*|variety|looks? (?:good|nice|cool|great)|transitions?|flows?)\b/i;   // said of any cut, so of none
const text = v => typeof v === 'string' ? v.trim() : '';
const stem = w => w.toLowerCase().replace(/(?<=\w{2})ies$/, 'y').replace(/(?<=\w{3})(?:ing|ed)$|(?<=[xz]|[sc]h|ss)es$|(?<=\w{2}[^s])s$/, '').replace(/(?<=\w{2})e$/, '');   // shoes = shoe, closed = close; red stays red
const bag = s => new Set((text(s).toLowerCase().match(/[a-z0-9äöüß]+/gi) || []).filter(w => (w.length > 2 || /\d/.test(w)) && !STOP.has(w)).map(stem));
const words = s => [...new Map((text(s).toLowerCase().match(/[a-z0-9äöüß]+/gi) || []).filter(w => (w.length > 2 || /\d/.test(w)) && !STOP.has(w)).map(w => [stem(w), w])).values()];
const share = (a, b) => { const A = bag(a), B = bag(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.min(A.size, B.size); };
const pictures = b => [text(b?.hero?.what), text(b?.world), ...(b?.beats || []).flatMap(x => [text(x.frame), text(x.change)])].join(' ');

/** models: scene id -> model names the scene really loads (null when unknown). read: gives script/<id>.md or null; without it the scripts are not checked. Scenes without a module (original reference scenes) only warn. */
export function checkBoard(content, { models = null, read = null } = {}) {
  const errors = [], warnings = [], board = content.board || {}, seq = content.sequence, custom = id => !!content.scenes[id]?.module;
  if (!content.board) { if (seq.some(custom)) errors.push('board: missing. Write the storyboard first: one entry per scene with claim, hero, world, link and beats (references/storyboard.md).'); return { errors, warnings }; }
  for (const id of Object.keys(board)) if (id !== 'running' && !seq.includes(id)) warnings.push('board.' + id + ': there is no scene with this id in the sequence.');
  const facts = new Set((content.facts || []).map(f => f.id));

  seq.forEach((id, i) => {
    const b = board[id], at = 'board.' + id, say = custom(id) ? errors : warnings, need = (key, why) => { if (!text(b[key])) say.push(at + '.' + key + ': missing. ' + why); };
    if (!b) { say.push(at + ': missing. Every slide needs its own idea before it gets code.'); return; }
    need('claim', 'One sentence this slide proves.'); need('world', 'Where are we, at what time, in what light?');
    if (i < seq.length - 1) need('asks', 'What does the audience want to know after this slide? The next one has to answer it.');
    // the idea, written down before any tool was opened (ideas.mjs)
    if (custom(id) && !content.gallery) { const n = (text(b.shot).match(/\S+/g) || []).length;
      if (n < 20) errors.push(at + '.shot: ' + (n ? 'only ' + n + ' words. ' : 'missing. ') + 'Describe the scene in 35 to 45 words, only what is seen: the first picture, what happens, where it ends. Do it before you look at templates, worlds or models (references/storyboard.md#ideas-before-tools).');
      else if (share([...(b.beats || [])].map(x => text(x?.frame) + ' ' + text(x?.change)).join(' '), b.shot) < .3) warnings.push(at + '.beats: the frames hardly mention what the shot describes. The idea got lost on the way to the technique: change the technique, or write the shot you are really building.');
      if (n >= 20 && bag(b.over).size < 4) errors.push(at + '.over: which idea did this shot win against, and why? One sentence. A shot without a rival is the first idea, and the first idea is everybody\'s.'); }
    const hero = b.hero || {};
    if (!text(hero.what)) say.push(at + '.hero.what: missing. Which one thing does the slide show?');
    if (bag(hero.why).size < 4) say.push(at + '.hero.why: say why this thing behaves like the claim, with at least four words that carry meaning. "It illustrates the topic" is not a reason.');
    if (!text(hero.model) && !text(hero.made)) say.push(at + '.hero: name the library model ("model") or what the kit makes ("made": ' + MADE.join(', ') + ').');
    if (hero.made && !MADE.includes(hero.made)) say.push(at + '.hero.made: "' + hero.made + '" is an object. Objects come from the 3D library (models.mjs search). The kit only makes ' + MADE.join(', ') + '.');
    if (hero.model && models && custom(id) && !(models.get(id) || []).includes(hero.model)) say.push(at + '.hero.model: the scene does not load a model named "' + hero.model + '". Use the file name the scene loads: ' + ((models.get(id) || []).join(', ') || 'none so far, list the .glb in "assets"') + '.');
    // the way it is rendered
    const r = b.render || {};
    if (!HOW.includes(r.how)) say.push(at + '.render.how: one of ' + HOW.join(', ') + '. Choose it from what the claim does, not from habit.');
    if (bag(r.why).size < 4) say.push(at + '.render.why: say what this way of rendering shows that the others cannot, with at least four words that carry meaning.');
    if (r.world !== undefined && !WORLDS.includes(r.world)) say.push(at + '.render.world: one of ' + WORLDS.join(', ') + ', or leave it out for a world of your own (references/worlds.md).');
    if (FLAT.includes(r.how) && (hero.model || bodyOf(text(hero.what)))) say.push(at + '.render.how: "' + r.how + '" would draw "' + text(hero.what).slice(0, 60) + '" flat, and ' + (bodyOf(text(hero.what)) ? 'a ' + bodyOf(text(hero.what)).toLowerCase() + ' has' : 'a model has') + ' a body. Only what is flat in reality may be flat: paper, a map, a poster, type, a chart. Give the scene depth (references/flat.md#when-flat).');
    if (r.how === 'traced' && !r.world && text(hero.model)) warnings.push(at + '.render: a traced world is for things that grew, eroded or flow. "' + hero.model + '" is a thing. "how" describes the hero, not the place: write "scanned", also when the place behind it is computed with kit.world, or make the world the hero.');
    if (b.peak) { if (bag(b.unfilmable).size < 5) say.push(at + '.unfilmable: a peak scene shows a shot no camera could take. Describe it in one sentence.');
      if (FILMED.test(text(b.unfilmable))) warnings.push(at + '.unfilmable: "' + text(b.unfilmable).match(FILMED)[0] + '" is something a camera can do. Then the shot can be filmed. Go where no camera gets: inside the thing, into the past, to an amount nobody can pile up, to a size nobody has.');
      if (bag(r.effect).size < 4) say.push(at + '.render.effect: name the one expensive effect written only for this scene.'); }
    // beats
    const beats = content.scenes[id]?.beats || [], own = Array.isArray(b.beats) ? b.beats : [];
    if (own.length !== beats.length) say.push(at + '.beats: ' + own.length + ' in the storyboard, ' + beats.length + ' in the deck. One entry per beat.');
    own.forEach((x, k) => { const w = at + '.beats[' + (k + 1) + ']';
      if (bag(x?.frame).size < 4) say.push(w + '.frame: too short. Describe the end frame as a picture somebody could paint, in at least four words that name things. Counted so far: ' + (words(x?.frame).join(', ') || 'none') + ' (small words, sizes, colours of place like "left" and numbers up to four do not count).');
      if (bag(x?.change).size < 2) say.push(w + '.change: say what happens in the world during this beat, as subject and verb.');
      else if (CAMERA.test(text(x.change))) warnings.push(w + '.change: "' + text(x.change).slice(0, 60) + '" only moves the camera. What changes in the world?');
      if (x?.fact && facts.size && !facts.has(x.fact)) say.push(w + '.fact: "' + x.fact + '" is not in the ledger.'); });
    // where each picture is seen from: a scene that keeps one view is a still with changing words
    if (custom(id) && !content.gallery && own.length > 1) { const seen = own.map(x => text(x?.view));
      if (seen.some(v => !v)) warnings.push(at + '.beats: write into "view" from where and how near each end frame is seen ("low, a hand away", "from above, the whole field", "a new sheet"). Then compare them: at least one click per scene has to go somewhere else.');
      else if (seen.slice(1).every((v, k) => share(v, seen[k]) > .6)) warnings.push(at + '.beats: every view reads "' + seen[0] + '". The camera stands still for the whole scene. In the reference the picture changes by a quarter of its full range from beat to beat: go close, go up, turn round, or change the sheet.'); }
    // only this slide
    if (bag(b.onlyHere).size < 4) say.push(at + '.onlyHere: name the detail that would be wrong in any other talk, in at least four words that carry meaning.');
    else if (facts.size && !b.fact && !own.some(x => x?.fact)) warnings.push(at + '.fact: tie the detail in onlyHere to a ledger fact, or say in the notes that it is an illustration.');
    if (b.fact && facts.size && !facts.has(b.fact)) say.push(at + '.fact: "' + b.fact + '" is not in the ledger.');
    const stock = [...new Set((pictures(b).match(GENERIC) || []).map(w => w.toLowerCase()))];
    if (stock.length && !text(b.chartBecause)) warnings.push(at + ': "' + stock.join('", "') + '" comes from the world of presentations. Which real thing behaves like this claim? (If a chart is the event itself, say so in "chartBecause".)');
    if (!['print', 'type'].includes(r.how) && POSTS.test(pictures(b)) && !text(b.chartBecause)) warnings.push(at + ': "' + pictures(b).match(POSTS)[0] + '" is a bar chart that stands on the ground. Nobody has ever seen such a thing, so nobody feels its height. Show the amount where it really is: the water missing in a shaft the audience looks down into, the old waterline high up on the wall, the house that hangs over the hole. (If a chart is the event itself, say so in "chartBecause".)');
    // link to the slide before
    if (i > 0) { const before = board[seq[i - 1]], l = b.link || {};
      if (!LINKS.includes(text(l.word).toLowerCase())) say.push(at + '.link.word: one of ' + LINKS.join(', ') + '. If only "and then" fits, the two slides are a list.');
      if (bag(l.line).size < 3) say.push(at + '.link.line: one sentence that leads from the slide before to this one.');
      if (!text(l.carries)) say.push(at + '.link.carries: missing. Which object, shape or light is in the last frame before the cut and in the first one after it?');
      else for (const [side, from] of [['the slide before (' + seq[i - 1] + ')', before], ['this slide', b]]) if (from && share(l.carries, pictures(from)) < .5) say.push(at + '.link.carries: "' + l.carries + '" does not appear in the frames of ' + side + '. Missing there: ' + words(l.carries).filter(w => !bag(pictures(from)).has(stem(w))).join(', ') + '. Both slides have to name the same thing with the same word in a "frame", "change", "world" or "hero.what": show it there, or carry something else.');
      // why the picture is cut here and in this way: one sentence somebody can say aloud
      if (bag(l.why).size < 4) say.push(at + '.link.why: ' + (text(l.why) ? 'too short' : 'missing') + '. Say in one sentence why the picture changes here, and why with this cut. If you find no reason, change the cut or leave the two scenes as one.');
      else { if (LOOKS.test(l.why) && share(l.carries, l.why) < .5) say.push(at + '.link.why: "' + text(l.why).match(LOOKS)[0] + '" is a look and no reason. What does the room understand through the cut that it did not know before?');
        else if (text(l.carries) && share(l.carries, l.why) < .5) warnings.push(at + '.link.why does not mention "' + l.carries + '", which the cut carries. What becomes of it on the other side?');
        if (share(l.line, l.why) > .8) warnings.push(at + '.link.why repeats link.line. The line is what you say; the reason is what the cut does.'); }
      if (before) { const sameKind = ['medium', 'light', 'scale'].filter(k => text(b[k]) && text(b[k]).toLowerCase() === text(before[k]).toLowerCase());
        if (sameKind.length > 1) warnings.push(at + ': same ' + sameKind.join(' and ') + ' as the slide before. Neighbours should not look alike.'); }
      if (i > 2 && [i - 1, i - 2].every(j => board[seq[j]]?.link && text(board[seq[j]].link.word).toLowerCase() === text(l.word).toLowerCase())) warnings.push(at + '.link.word: "' + l.word + '" three times in a row. Where does the argument turn?');
    }
    for (const k of ['medium', 'light', 'scale']) if (!text(b[k])) warnings.push(at + '.' + k + ': missing, so neighbours cannot be compared.');
    for (let j = 0; j < i; j++) { const o = board[seq[j]]; if (o && share(b.world, o.world) > .6 && !text(b.returns)) warnings.push(at + '.world: reads like ' + seq[j] + '. If the talk returns there on purpose, say why in "returns".'); }
  });

  const told = seq.map(id => board[id]).filter(Boolean);
  const own = seq.filter(custom), peaks = own.filter(id => board[id]?.peak);
  if (own.length > 3 && !peaks.length) errors.push('board: no peak. One scene per deck gets the shot nobody could film ("peak": true, "unfilmable", "render.effect"). It belongs to the shock or the turn.');
  const used = own.map(id => board[id]?.render?.world).filter(Boolean), twice = used.find((w, i) => used.indexOf(w) !== i);
  if (twice) warnings.push('board: the world "' + twice + '" stands in two scenes. Give one of them another technique.');
  if (own.length > 3 && own.filter(id => board[id]?.render?.how === 'traced').length > own.length / 2) warnings.push('board: more than half of the scenes are traced worlds. Put scanned objects, a landscape or a crowd between them, or they cancel each other out.');
  const traced = own.filter(id => board[id]?.render?.how === 'traced'); if (traced.length > 3) errors.push('board: ' + traced.length + ' traced worlds (' + traced.join(', ') + '). Three per deck are the limit: the next one no longer surprises, and every one costs frames. Build the weakest from library objects, terrain or water.');
  if (peaks.length > 2) warnings.push('board: ' + peaks.length + ' peaks. If every scene is the peak, none is. Keep one or two.');
  // variety comes from light, place and scale, never from drawing a solid thing flat
  if (own.length > 3) for (const [k, what] of [['light', 'Another hour, another weather, a lamp instead of the sun'], ['scale', 'A hand, a room, a street, a country, a grain']]) { const kinds = new Set(own.map(id => text(board[id]?.[k]).toLowerCase()).filter(Boolean)); if (kinds.size && kinds.size < Math.min(4, Math.ceil(own.length * .6))) warnings.push('board: only ' + kinds.size + ' kind' + (kinds.size > 1 ? 's' : '') + ' of ' + k + ' in ' + own.length + ' scenes (' + [...kinds].join(', ') + '). The deck will look like one long scene. ' + what + '.'); }
  // the deck as a row of pictures
  const flat = id => FLAT.includes(board[id]?.render?.how); let run = [], level = [];
  for (const id of [...own, null]) { if (id && flat(id)) run.push(id); else { if (run.length > level.length) level = run; run = []; } }
  if (level.length > 2) warnings.push('board: ' + level.length + ' flat scenes in a row (' + level.join(', ') + '). Put a scene with depth between them.');
  const stands = b => TABLE.test([b?.hero?.what, b?.world].map(text).join(' ')) || (b?.beats || []).filter(x => TABLE.test(text(x.frame))).length > 1;   // a desk seen through a window is no tabletop scene
  const tables = own.filter(id => stands(board[id])); if (own.length > 3 && tables.length > Math.max(2, own.length / 3 | 0)) warnings.push('board: ' + tables.length + ' of ' + own.length + ' scenes are things on a table (' + tables.join(', ') + '). Seen in a row they are one picture. Let the thing stand where it is used, blow it up until it fills the frame, hang it, sink it, or go where its claim happens.');
  // rooms: nine of the thirteen reference scenes look into the distance
  const deep = own.filter(id => !flat(id)); if (own.length > 4 && deep.length > 1 && !deep.some(id => OPEN.test(text(board[id]?.world)))) warnings.push('board: every scene with depth is a room (' + deep.join(', ') + '). A wall behind the hero ends the picture; one after the other they look like one place. Take at least one claim outdoors or so far in that the walls are gone: the harbour behind the office, the city at night, the street, the inside of the thing (references/storyboard.md#one-place-without-walls).');
  for (const id of own) (board[id]?.beats || []).forEach((x, i) => { if (LISTED.test(text(x?.frame)) && !text(board[id].chartBecause)) warnings.push('board.' + id + '.beats[' + (i + 1) + ']: "' + text(x.frame).slice(0, 70) + '". A list is the slide this talk replaces, on whatever paper it is written. Let every point happen to a thing the audience knows by now (one key goes to one hook), and say the points in the notes.'); });
  // a printed sheet with a lamp on it is no dark room
  const dim = own.filter(id => !['print', 'type'].includes(board[id]?.render?.how) && DIM.test(text(board[id]?.world))); if (own.length > 3 && dim.length > own.length * .7) warnings.push('board: ' + dim.length + ' of ' + own.length + ' scenes are set in the dark (' + dim.join(', ') + '). Dark scenes hold best, but only beside bright ones. Which claim can stand on coloured paper, in snow, in low sun?');
  const counted = own.filter(id => ['print', 'type', 'paper'].includes(board[id]?.render?.how) && COUNTED.test((board[id].beats || []).map(x => text(x?.frame)).concat(text(board[id].hero?.what)).join(' . ')));
  if (counted.length) warnings.push('board: ' + counted.join(', ') + (counted.length > 1 ? ' show their' : ' shows its') + ' amount as many small equal things to count ("' + text((board[counted[0]].beats || []).map(x => text(x?.frame)).concat(text(board[counted[0]].hero?.what)).join(' . ').match(COUNTED)?.[0]) + '"). Rows of icons are a bar chart: 24 and 36 of a hundred look the same from the back row. ' + (counted.length > 1 ? 'Two of them in one talk are the same slide twice. ' : '') + 'Let the share be one thing that is cut, poured, folded, filled or missing (references/flat.md#amounts).');
  // cuts
  const later = seq.slice(1).filter(custom), hard = later.filter(id => (content.scenes[id].transition || 'fade') !== 'fade'), want = Math.floor(seq.length / 3); if (seq.length > 3 && later.length > 2 && hard.length < want) warnings.push('cuts: ' + (hard.length ? 'only ' + hard.length + ' of ' + later.length + ' cuts does something, the others' : 'all ' + later.length + ' cuts') + ' only dissolve. The storyboard hands something over at every link: let at least ' + want + ' of them happen on screen (we enter the window, the bill slams down, the page folds). references/choreography.md#which-cut-for-which-hand-over');
  for (const id of later) if (content.scenes[id].transition === 'wash') { const j = seq.indexOf(id), l = board[id]?.link || {}; if (board[id] && !SURF.test([pictures(board[id]), pictures(board[seq[j - 1]]), text(l.carries), text(l.line)].join(' '))) warnings.push('cuts: into ' + id + ' a wave with white foam takes the picture away, and neither slide has a sea, a flood or anything that is forgotten. Choose the cut that belongs to what is handed over (references/choreography.md#which-cut-for-which-hand-over).'); }
  for (const id of later) { const cut = CUTS[content.scenes[id].transition], b = board[id], o = board[seq[seq.indexOf(id) - 1]]; if (!cut || !b || !o) continue; const [re, where, why] = cut, l = b.link || {}, said = text(l.carries) + ' ' + text(l.line), end = o.beats?.at(-1), start = b.beats?.[0];
    const seen = where === 'both' ? pictures(b) + ' ' + pictures(o) + ' ' + said : where === 'before' ? pictures(o) + ' ' + said : [end?.frame, end?.change, start?.frame, start?.change].map(text).join(' ') + ' ' + said;
    if (!re.test(seen) && !(where === 'before' && ['print', 'type', 'paper'].includes(o.render?.how))) warnings.push('cuts: into ' + id + ' ("' + content.scenes[id].transition + '"): ' + why + '. The cut has to be made of something that is in the two scenes. Does one thing stay? "carry". references/choreography.md#which-cut-for-which-hand-over'); }
  for (const id of later) { const l = board[id]?.link, o = board[seq[seq.indexOf(id) - 1]]; if (!l || !text(l.carries) || !o) continue; const last = o.beats?.at(-1), first = board[id].beats?.[0], gone = [[last, 'the last frame of ' + seq[seq.indexOf(id) - 1]], [first, 'the first frame of ' + id]].filter(([x]) => x && share(l.carries, text(x.frame) + ' ' + text(x.change)) < .34);
    if (gone.length) warnings.push('hand-over into ' + id + ': "' + text(l.carries) + '" is missing in ' + gone.map(([, w]) => w).join(' and in ') + '. What a cut carries is in the picture on both sides of it.'); }
  if (own.length > 4 && !own.some(id => FAR.test(pictures(board[id]) + ' ' + text(board[id]?.scale) + ' ' + text(board[id]?.unfilmable)))) warnings.push('board: every scene stays between a hand and a house. Where does the talk go out (a landscape, the sea, a planet) or in (a grain, a cell)? One change of scale is what people remember.');
  if (seq.length > 4 && told.filter(b => text(b.surprise)).length < 2) warnings.push('board: fewer than two surprises. Where does the audience see something it did not expect?');
  if (seq.length > 4) { const run = text(content.board.running) || text(content.story?.callback?.detail); const seen = seq.filter(id => board[id] && run && share(run, pictures(board[id])) >= .34).length;
    if (run && seen < 3) warnings.push('board: the running thing ("' + run.slice(0, 60) + '") is visible in ' + seen + ' scene' + (seen === 1 ? '' : 's') + '. Let it work in at least three.'); }
  // the script of every scene: what stands where, how large, why, and what happens to it (references/script.md)
  if (read && !content.gallery) { const scripts = checkScripts(content, read); errors.push(...scripts.errors); warnings.push(...scripts.warnings); }
  return { errors, warnings };
}

/** A computed world that builds boards, doors, walls or roads from boxes and colours them with noise: the "toy plastic" of every critic. A scan is one line away. */
export function bareSkin(id, source) {
  const s = String(source), code = s.replace(/\/\/.*$/gm, ''); if (!/kit\.world\(/.test(code) || /\bskins\s*:/.test(code)) return [];
  const built = new Set((s.match(/\b(?:wood|wooden|planks?|timber|steel|iron|asphalt|road|concrete|bricks?|plaster|girders?|railing|gate|doors?|lockers?|shelf|shelves|bench|fence|pier|wall)\b/gi) || []).map(x => x.toLowerCase().replace(/s$/, '')));
  if ((code.match(/\bbox2?\(/g) || []).length < 4 || built.size < 2) return [];
  return ['scene ' + id + ': the world computes things people built (' + [...built].slice(0, 4).join(', ') + ') without a scanned surface. Coloured noise on a smooth box looks like toy plastic. Take a scan for them (models.mjs surfaces, get-surface) and list it: kit.world(S, { skins: ["timber"], ... }) with skin(), shine() and gloss() (references/worlds.md#skins-what-people-built-needs-a-scan).'];
}

/** Objects built by hand in a scene module. Surfaces (planes, paper, terrain) are fine; things come from the library. */
export function handMade(id, source) {
  const found = {}; for (const line of String(source).split('\n')) { if (/kit-made:/.test(line)) continue;
    for (const [, a, b] of line.matchAll(/new\s+(?:\w+\.)*THREE\.(Box|Sphere|Cylinder|Cone|Torus|TorusKnot|Capsule|Lathe|Extrude|Tube|Icosahedron|Dodecahedron|Octahedron|Tetrahedron|Polyhedron)Geometry|kit\.(roundedBox|lathe|extrude)\(/g)) { const n = a ? a + 'Geometry' : 'kit.' + b; found[n] = (found[n] || 0) + 1; }
    if (/shape:\s*['"]box['"]/.test(line)) found["shape: 'box'"] = (found["shape: 'box'"] || 0) + 1; }
  // a visible lamp whose light was placed by guess (one that the scene moves together with its lamp, L.set(0, { at }), is not a guess)
  const code = String(source).replace(/\/\/.*$/gm, ''), lamp = code.match(/kit\.model\(\s*S\s*,\s*['"]([\w-]*(?:lamp|lantern|candle|torch|chandelier)[\w-]*)['"]/i), stray = lamp && /kit\.lamps\(/.test(code) && !/[{,]\s*in\s*:/.test(code) && !/\.set\(\s*\d+\s*,\s*\{\s*at\s*:/.test(code) ? ['scene ' + id + ': the model "' + lamp[1] + '" is in the picture, but the light of kit.lamps is placed by hand. Use in: <the model> instead of at, so that it shines out of its bulb and through its shade.'] : [];
  // lift multiplies the brightness of an object: .2 is nearly black, 1 leaves it as it is
  const dim = [...code.matchAll(/kit\.(?:models?|tumble)\([^;]*?\blift\s*:\s*(0?\.\d+|0)\b/g)].map(m => +m[1]).filter(v => v < .45);
  if (dim.length) stray.push('scene ' + id + ': lift: ' + dim.join(', ') + ' on a library object. lift multiplies its brightness: 1 leaves it as it is, 1.4 is brighter, .2 is nearly black. Under .45 the build asks: for a silhouette against the light that is right, leave it.');
  // a remark in the middle of a shader line switches off everything behind it, without an error
  const cut = String(source).split('\n').map(l => l.replace(/(['"])\/\/\w+\1/g, '$1$1')).map((l, i) => [i + 1, l.match(/^\s*(?!\/\/)\S.*?(?<!:)\/\/(.*)$/)?.[1] || '']).filter(([, l]) => /[;}]\s*(?:if\s*\(|for\s*\(|return\b|(?:float|int|bool|vec[234]|mat[234])\s+\w+\s*[=;,]|\w+(?:\.\w+)*\s*[-+*\/]?=[^=;][^;]*;)|\w\s*[-+*\/]=[^=;]+;/.test(l)).map(([i]) => i);
  if (cut.length) stray.push('scene ' + id + ': line ' + cut.join(', ') + ': code stands behind a // on the same line and does not run. Put the remark on its own line or at the end.');
  // a place outdoors that is only a plane: the lawn ends in a white line and the thing on it looks like a paper model
  if (/kit\.sky\(/.test(code) && !/kit\.(?:terrain|outside|ocean|scatter|clouds|field|world|waves)\(/.test(code)) stray.push('scene ' + id + ': there is a sky, but nothing between the ground and the horizon. A thing on a bare plane under a sky looks like a paper model. Put it into kit.outside(S) (lawn, trees, hills in one call) or onto kit.terrain, kit.ocean or kit.clouds.');
  // options of the old kit.grass that did something else than they said: a number that was a radius, blades counted for a round lawn
  const old = [...code.matchAll(/kit\.outside\([^;]*?\bgrass\s*:\s*(\d[\w.]*)/g)].map(m => 'grass: ' + m[1]).filter(x => x !== 'grass: 0').concat(...[...code.matchAll(/kit\.grass\(([^;]*?)\)\s*[;,\n]/g)].map(m => m[1].match(/\b(?:count|blade)\s*:\s*[\w.]+/g) || []));
  if (old.length) stray.push('scene ' + id + ': ' + old.join(', ') + '. Grass is not counted any more: the blades stand wherever the camera looks. Leave the option out, or write grass: { height: .11, wild: .5, dense: 1, flowers: 0 } (references/custom-scenes.md#grass).');
  // a solid that grows by a number is a bar, whatever the comment on its line says
  if (/new\s+(?:\w+\.)*THREE\.(?:Box|Cylinder|Capsule|Cone)Geometry|kit\.roundedBox\(/.test(code) && /\.scale\.y\s*=(?!=|\s*-)/.test(code)) stray.push('scene ' + id + ': a box or a cylinder is stretched in height (scale.y). That is a bar chart in 3D. Let the amount be the real thing at its real size: a level that sinks in a shaft, a heap of the thing itself (kit.tumble), a line on a wall.');
  const list = Object.entries(found).map(([k, n]) => k + (n > 1 ? ' ×' + n : ''));
  return [...stray, ...(list.length ? ['scene ' + id + ': builds objects by hand (' + list.join(', ') + '). Take things from the 3D library: models.mjs search "<thing>" --sheet, then kit.model(S, name). Walls, a frame, a cord or a drop may stay: put "// kit-made: <why>" at the end of their line.'] : [])];
}

/** What a cut needs from the scene modules. source: id => code of the scene (empty for scenes of the renderer). */
export function cutNeeds(content, source) {
  const out = [], has = (id, key) => { const code = String(source(id) || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); return !code || new RegExp('\\b' + key + '\\s*:|[{,]\\s*' + key + '\\s*[,}]').test(code); };
  content.sequence.forEach((id, i) => { const cut = content.scenes[id].transition, last = content.sequence[i - 1]; if (!last || !cut) return;
    if (cut === 'portal-in' && !has(id, 'portal')) out.push('scene ' + id + ': "portal-in" shrinks the last picture onto a surface of this scene, and it names none. The picture would hang in the air as a card. Return portal: kit.portal(S, mesh) for a screen, a poster, a page or a window that is in the picture anyway.');
    if (cut === 'portal-out' && !has(last, 'portal')) out.push('scene ' + id + ': "portal-out" lets it grow out of a surface of ' + last + ', and that scene names none. It would grow out of a card in the air. Return portal: kit.portal(S, mesh) there, for something flat that is in the picture anyway.');
    if (cut === 'carry') { const no = [last, id].filter(x => !has(x, 'carry')); if (no.length) out.push('scene ' + id + ': "carry" keeps one thing while the next world grows around it, and ' + no.join(' and ') + ' does not say which. Both scenes return carry: kit.carry(S, thing), with the same thing at the same place in the frame.'); } });
  return out;
}

/** Storyline and storyboard as Markdown, for storyboard.md and for reading aloud. */
export function boardText(content) {
  const b = content.board || {}, st = content.story || {}, arc = st.arc || {}, out = ['# Storyboard: ' + content.title, ''];
  const dot = t => { t = text(t); return !t || /[.!?…]$/.test(t) ? t : t + '.'; }, up = t => { t = text(t); return t ? t[0].toUpperCase() + t.slice(1) : t; };
  const shown = x => [x?.figure, x?.unit, x?.caption].map(v => typeof v === 'object' ? v?.value : v).filter(Boolean).join(' ').replace(/\n/g, ' ');
  const role = {}; for (const [k, v] of Object.entries(arc)) for (const at of [].concat(v)) role[at] = [...(role[at] || []), k];
  if (st.callback) { (role[st.callback.plant] ||= []).push('callback planted'); (role[st.callback.return] ||= []).push('callback returns'); }
  if (st.thesis) out.push('**Thesis.** ' + dot(st.thesis), '', '**Audience.** ' + dot(st.audience) + ' ' + st.minutes + ' minutes. **They leave with:** ' + dot(st.action), '');
  const peaks = content.sequence.filter(id => b[id]?.peak); for (const id of peaks) out.push('**The peak: ' + (content.scenes[id].title || id) + '.** ' + dot(b[id].unfilmable) + ' It carries the claim people nod at but do not feel: ' + dot(b[id].claim), '');
  if (st.callback) out.push('**What comes back.** ' + up(st.callback.detail) + ': first ' + dot(st.callback.first) + ' Last ' + dot(st.callback.last) + (text(b.running) ? ' Running through the deck: ' + dot(b.running) : ''), '');
  content.sequence.forEach((id, i) => { const s = b[id]; if (!s) return; if (s.link) out.push('> **' + s.link.word + '** … ' + s.link.line + ' *(carried over: ' + s.link.carries + (text(s.link.why) ? '. Why this cut: ' + text(s.link.why).replace(/\.$/, '') : '') + ')*', '');
    out.push('## ' + (i + 1) + '. ' + (content.scenes[id].title || id) + (s.peak ? ' (the peak)' : ''), '', '**Claim.** ' + dot(s.claim), '', ...(text(s.shot) ? ['**The shot.** ' + dot(s.shot) + (text(s.over) ? ' *' + dot(s.over) + '*' : ''), ''] : []), '**Picture.** ' + up(s.hero?.what) + ': ' + dot(s.hero?.why), '', '**World.** ' + up(s.world) + [s.medium, s.light, s.scale].filter(Boolean).map(x => ' · ' + x).join(''), '',
      '| Beat | Role | End frame | What changes | On screen |', '|---|---|---|---|---|', ...(s.beats || []).map((x, k) => '| ' + [id + '.' + (k + 1), (role[id + '.' + (k + 1)] || []).join(', '), x.frame, x.change, shown(content.scenes[id].beats[k])].join(' | ') + ' |'), '',
      '**Only here.** ' + dot(s.onlyHere), ...(s.render ? ['', '**Rendered as ' + s.render.how + '.** ' + up(dot(s.render.why)) + (s.render.effect ? ' Effect: ' + dot(s.render.effect) : '')] : []), ...(s.peak ? ['', '**The shot nobody could film.** ' + dot(s.unfilmable)] : []), ...(s.surprise ? ['', '**Surprise.** ' + dot(s.surprise)] : []), ...(s.asks ? ['', '**Now they ask:** ' + s.asks] : []), ''); });
  return out.join('\n');
}
