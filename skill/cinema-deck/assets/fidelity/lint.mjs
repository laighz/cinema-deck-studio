// Caption lint: flags text that could stand in any talk. Warnings only; the build still succeeds.
// The rules follow references/writing.md.

const VAGUE = [
  // English
  /\bthe future\b/i, /\bgame[- ]?changer\b/i, /\bchanges? everything\b/i, /\beverything changes\b/i, /\bnew era\b/i,
  /\bbig(ger)? picture\b/i, /\bmore than ever\b/i, /\blet that sink in\b/i, /\bthink about it\b/i, /\bimagine (a|the|if)\b/i,
  /\bunlock(s|ing)?\b/i, /\bunleash/i, /\bjourney\b/i, /\brevolutioni[sz]/i, /\bthe power of\b/i, /\bat the end of the day\b/i,
  /\bin today'?s world\b/i, /\bnothing will (ever )?be the same\b/i, /\bwhat if\b/i, /\bit'?s (all )?about\b/i, /\bmatters\.?$/i,
  /\bthe key\b/i, /\bseamless/i, /\bparadigm\b/i, /\blandscape of\b/i, /\bdelve\b/i, /\bnavigat(e|ing) the\b/i,
  // German
  /\bdie zukunft\b/i, /\bgame-?changer\b/i, /\bverändert alles\b/i, /\balles verändert\b/i, /\bneue[ns]? ära\b/i, /\bdas große ganze\b/i,
  /\bmehr denn je\b/i, /\bstell dir vor\b/i, /\bstellt euch vor\b/i, /\bdenk mal\b/i, /\breise\b/i, /\brevolutionier/i, /\bim wandel\b/i,
  /\bpotenzial\b/i, /\bam ende des tages\b/i, /\bin der heutigen zeit\b/i, /\bnichts wird (mehr )?(so )?sein\b/i, /\bwas wäre,? wenn\b/i,
  /\bes geht um\b/i, /\bder schlüssel\b/i, /\bnahtlos/i, /\bparadigma/i, /\bspannend/i,
];
const CONTRAST = /\b(not|isn'?t|nicht|kein(e|en)?)\b[^.!?]{1,50}[,;:—–-]\s*(but|it'?s|sondern|es ist)\b/i;
const words = text => text.trim().split(/\s+/).filter(Boolean).length;
const hasNumber = text => /\d/.test(text);

export function lintCaptions(content, customIds = new Set()) {
  const warnings = [];
  for (const id of content.sequence) {
    const scene = content.scenes[id];
    if (!scene) continue;
    const beats = scene.beats || [];
    const fixed = !customIds.has(id);
    const anySource = beats.some(b => (b.source || '').trim());
    const anyFact = beats.some(b => hasNumber((b.caption || '') + (b.figure || '') + (b.unit || '')) || (b.source || '').trim());
    beats.forEach((beat, i) => {
      const where = id + '.beats[' + i + ']';
      const caption = (beat.caption || '').trim(), notes = (beat.notes || '').trim();
      const text = [beat.figure, beat.unit, caption, beat.written].filter(Boolean).join(' ');
      for (const rule of VAGUE) if (rule.test(text)) { warnings.push(where + ': "' + text.match(rule)[0] + '" fits any talk. Name the object, number or person on screen instead.'); break; }
      if (CONTRAST.test(text)) warnings.push(where + ': "not X, but Y" framing. State the fact directly.');
      if (/(\.\.\.|…)\s*$/.test(caption)) warnings.push(where + ': trailing ellipsis. End the sentence; let the next beat carry the suspense.');
      if (caption && words(caption) > (beat.figure ? 12 : 14)) warnings.push(where + ': ' + words(caption) + ' words. Keep captions under ~12 words; move the rest to notes.');
      if (!Array.isArray(content.facts) && hasNumber(text) && !anySource && !/illustrat|example|beispiel|annahme|assum/i.test(text + notes)) warnings.push(where + ': a number without a source line in this scene. Add "source", or mark it as an illustration.');
      if (!text && !(beat.written || '').trim() && ((beat.source || '').trim() || beat.fact || beat.facts)) warnings.push(where + ': the frame holds a source line and no sentence' + (id === content.sequence.at(-1) && i === beats.length - 1 ? ', and it is the last frame of the talk' : '') + '. Give it a caption, or name the words that stand in the picture: "written": "…".');
      if (!notes && caption) warnings.push(where + ': no speaker notes. Write what the presenter says while the beat plays.');
    });
    if (!fixed && !content.gallery && beats.length > 1 && !anyFact && id !== content.sequence.at(-1)) warnings.push(id + ': no beat has a number or a source line. Which concrete fact does this scene show? Put it in a caption or "figure".');   // the last scene may simply ask
  }
  return warnings;
}

// Placeholders from new-scene.mjs (or TODO notes) must not reach a finished deck.
export function placeholders(content) {
  const found = [];
  const check = (value, where) => { if (typeof value === 'string' && /<[^<>\n]{2,80}>|\bTODO\b|\bTBD\b|lorem ipsum/i.test(value)) found.push(where + ': ' + value); };
  for (const id of content.sequence) {
    const scene = content.scenes[id]; if (!scene) continue;
    check(scene.title, id + '.title');
    (scene.beats || []).forEach((beat, i) => ['caption', 'figure', 'unit', 'source', 'notes'].forEach(key => check(beat[key], id + '.beats[' + i + '].' + key)));
    const walk = (value, where) => Array.isArray(value) ? value.forEach((v, i) => walk(v, where + '[' + i + ']'))
      : value && typeof value === 'object' ? Object.entries(value).forEach(([k, v]) => walk(v, where + '.' + k)) : check(value, where);
    walk(scene.options, id + '.options');
  }
  return found;
}
