import { occurrence, script } from './runtime.mjs';

function text(value, path, fallback = '') {
  if (value == null) return fallback;
  if (typeof value !== 'string') throw new Error(path + ' must be text.');
  return value.trim();
}

function topicWords(extras, scene, beats) {
  if (extras.words != null) {
    if (!Array.isArray(extras.words) || !extras.words.length || extras.words.length > 48) {
      throw new Error('swarm.words must contain one to 48 short strings.');
    }
    if (extras.words.some(word => typeof word !== 'string' || !word.trim())) {
      throw new Error('swarm.words must contain only nonempty text.');
    }
  }
  const copy = extras.words?.join(' ') || [scene.title, ...beats.flatMap(b => [b.caption, b.secondary])].join(' ');
  const found = copy.match(/\p{L}[\p{L}\p{M}'’\-]*/gu) || [];
  const significant = found.filter(word => Array.from(word).length >= 3);
  const pool = significant.length ? significant : found;
  const compact = [...new Set(pool.map(word => Array.from(word).slice(0, 15).join('')))];
  return compact.length ? compact.slice(0, 48) : ['signal', 'trace', 'link', 'step', 'view'];
}

function rewriteWriting(art, words) {
  const oldGenerator = 's="aeiou",a="bcdfglmnprstv",r,l=()=>{';
  const start = art.indexOf(oldGenerator);
  const end = art.indexOf(';for(let v=0;v<16;v++)', start);
  if (start < 0 || end <= start) throw new Error('The reference swarm writing texture changed.');
  const generator = [
    'r,swarmWords=' + script(words),
    'l=()=>swarmWords[r()*swarmWords.length|0]',
    'c=["→","·","↳","•","↗","○","□","◇","+","→","·","↳","•","↗","○","□","◇","+","→","·"]',
    'u=()=>r()<.19?c[r()*c.length|0]:l()',
  ].join(',');
  let result = art.slice(0, start) + generator + art.slice(end);

  const formulaStart = result.indexOf('if(L===5){let P=()=>');
  const formulaRows = result.indexOf(';for(let C=0;C<4;C++)', formulaStart);
  if (formulaStart < 0 || formulaRows <= formulaStart) {
    throw new Error('The reference swarm formula texture changed.');
  }
  result = result.slice(0, formulaStart) + 'if(L===5){let P=()=>l()+" · "+l()'
    + result.slice(formulaRows);
  result = occurrence(result, 'P()+" = "+P()', 'P()+" → "+P()', 'swarm writing arrows');
  result = occurrence(result, 'A?(r()*999|0)+"."+(r()*10|0):l().slice(0,4)',
    'l().slice(0,4)', 'swarm table copy');
  result = occurrence(result, 'let Z=e.measureText(P).width,H=lt==="center"?C-Z/2:C',
    'let Z=Math.min(e.measureText(P).width,Math.max(24,lt==="center"?Math.min(C,vc-C)*2-20:vc-C-24)),H=lt==="center"?C-Z/2:C',
    'swarm text bounds');
  result = occurrence(result, 'e.fillText(P,m+H,g+A)', 'e.fillText(P,m+H,g+A,Math.max(8,Z))',
    'swarm text width');
  result = occurrence(result, 'A="",N=3+(r()*7|0);', 'A="",N=3+(r()*5|0);', 'swarm writing density');
  return result;
}

function readCounter(value) {
  if (value == null || value === false) return null;
  if (typeof value !== 'object' || Array.isArray(value) || !Number.isFinite(value.rate) ||
      value.rate <= 0 || value.rate > 1e6) {
    throw new Error('swarm.counter needs a positive rate per second no greater than 1,000,000.');
  }
  return {
    rate: value.rate,
    label: text(value.label, 'swarm.counter.label', 'Illustrated total since this beat began'),
    limitLabel: text(value.limitLabel, 'swarm.counter.limitLabel', 'Display limit'),
    unit: text(value.unit, 'swarm.counter.unit', 'units'),
  };
}

const swarmText = [
  'swarmText=(value,style)=>{const c=document.createElement("canvas").getContext("2d");',
  'const rows=value.split(String.fromCharCode(10));c.font=Ln(style.font,style.size);',
  'const width=Math.max(1,...rows.map(row=>Array.from(row).reduce((w,ch)=>w+c.measureText(ch).width,0)));',
  'const {maxW,maxH,...options}=style;',
  'return i.text(value,{...options,size:Math.min(style.size,style.size*maxW/width,maxH/rows.length/(style.leading||1.12))});}',
].join('');

function shape(value, width, height) {
  return 'swarmText(' + script(value) + ',{maxW:' + width + ',maxH:' + height + ',';
}

function rewriteCounter(setup, counter) {
  let result = occurrence(setup, 'var KA=1e6*50/31557600', 'var KA=' + (counter?.rate ?? 0), 'swarm counter rate');
  const label = script(counter?.label || '');
  const unit = script(counter?.unit || '');
  const limitLabel = script(counter?.limitLabel || '');
  result = occurrence(result, '"Since this slide opened they have thought for"', label, 'swarm counter copy');
  result = occurrence(result, 'i.text("years.",{x:t+600,y:e+60,size:210*.36,',
    'i.text(' + unit + ',{x:t+600,y:e+60,size:Math.min(210*.36,650/Math.max(3,Array.from(' + unit + ').length)),',
    'swarm counter units');
  result = occurrence(result, 'd=0,p=0;return{blocks:[f,a,h],update(x,v,m){f.show(',
    'd=0,p=0,atLimit=false;return{blocks:[f,a,h],update(x,v,m){' +
    'let capped=x>=999999.9;if(capped!==atLimit){atLimit=capped;f.set(atLimit?' + limitLabel + ':' + label + ')}' +
    'x=Math.min(999999.9,x);f.show(', 'swarm counter display limit');
  return result;
}

function rewriteScene(original, scene, beats, extras, counter) {
  let result = occurrence(original, 'title:"A country of them"', 'title:' +
    script(text(scene.title, 'scenes.swarm.title', 'From one to many')), 'swarm title');
  const notesStart = result.indexOf(',notes:[');
  const notesEnd = result.indexOf('],create(i)', notesStart);
  if (notesStart < 0 || notesEnd <= notesStart || !result.slice(notesStart, notesEnd).includes('Navier-Stokes')) {
    throw new Error('The reference swarm notes changed.');
  }
  result = result.slice(0, notesStart) + ',notes:' + script(beats.map(b => b.notes || b.caption)) + result.slice(notesEnd + 1);
  const tick = String.fromCharCode(96);
  const secondary = text(beats[2].secondary || extras.secondPanelCaption, 'swarm second panel caption', beats[2].caption);
  const secondarySource = text(beats[2].secondarySource || extras.secondPanelSource,
    'swarm second panel source', beats[2].source);
  const captions = [
    ['i.text("One.",{', shape(beats[0].caption, 840, 200)],
    ['i.text("30,000 at once.",{', shape(beats[1].caption, 1660, 168)],
    ['i.text("Agents at work inside Anthropic, August 2026",{', shape(beats[1].source, 1605, 73)],
    ['i.text(' + tick + '10,000 of them, 88 hours:\nNavier\\u2013Stokes.' + tick + ',{', shape(beats[2].caption, 1660, 176)],
    ['i.text("OpenAI says it settles the Millennium Prize problem. September 2026",{', shape(beats[2].source, 1605, 73)],
    ['i.text(' + tick + '17 million lines of proof:\nRiemann.' + tick + ',{', shape(secondary, 1660, 176)],
    ['i.text("Claude with Levent Alp\\xF6ge. Proof certified in Lean, November 2026",{', shape(secondarySource, 1605, 73)],
    ['i.text(' + tick + 'Now a million of them,\nfifty times your speed.' + tick + ',{', shape(beats[3].caption, 1660, 185)],
    ['i.text("illustration",{', shape(beats[3].source || (counter ? 'Illustration' : ''), 1605, 70)],
  ];
  for (const [token, replacement] of captions) result = occurrence(result, token, replacement, 'swarm native text');
  result = occurrence(result, 'w=new ne,E=swarmText', 'w=new ne,' + swarmText + ',E=swarmText', 'swarm text fitting');
  result = occurrence(result, 'G=x5(i,120,700);n.add(E,T,_,R,L,k,P,C,A,...G.blocks);',
    'G=x5(i,120,700),swarmStartSource=' + shape(beats[0].source, 845, 62) +
    'x:125,y:655,size:31,font:"text",color:"#cfc8ba"});n.add(E,T,_,R,L,k,P,C,A,swarmStartSource,...G.blocks);',
    'swarm first source');
  result = occurrence(result, 'let Ut=bt.lin;E.show(', 'let Ut=bt.lin;swarmStartSource.show(q.k(0,1.3,2.7,Ut),' +
    '{style:"rise",q:q.k(1,0,.67,Ut)}),E.show(', 'swarm first source reveal');
  if (!counter) {
    result = occurrence(result, 'G.update(Math.max(0,q.since(3)-B)*KA,q.k(3,1,2.6,Ut),q)', 'G.update(0,0,q)',
      'swarm counter visibility');
    if (beats[3].source) {
      result = occurrence(result, 'x:125,y:1004,size:26,font:"text"',
        'x:125,y:279,size:32,font:"text"', 'swarm closing source position');
    }
  }
  if (beats.some(beat => beat.page != null)) {
    const pageHeader = result.match(/beats:\[(.*?)\](?=,notes:)/s)?.[0];
    if (!pageHeader) throw new Error('The reference swarm beat header changed.');
    let index = 0;
    const updated = pageHeader.replace(/page:"[^"]+"/g, entry => {
      const page = beats[index++].page;
      return page == null ? entry : 'page:' + script(String(page));
    });
    if (index !== 4) throw new Error('The reference swarm page labels changed.');
    result = occurrence(result, pageHeader, updated, 'swarm page labels');
  }
  return result;
}

export function patchSwarm(source, content) {
  const scene = content.scenes?.swarm;
  if (!scene) return source;
  if (!Array.isArray(scene.beats) || scene.beats.length !== 4) throw new Error('scenes.swarm.beats needs four beats.');
  const beats = scene.beats.map((beat, i) => {
    const path = 'scenes.swarm.beats[' + i + ']';
    return { ...beat, caption: text(beat?.caption, path + '.caption'), source: text(beat?.source, path + '.source'),
      notes: text(beat?.notes, path + '.notes') };
  });
  const extras = { ...content.swarm, ...scene };
  const words = topicWords(extras, scene, beats);
  const counter = readCounter(extras.counter);
  const art = source.indexOf('function r5(i){let t=document.createElement("canvas");t.width=vc*4');
  const artEnd = source.indexOf('function l5(i,t,e,', art);
  const setup = source.indexOf('function x5(i,t,e){', artEnd);
  const start = source.indexOf('g5={id:"swarm",title:"A country of them",', setup);
  const end = source.indexOf('};var ah=new F;function Bo', start);
  if (art < 0 || artEnd <= art || setup <= artEnd || start <= setup || end <= start) {
    throw new Error('This HTML is missing the supported original swarm scene and textures.');
  }
  return source.slice(0, art) + rewriteWriting(source.slice(art, artEnd), words)
    + source.slice(artEnd, setup) + rewriteCounter(source.slice(setup, start), counter)
    + rewriteScene(source.slice(start, end), scene, beats, extras, counter) + source.slice(end);
}
