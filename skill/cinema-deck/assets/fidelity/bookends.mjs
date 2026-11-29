function replaceExactly(source, from, to, expected = 1) {
  const count = source.split(from).length - 1;
  if (count !== expected) throw new Error('Original opening or closing source changed near: ' + from.slice(0, 100));
  return source.replaceAll(from, () => to);
}

function inSection(source, from, to, apply) {
  const start = source.indexOf(from);
  const end = source.indexOf(to, start + from.length);
  if (start < 0 || end < 0) throw new Error('Could not find original scene boundaries for ' + from);
  return source.slice(0, start) + apply(source.slice(start, end)) + source.slice(end);
}

function replaceMatch(source, pattern, replacement) {
  if (!pattern.test(source)) throw new Error('Original opening or closing source changed near: ' + pattern);
  return source.replace(pattern, replacement);
}

function clean(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function first(...values) {
  return values.map(clean).find(Boolean) || '';
}

function trimLabel(value, length) {
  if (Array.from(value).length > length) {
    throw new Error('Shorten ' + JSON.stringify(value.slice(0, 70)) + ' to ' + length + ' characters for the original scene layout.');
  }
  return value;
}

function scriptValue(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function htmlText(value) {
  return value.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}

function normalizeChart(chart, opening, scene) {
  if (chart == null) return null;
  if (typeof chart !== 'object' || !Array.isArray(chart.points) || chart.points.length < 2 || chart.points.length > 120) {
    throw new Error('chart.points needs 2 to 120 measured or explicitly illustrative points.');
  }
  const source = first(chart.source, scene?.beats?.[2]?.source);
  if (!source) throw new Error('Include chart.source to identify the data or label an illustrative series.');
  const points = chart.points.map((point, i) => {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y) ||
        Math.abs(point.x) > 1e100 || Math.abs(point.y) > 1e100 ||
        (i > 0 && point.x <= chart.points[i - 1].x)) {
      throw new Error('Chart x values must be finite and strictly increasing, and y values must be finite.');
    }
    return { x: point.x, y: point.y, label: clean(point.label) || '' };
  });
  return {
    title: first(chart.title, opening.chartTitle, 'The evidence'),
    source, points,
    xLabel: first(chart.xLabel),
    yLabel: first(chart.yLabel),
  };
}

function prepareBookends(content) {
  const opening = content.opening || {};
  const closing = content.closing || {};
  const office = content.scenes?.office || {};
  const questions = content.scenes?.questions || {};
  const openBeats = office.beats || [];
  const closeBeats = questions.beats || [];
  const title = first(office.title, openBeats[0]?.caption, content.title, 'A closer look');
  const thesis = first(opening.thesis, openBeats[2]?.caption, title);
  const word = trimLabel(first(opening.montageWord, 'Look.'), 24);
  const wordStem = word.replace(/[.!?…。！？]+$/u, '') || word;
  const subtitles = first(opening.subtitle, openBeats[0]?.source, 'An overview');
  const chart = normalizeChart(content.chart, opening, office);
  const agenda = opening.agenda == null ? ['The question', 'A closer look', 'What we can do']
    : Array.isArray(opening.agenda) ? opening.agenda : null;
  if (!agenda || agenda.length > 5 || agenda.some(item => !clean(item))) {
    throw new Error('opening.agenda must be a list of up to five short, non-empty lines.');
  }
  const closeTitle = first(closing.title, questions.title, closeBeats[0]?.caption, 'Any questions?');
  const fake = trimLabel(first(closing.fake, closeBeats[1]?.caption, 'I have one.'), 72);
  const ask = trimLabel(first(closing.ask, closeBeats[2]?.caption, 'What would you do next?'), 160);
  const tilt = closing.tilt ?? 1;
  if (!Number.isFinite(tilt) || Math.abs(tilt) > 3) throw new Error('closing.tilt must be between -3 and 3 degrees.');
  const note = (beat, fallback) => first(beat?.notes, fallback);
  const locale = first(content.locale, 'en');
  try { new Intl.NumberFormat(locale); } catch { throw new Error('Use a valid language tag for locale.'); }
  return {
    topicTitle: first(content.title, title),
    opening: {
      title, subtitle: subtitles, thesis, word, locale,
      upper: wordStem.toLocaleUpperCase(locale), lower: word.toLocaleLowerCase(locale),
      lowerStem: wordStem.toLocaleLowerCase(locale),
      agenda: agenda.map(clean),
      agendaTitle: trimLabel(first(opening.agendaTitle, openBeats[1]?.caption, 'Agenda'), 48),
      critique: trimLabel(first(opening.critique, 'This slide is bad.'), 72),
      repair: trimLabel(first(opening.repair, 'I can fix it.'), 72),
      chartTitle: first(content.chart?.officeTitle, opening.chartTitle, 'A rough sketch'),
      sketchLabel: first(opening.sketchLabel, 'Illustration'),
      source: first(openBeats[2]?.source),
      notes: [
        note(openBeats[0], '(Read the title plainly and pause.)'),
        note(openBeats[1], '(Read the agenda, then give the visual interruption time to land.)'),
        note(openBeats[2], chart ? 'Connect the chart to the question that drives the talk.' : thesis),
      ],
    },
    closing: {
      title: closeTitle, fake, ask, tilt,
      notes: [
        note(closeBeats[0], '(Let the room settle.)'),
        note(closeBeats[1], '(Wait for the typed line.)'),
        note(closeBeats[2], ask + ' (Leave the question on screen.)'),
      ],
    },
    chart,
  };
}

function drawTopicCard(ctx, width, height) {
  const config = __cinemaBookends.opening, chart = __cinemaBookends.chart;
  function write(value, x, y, max, variant, size, color) {
    ctx.fillStyle = color;
    ctx.font = Ln(variant, size);
    ctx.fillText(value, x, y, max);
  }
  function wrap(value, limit) {
    const rows = [];
    let row = '';
    for (const { segment } of new Intl.Segmenter(config.locale, { granularity: 'word' }).segment(value)) {
      if (row.trim() && ctx.measureText(row + segment).width > limit) {
        rows.push(row.trim());
        row = segment.trimStart();
      } else row += segment;
    }
    if (row.trim()) rows.push(row.trim());
    return rows;
  }
  ctx.save();
  ctx.scale(width / 1920, height / 1080);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.textAlign = 'left';
  if (!chart) {
    let size = 84;
    let rows;
    do {
      ctx.font = Ln('display', size);
      rows = wrap(config.thesis, 1640);
      if (rows.length <= 4 || size <= 42) break;
      size -= 7;
    } while (true);
    ctx.fillStyle = '#d4331a';
    ctx.fillRect(110, 291, 138, 8);
    rows.forEach((row, i) => write(row, 110, 400 + i * (size * 1.36), 1640, 'display', size, '#15181d'));
    if (config.source) write(config.source, 112, 440 + rows.length * size * 1.36, 1650, 'text', 33, '#7d848e');
    ctx.restore();
    return;
  }
  write(chart.title, 106, 116, 1700, 'display', 54, '#15181d');
  write(chart.source, 110, 178, 1650, 'text', 33, '#7d848e');
  const points = chart.points;
  const minX = points[0].x, maxX = points.at(-1).x;
  const minY = Math.min(0, ...points.map(p => p.y)), maxY = Math.max(0, ...points.map(p => p.y));
  const actualMin = minY === maxY ? -1 : minY, actualMax = minY === maxY ? 1 : maxY;
  const x0 = 205, x1 = 1818, y0 = 925, y1 = 263;
  const px = n => x0 + (x1 - x0) * (n - minX) / (maxX - minX);
  const py = n => y0 - (y0 - y1) * (n - actualMin) / (actualMax - actualMin);
  const number = new Intl.NumberFormat(config.locale, { maximumSignificantDigits: 4 });
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = actualMin + (actualMax - actualMin) * i / 4, y = py(value);
    ctx.fillStyle = '#e1e4e9';
    ctx.fillRect(x0, y - 1, x1 - x0, 2);
    write(number.format(value), x0 - 14, y + 9, 140, 'text', 25, '#7d848e');
  }
  ctx.fillStyle = '#a8b0b8';
  ctx.fillRect(x0, py(0) - 1, x1 - x0, 2);
  ctx.strokeStyle = '#d4331a';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((point, index) => index ? ctx.lineTo(px(point.x), py(point.y)) : ctx.moveTo(px(point.x), py(point.y)));
  ctx.stroke();
  for (const [i, point] of points.entries()) {
    const x = px(point.x), y = py(point.y);
    ctx.fillStyle = '#d4331a';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, 2 * Math.PI); ctx.fill();
    if (point.label) {
      ctx.textAlign = i === 0 ? 'left' : 'right';
      write(point.label, x + (i === 0 ? 12 : -12), y - 24, 365, 'textBold', 29, '#15181d');
    }
  }
  ctx.textAlign = 'center';
  const ticks = Math.ceil(points.length / 7);
  for (let i = 0; i < points.length; i++) {
    if (i % ticks === 0 || i === points.length - 1) {
      write(number.format(points[i].x), px(points[i].x), 977, 175, 'text', 25, '#7d848e');
    }
  }
  if (chart.xLabel) write(chart.xLabel, (x0 + x1) / 2, 1041, 855, 'text', 30, '#7d848e');
  if (chart.yLabel) {
    ctx.textAlign = 'left';
    write(chart.yLabel, 110, 239, 1750, 'text', 26, '#7d848e');
  }
  ctx.restore();
}

function fitTopicWord(value, family, size, max) {
  const ctx = __cinemaMeasure || (__cinemaMeasure = document.createElement('canvas').getContext('2d'));
  ctx.font = Ln(family, size);
  return Math.min(size, size * max / (ctx.measureText(value).width || 1));
}

export function patchBookends(source, content = {}) {
  const cfg = prepareBookends(content);
  const intro = '__cinemaBookends.opening';
  const close = '__cinemaBookends.closing';
  let result = replaceMatch(source, /(<title>)[\s\S]*?(<\/title>)/i,
    (_match, a, b) => a + htmlText(cfg.topicTitle) + b);
  result = replaceExactly(result, 'function X3(){', 'const __cinemaBookends=' + scriptValue(cfg) +
    ';let __cinemaMeasure;const __cinemaTopicCard=' + drawTopicCard.toString() +
    ',__cinemaFitWord=' + fitTopicWord.toString() + ';function X3(){');
  result = inSection(result, 'function X3(){', 'function Y3(i)', introChart => {
    introChart = replaceExactly(introChart, '"AI Progress (Projected)"', intro + '.chartTitle');
    introChart = replaceExactly(introChart, 'String(2020+h*10)', 'String(h+1)');
    return replaceExactly(introChart, '"Series 1",370,564', intro + '.sketchLabel,370,564,305');
  });
  result = inSection(result, 'function Y3(i)', 'var Kf=', montage => {
    montage = replaceExactly(montage, '"I can fix it."',intro + '.repair');
    montage = replaceExactly(montage, '"Better."', intro + '.word', 3);
    montage = replaceExactly(montage, '"BETTER"', intro + '.upper');
    montage = replaceExactly(montage, '"better."', intro + '.lower');
    montage = replaceExactly(montage, '"better"', intro + '.lowerStem');
    montage = replaceExactly(montage, '"better than better than better than better than better"',
      'Array.from({length:5},()=>'+intro+'.lowerStem).join(" ")');
    montage = replaceExactly(montage, '"better ".repeat(80)', '('+intro+'.lowerStem+" ").repeat(80)');
    const sizes = [
      [intro + '.repair', 'textBold', 170, 1500],
      [intro + '.word', 'textBold', 400, 1540],
      [intro + '.word', 'serifIt', 560, 1500],
      [intro + '.lower', 'pixel', 210, 1510],
      [intro + '.lowerStem', 'jb', 330, 1540],
    ];
    for (const [term, font, size, width] of sizes) {
      const start = montage.indexOf('i.text(' + term + ',');
      if (start < 0) throw new Error('Could not fit the original typography variant ' + font);
      const before = montage.slice(0, start);
      const after = montage.slice(start);
      montage = before + replaceMatch(after, new RegExp('size:' + size + ',font:"' + font + '"'),
        'size:__cinemaFitWord('+term+',"'+font+'",'+size+','+width+'),font:"'+font+'"');
    }
    return montage;
  });
  result = inSection(result, 'wA=["Introduction"', 'var My={id:"tower"', office => {
    office = replaceExactly(office, 'wA=["Introduction","Benefits and challenges","Best practices","Next steps","Questions"]',
      'wA=' + intro + '.agenda');
    office = replaceExactly(office, '"The Future of AI"', intro + '.title', 2);
    office = replaceExactly(office, '"An Overview"', intro + '.subtitle');
    office = replaceExactly(office, '"Agenda"', intro + '.agendaTitle', 4);
    office = replaceExactly(office, '"This slide is bad."', intro + '.critique', 3);
    office = replaceExactly(office, '"I can fix it."', intro + '.repair');
    office = replaceExactly(office, 'Math.max(0,6-Math.floor((Z-1.9)*12))',
      'Math.max(0,Math.ceil('+intro+'.agendaTitle.length*(1-Ct((Z-1.9)/.6))))');
    office = replaceExactly(office, 'L('+intro+'.critique,2.5,Z)', 'L('+intro+'.critique,2.5,Z,Math.max(17,'+intro+'.critique.length/2))');
    office = replaceExactly(office, 'Math.max(0,18-Math.floor((Z-7.4)*34))',
      'Math.max(0,Math.ceil('+intro+'.critique.length*(1-Ct((Z-7.4)/.57))))');
    office = replaceExactly(office, 'L('+intro+'.repair,8,Z,20)', 'L('+intro+'.repair,8,Z,Math.max(20,'+intro+'.repair.length/.95))');
    office = replaceExactly(office, '$f(w.getContext("2d"),H,Y,{})', '__cinemaTopicCard(w.getContext("2d"),H,Y)');
    office = replaceExactly(office, 'size:96,font:"arial"', 'size:__cinemaFitWord('+intro+'.title,"arial",96,1640),font:"arial"');
    office = replaceExactly(office, 'size:44,font:"arial"', 'size:__cinemaFitWord('+intro+'.subtitle,"arial",44,1450),font:"arial"');
    office = replaceExactly(office, 'size:46,font:"arial"', 'size:__cinemaFitWord(Z,"arial",46,840),font:"arial"');
    office = replaceMatch(office, /notes:\[[\s\S]*?\],create\(i\)/,
      'notes:'+intro+'.notes,create(i)');
    return office;
  });
  result = inSection(result, 'var qb={id:"questions"', ';var na=i=>', closing => {
    closing = replaceExactly(closing, '"Any questions?"', close + '.title', 2);
    closing = replaceExactly(closing, '"I have one."', close + '.fake');
    closing = replaceExactly(closing, '"What do you want?"', close + '.ask');
    closing = replaceExactly(closing, '{dur:12,hold:8,page:"1"}',
      '{dur:Math.max(12,1.5+'+close+'.ask.length/11+6.4),hold:8,page:"1"}');
    closing = replaceExactly(closing, 'size:96,font:"arial"',
      'size:__cinemaFitWord('+close+'.title,"arial",96,1630),font:"arial"');
    closing = replaceExactly(closing, 'size:60,font:"arial"',
      'size:__cinemaFitWord('+close+'.ask.length>'+close+'.fake.length?'+close+'.ask:'+close+'.fake,"arial",60,1530),font:"arial"');
    closing = replaceExactly(closing, 'Math.floor((T-1.5)*9)',
      'Math.floor((T-1.5)*Math.max(9,m.length/2.3))');
    closing = replaceExactly(closing, 'm.length-Math.floor(_*22)',
      'm.length-Math.floor(_*Math.max(22,m.length/.84))');
    closing = replaceExactly(closing, 'M=-Y*Math.PI/180', 'M=-Y*'+close+'.tilt*Math.PI/180');
    closing = replaceExactly(closing, 'w=1-.035*Y', 'w=1-.035*Y*Math.abs('+close+'.tilt)');
    closing = replaceExactly(closing, 'S("tilt",Y>.02', 'S("tilt",Y>.02&&'+close+'.tilt!==0');
    return replaceMatch(closing, /notes:\[[\s\S]*?\],create\(i\)/, 'notes:'+close+'.notes,create(i)');
  });
  return result;
}
