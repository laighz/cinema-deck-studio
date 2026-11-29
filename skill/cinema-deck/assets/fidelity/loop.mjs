function replaceOne(source, needle, replacement, label) {
  const start = source.indexOf(needle);
  if (start < 0 || source.indexOf(needle, start + needle.length) >= 0) {
    throw new Error('Cannot bind the reference loop ' + label + '.');
  }
  return source.slice(0, start) + replacement + source.slice(start + needle.length);
}

function toScriptString(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function plain(value, path, fallback) {
  if (value == null && fallback !== undefined) return fallback;
  if (typeof value !== 'string') throw new Error(path + ' must be text.');
  return value.trim();
}

function fraction(value, path, fallback) {
  if (value == null) return fallback;
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(path + ' must be a fraction between 0 and 1.');
  }
  return value;
}

function glsl(value) {
  const string = Number(value.toFixed(6)).toString();
  return string.includes('.') ? string : string + '.';
}

const marker = 'n5={id:"loop",title:"The loop",enterWith:"wash",';
const ending = ';var HA=2.3,BA=3.2,OA=12e3';
const posterMarker = 'var Pa=[{child:[9.4,-3.62,.27,0]';

const fitText = [
  'loopFit=(value,style)=>{',
  'let c=u.getContext("2d");',
  'let rows=value.split(String.fromCharCode(10)),size=style.size;',
  'c.save();c.font=Ln(style.font,size);',
  // The current atlas measures each glyph by itself and tracking can only reduce width.
  'let width=Math.max(1,...rows.map(row=>Array.from(row).reduce((w,char)=>w+c.measureText(char).width,0)));',
  'c.restore();size=Math.min(size,size*style.loopWidth/width,style.loopHeight/rows.length/(style.leading||1.12));',
  'let {loopWidth,loopHeight,...options}=style;return {...options,size};}',
].join('');

function typed(value, width, height) {
  return toScriptString(value) + ',{loopWidth:' + width + ',loopHeight:' + height + ',';
}

function patchPosters(posters, options) {
  const before = fraction(options.beforeShare, 'loop.beforeShare', .0283 / Math.PI);
  const after = fraction(options.afterShare, 'loop.afterShare', .26);
  const blades = after * 100;
  const ratio = options.gearRatio ?? 2;
  if (!Number.isFinite(ratio) || ratio < 1.5 || ratio > 3) {
    throw new Error('loop.gearRatio must be a number between 1.5 and 3.');
  }
  const spin = glsl(ratio);
  const radius = glsl(7 / ratio);
  const crank = glsl(2 / ratio);
  let result = replaceOne(posters, 'a0=-13.*bl;', 'a0=-' + glsl(blades / 2) + '*bl;', 'fan center');
  result = replaceOne(result, 'a-a0-26.*bw', 'a-a0-' + glsl(blades) + '*bw', 'fan extent');
  if (after === 0) {
    result = replaceOne(result, 'float body=max(max(beg,end),r-rr);', 'float body=1.;', 'empty fan');
  }
  result = replaceOne(result, 'ink(c,RED,max((sa-.0283)*sr,sr-R));', before === 0 ? ''
    : 'ink(c,RED,max((sa-' + glsl(before * Math.PI) + ')*sr,sr-R));', 'first fan slice');

  if (ratio !== 2) {
    const gear = [
      ['float ph=.26; vec2 S=B+10.5*vec2(cos(ph),sin(ph));',
        'float ph=.26,smallR=' + radius + ',smallScale=' + crank + '; vec2 S=B+(7.+smallR)*vec2(cos(ph),sin(ph));'],
      ['float ts=ph+PI+2.*(ph-th)+PI;', 'float ts=ph+PI+' + spin + '*(ph-th)+PI;'],
      ['gear(m,3.5,12.,.38,ts)', 'gear(m,smallR,' + glsl(Math.round(24 / ratio)) + ',.38,ts)'],
      ['mr-2.75', 'mr-2.75*smallScale'],
      ['half_(m,2.75,ts)', 'half_(m,2.75*smallScale,ts)'],
      ['mr-.9', 'mr-.9*smallScale'],
      ['S+2.15*vec2(cos(ts),sin(ts)); float L=3.55;',
        'S+2.15*smallScale*vec2(cos(ts),sin(ts)); float L=3.55*smallScale;'],
    ];
    for (const [from, to] of gear) result = replaceOne(result, from, to, 'gear geometry');
  }
  return result;
}

export function patchLoop(source, content) {
  const loop = content.scenes?.loop;
  if (!loop) return source;
  if (!Array.isArray(loop.beats) || loop.beats.length !== 4) {
    throw new Error('scenes.loop.beats needs four beats.');
  }
  const beats = loop.beats.map((input, i) => {
    const path = 'scenes.loop.beats[' + i + ']';
    const { caption, source, notes } = input || {};
    const line = plain(caption, path + '.caption');
    if (!line) throw new Error(path + '.caption must have text.');
    return { caption: line, source: plain(source, path + '.source', ''), notes: plain(notes, path + '.notes', '') };
  });
  const options = content.loop || {};
  const beforeValue = plain(options.beforeValue, 'loop.beforeValue', '');
  const beforeLabel = plain(options.beforeLabel, 'loop.beforeLabel', '');
  const afterValue = plain(options.afterValue, 'loop.afterValue', '');
  const afterLabel = plain(options.afterLabel, 'loop.afterLabel', '');
  const prefix = options.versionPrefix ?? 'v';
  if (typeof prefix !== 'string' || !/^[a-zA-Z]$/.test(prefix)) {
    throw new Error('loop.versionPrefix must be one ASCII letter.');
  }
  const firstPoster = source.indexOf(posterMarker);
  const firstScene = source.indexOf(marker);
  const end = source.indexOf(ending, firstScene);
  if (firstPoster < 0 || firstScene <= firstPoster || end <= firstScene) {
    throw new Error('This HTML is missing the supported original loop shaders and scene.');
  }
  const posters = patchPosters(source.slice(firstPoster, firstScene), options);
  let scene = source.slice(firstScene, end);
  const title = plain(loop.title, 'scenes.loop.title', 'The loop');
  scene = scene.replace('title:"The loop"', 'title:' + toScriptString(title || 'The loop'));
  const originalNotesStart = scene.indexOf(',notes:[');
  const originalNotesEnd = scene.indexOf('],create(i)', originalNotesStart);
  if (originalNotesStart < 0 || originalNotesEnd < originalNotesStart) {
    throw new Error('Cannot bind the reference loop notes.');
  }
  const noteMarker = ',notes:';
  const originalNotes = JSON.parse(scene.slice(originalNotesStart + noteMarker.length, originalNotesEnd + 1));
  if (originalNotes.length !== 4) throw new Error('Unrecognized reference loop speaker notes.');
  scene = scene.slice(0, originalNotesStart + noteMarker.length)
    + toScriptString(beats.map(beat => beat.notes || beat.caption))
    + scene.slice(originalNotesEnd + 1);
  // Two original captions are written with multiline literals in the source bundle.
  const tick = String.fromCharCode(96);
  const bind = [
    ['x("AI now writes the code.",{', 'x(' + typed(beats[0].caption, 1650, 142)],
    ['x("Claude wrote over 80% of the code Anthropic merged. May 2026.",{', 'x(' + typed(beats[0].source, 1610, 78)],
    ['x("And leads 26% of the research.",{', 'x(' + typed(beats[1].caption, 1650, 142)],
    ['x("Share of Anthropic\'s AI research led by Claude, its own measure.",{', 'x(' + typed(beats[1].source, 1610, 78)],
    ['x("under 1%",{', 'x(' + typed(beforeValue, 430, 70)],
    ['x("February 2026",{', 'x(' + typed(beforeLabel, 440, 58)],
    ['x("26%",{', 'x(' + typed(afterValue, 610, 208)],
    ['x("August 2026",{', 'x(' + typed(afterLabel, 570, 72)],
    ['x(' + tick + 'So the next one comes\ntwice as fast.' + tick + ',{', 'x(' + typed(beats[2].caption, 1650, 235)],
    ['x("METR on Anthropic, November 2026: about 2x the old rate, mostly thanks to AI.",{', 'x(' + typed(beats[2].source, 1610, 78)],
  ];
  for (const [from, to] of bind) scene = replaceOne(scene, from, to, 'caption or label');
  if ((options.beforeShare ?? 0) > .035) {
    scene = replaceOne(scene, 'x:190,y:404,size:50,font:"display",color:"#ef4129"',
      'x:190,y:404,size:50,font:"display",color:"#372139"', 'before value contrast');
  }
  scene = replaceOne(scene, 'x=(U,j)=>{let J=i.text(U,{raster:1.6,...j});',
    fitText + ',x=(U,j)=>{let J=i.text(U,{raster:1.6,...loopFit(U,j)});', 'typographic fitting');

  const originalEnd = 'P=i.text(' + tick + 'The next version builds\nthe next version.' + tick
    + ',{x:112,y:946,size:94,font:"display",color:"#151412",valign:"middle",tracking:-.02,leading:1.13});R.add(P),L.add(k);';
  const closing = toScriptString(beats[3].caption), footer = toScriptString(beats[3].source);
  const closingY = beats[3].source ? 918 : 946;
  const closingHeight = beats[3].source ? 164 : 214;
  const endText = 'P=i.text(' + closing + ',loopFit(' + closing + ',{x:112,y:' + closingY
    + ',size:94,font:"display",color:"#151412",valign:"middle",tracking:-.02,leading:1.13,loopWidth:1670,loopHeight:'
    + closingHeight + '})),loopFooter=i.text(' + footer + ',loopFit(' + footer
    + ',{x:118,y:1022,size:28,font:"textMed",color:"#151412",valign:"middle",loopWidth:1590,loopHeight:53}));R.add(P),R.add(loopFooter),L.add(k);';
  scene = replaceOne(scene, originalEnd, endText, 'closing text');
  scene = replaceOne(scene, 'rt(P,U.k(3,5.6,7.4,bt.lin),{style:"rise",by:"glyph",stagger:.6})',
    'rt(P,U.k(3,5.6,7.4,bt.lin),{style:"rise",by:"glyph",stagger:.6}),rt(loopFooter,U.k(3,6.35,7.75,bt.lin),{style:"fade"})',
    'closing source reveal');
  if (prefix !== 'v') {
    scene = replaceOne(scene, 'r="v0123456789"', 'r=' + toScriptString(prefix + '0123456789'), 'version atlas');
    scene = replaceOne(scene, 'let Xt="v"+Wt', 'let Xt=' + toScriptString(prefix) + '+Wt', 'version badge');
  }
  return source.slice(0, firstPoster) + posters + scene + source.slice(end);
}
