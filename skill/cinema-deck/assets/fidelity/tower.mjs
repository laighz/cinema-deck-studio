import { fitWarning } from './scenes.mjs';

function replaceOnce(source, anchor, replacement) {
  const count = source.split(anchor).length - 1;
  if (count !== 1) throw new Error('Original tower source changed near ' + anchor.slice(0, 100));
  return source.replace(anchor, () => replacement);
}

function spliceBetween(source, start, end, transform) {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Could not identify the original tower layout near ' + start);
  return source.slice(0, a) + transform(source.slice(a, b)) + source.slice(b);
}

function value(...candidates) {
  return candidates.find(text => typeof text === 'string' && text.trim())?.trim() || '';
}

function literal(input) {
  return JSON.stringify(input).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function patchTower(source, content = {}) {
  if (!source.includes('const __cinemaTopicCard=')) throw new Error('Bind the topic opener card before adapting the tower.');
  const tower = content.scenes?.tower || {};
  const beats = tower.beats || [];
  const hasChart = !!content.chart;
  const study = 'The paper-wall ascent is a visual metaphor. ' +
    (hasChart ? 'The grounded panel shows the supplied chart.' : 'The grounded panel states the thesis.');
  const topic = {
    title: value(tower.title, 'A change in perspective'),
    ground: value(beats[0]?.caption),
    first: value(beats[1]?.caption),
    second: value(beats[2]?.caption),
    final: value(beats[3]?.caption),
    source: value(beats[2]?.source),
    finalSource: value(beats[3]?.source),
    ascentLabel: value(tower.ascentLabel, 'Illustrative ascent'),
    notes: [
      value(beats[0]?.notes, hasChart ? 'Look at the chart on the grounded page.' : 'Read the thesis as the page settles.'),
      value(beats[1]?.notes, study),
      value(beats[2]?.notes, 'Give the change in scale time to land.'),
      value(beats[3]?.notes, 'Pause at the top and reconnect the visual metaphor to the thesis.'),
    ],
  };
  const key = '__cinemaTopicTower';
  return spliceBetween(source, 'var My={id:"tower"', ';var Ra=46', section => {
    section = replaceOnce(section, 'var My={id:"tower",title:"The real chart"',
      'const ' + key + '=' + literal(topic) + ';var My={id:"tower",title:' + key + '.title');
    const before = section.indexOf('],notes:[');
    const after = section.indexOf('],create(i)', before);
    if (before < 0 || after < 0) throw new Error('Could not locate the original tower speaker notes.');
    section = section.slice(0, before) + '],notes:' + key + '.notes' + section.slice(after + 1);
    section = replaceOnce(section, '$f(et,2560,1440,{curve:!1,labels:!1})', '__cinemaTopicCard(et,2560,1440)');
    section = replaceOnce(section, 'let R=Uo.map(et=>({...et,s:Ta(et.t)}));', 'let R=[];');
    section = spliceBetween(section, 'it={"GPT-4":[', 'A.setAttribute("position",new $t(new Float32Array(Tt),2))',
      () => 'it={};');
    section = replaceOnce(section, 'S(mt,g(ry,ly,{uW:h(.125),uDash0:h(hc+.4),uRed:h(new f(...xv(uc)))},b),2)',
      'S(mt,g(ry,ly.replace("if(vSs>uHead) discard;","if(vSs>uHead||vHh<4.00002) discard;"),{uW:h(.125),uDash0:h(hc+.4),uRed:h(new f(...xv(uc)))},b),2)');
    section = replaceOnce(section, 'd.uHeadP.value.set(U.x,U.y,Q,U.h);',
      'd.uHeadP.value.set(U.x,U.y,Q,U.h);k.visible=U.y>1.002;');
    // Fit the three sky captions instead of letting long or translated lines run off the frame.
    const fit = (name, size) => { fitWarning('tower ' + name + ' caption', topic[name], size, 1640); return key + '.' + name + ',{x:110,y:' ; };
    section = replaceOnce(section, '`It left\nthe slide in\nNovember 2025.`,{x:110,y:400,size:80,', fit('first', 80) + '400,size:__cinemaReferenceFit(' + key + '.first,80,1640,"display"),');
    section = replaceOnce(section, '`Doubling every\n3.6 months.`,{x:110,y:250,size:100,', fit('second', 100) + '250,size:__cinemaReferenceFit(' + key + '.second,100,1640,"display"),');
    section = replaceOnce(section, '"METR, November 2026"', key + '.source');
    section = replaceOnce(section, '`200 hours.\nJuly 2027, if the\ntrend just holds.`,{x:110,y:590,size:80,', fit('final', 80) + '590,size:__cinemaReferenceFit(' + key + '.final,80,1640,"display"),');
    section = replaceOnce(section, '"Everything before 2025 is at the very bottom."', key + '.finalSource');
    section = replaceOnce(section, 'c.add(V,ft,nt,Mt,Et);', `const __cinemaTowerNotice=i.text(${key}.ascentLabel,
      {x:110,y:980,size:26,font:"textMed",color:"#ffffff",valign:"middle"}),
      __cinemaTowerGround=i.text(${key}.ground,{x:110,y:918,size:47,font:"display",color:"#243039",maxWidth:1710,valign:"middle"}),
      __cinemaTowerBackdrop=new Qn({color:"#182130",order:0});
      c.add(__cinemaTowerBackdrop,V,ft,nt,Mt,Et,__cinemaTowerNotice,__cinemaTowerGround);`);
    section = replaceOnce(section, 'let It=bt.lin;if(V.show(', `let It=bt.lin;
      const __cinemaTowerA=et.beat>0?1:0;
      __cinemaTowerNotice.x=e.x0+58,__cinemaTowerNotice.y=e.y1-55,
      __cinemaTowerBackdrop.set(e.x0+36,e.y1-80,__cinemaTowerNotice.width+44,48).alpha(.8*__cinemaTowerA),
      __cinemaTowerNotice.show(__cinemaTowerA,{style:"blur"}),
      __cinemaTowerGround.show(et.beat===0?et.k(0,2.1,3.5,It):0,{style:"rise"}),
      It=bt.lin;if(V.show(`);
    return section;
  });
}
