// Ideas before tools: the shots of a deck, invented by somebody who has not seen the tools, chosen by somebody who does not know whose they are.
//
// node ideas.mjs form topic.json ideas/      writes ideas/own.md, a form with three empty shots for every claim. Fill it in before you open any other guide
// node ideas.mjs brief topic.json ideas/     writes ideas/brief.md: every claim with its audience and fact, and the task. Give it to an agent without any context.
//                                            It writes ideas/strangers.md, a numbered list.
// node ideas.mjs mix topic.json ideas/       pairs the strangers' shots with your own (board.<scene>.shot): ideas/judge-a.md and, sides swapped, ideas/judge-b.md
// node ideas.mjs count topic.json ideas/     reads ideas/verdict-a.json and verdict-b.json and says which shot to take
//
// Why: measured on 24 claims of seven decks. Two blind judges preferred the shot of a stranger who got one page of claims to the shot the author had built, in 25 of 28
// cases for the weakest scenes and in 13 of 20 for the strongest. The author, who knew the templates and the library, thought in props.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const text = v => typeof v === 'string' ? v.trim() : '', line = s => text(s).replace(/\s+/g, ' ');
const coin = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 13) & 1; };

/** The scenes that need a shot: id, claim and the fact behind it, in deck order. */
export function claims(topic) {
  const facts = new Map((topic.facts || []).map(f => [f.id, f]));
  return topic.sequence.filter(id => text(topic.board?.[id]?.claim)).map(id => { const b = topic.board[id], f = facts.get(b.fact || (b.beats || []).map(x => x?.fact).find(Boolean));
    return { id, claim: line(b.claim), fact: f && !f.illustration ? [line(f.claim), [f.value, f.unit].filter(v => v !== undefined && v !== '').join(' ')].filter(Boolean).join(': ') : '' }; });
}
export function brief(topic) {
  const s = topic.story || {}, all = claims(topic); if (!all.length) throw new Error('write the claims first: board.<scene>.claim for every scene.');
  return `You are the art director of a talk. It is made of animated scenes on a big screen, one scene per claim, two or three clicks each. Any place, any scale, any light, it will look real.

Who listens: ${line(s.audience) || 'a general audience'}
What the talk wants: ${line(s.thesis)}

The claims, in the order of the talk:

${all.map((c, i) => `${i + 1}. ${c.claim}${c.fact ? `\n   Checked fact: ${c.fact}` : ''}`).join('\n')}

For every claim write the best scene you can think of. The audience should be able to guess the claim with the words covered and retell the scene tomorrow.

- Something happens in it to a thing or in a place these listeners know, and it cannot be undone.
- Nothing stands for a number: no columns as high as the value, no rows to count, no figures that change colour, no list that writes itself.
- The scenes follow each other. Change the place, the light and the scale from one to the next. One thing from the first scene comes back in the last and means something else.
- People only as a hand at the edge, a shadow, somebody from behind or far away. No faces, no acting: what people do shows in the things they touch.

Format: a numbered list, 1 to ${all.length}, each entry 35 to 45 words in plain present tense. Only what is seen: the first picture, what happens, where it ends. No interpretation, no camera words, no captions, no words like "stunning".
`;
}
/** The form for an author who works alone: three shots per claim from three sides, then a choice. */
export function form(topic) {
  const all = claims(topic); if (!all.length) throw new Error('write the claims first: board.<scene>.claim for every scene.');
  return `# Three shots per claim

Written before any template, world, recipe, example or model was opened. 35 to 45 words each, present tense, only what is seen: the first picture, what happens, where it ends.
Strike every shot whose things only stand for numbers, every one that would work for another topic, every one that shows a thing on display. Mark the winner with a star: the one a stranger could retell tomorrow. It goes into board.<scene>.shot, the best loser and why it lost into board.<scene>.over.

` + all.map((c, i) => `## ${i + 1}. ${c.claim}
${c.fact ? c.fact + '\n' : ''}
a  (the force of the claim acts on one familiar thing until something gives way)

b  (a place no camera reaches: inside it, under it, a year in one breath, the whole real amount in one real place)

c  (the second in which it happens to somebody like the listener, seen through the thing they touch)

why the winner wins:
`).join('\n');
}
export function shots(md) { const out = new Map(); for (const m of String(md).matchAll(/^\s*(\d+)[.)]\s+([\s\S]*?)(?=^\s*\d+[.)]\s|(?![\s\S]))/gm)) out.set(+m[1], line(m[2].replace(/\*\*/g, ''))); return out; }
/** Two sheets for two judges: the same pairs, the sides swapped in the second. */
export function mix(topic, md) {
  const theirs = shots(md), all = claims(topic), key = {}, a = [], b = [];
  all.forEach((c, i) => { const own = line(topic.board[c.id].shot), other = theirs.get(i + 1); if (!own || !other) return; const first = coin(c.id + own) ? ['own', 'stranger'] : ['stranger', 'own'], pick = { own, stranger: other };
    key[i + 1] = { id: c.id, a: first, b: [...first].reverse() }; const sheet = side => `## Claim ${i + 1}\n${c.claim}\n\n**X.** ${pick[side[0]]}\n\n**Y.** ${pick[side[1]]}\n`; a.push(sheet(first)); b.push(sheet([...first].reverse())); });
  const s = topic.story || {}, head = `A talk for: ${line(s.audience)}\n\nUnder each claim stand two animated scenes, X and Y, for the big screen. Imagine both well made. For every claim choose as somebody in the audience: which one could you retell tomorrow, from which one could you guess the claim with the words covered, which one would make you sit up? A scene that would work for another topic is worth less. Do not favour longer or prettier wording.\n\nAnswer as JSON: {"1": {"better": "X", "why": "one short sentence"}, ...}\n`;
  return { key, a: [head, ...a].join('\n'), b: [head, ...b.reverse()].join('\n') };
}
export function count(key, va, vb) {
  return Object.entries(key).map(([n, k]) => { const take = [['a', va], ['b', vb]].map(([j, v]) => { const x = text(v?.[n]?.better).toUpperCase(); return x === 'X' ? k[j][0] : x === 'Y' ? k[j][1] : null; }), why = [va, vb].map(v => line(v?.[n]?.why)).filter(Boolean);
    return { n: +n, id: k.id, take: take[0] && take[0] === take[1] ? take[0] : 'open', why }; });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, file, dir = 'ideas'] = process.argv.slice(2), stop = m => { console.error('Cinema Deck: ' + m); process.exit(1); };
  if (!['form', 'brief', 'mix', 'count'].includes(cmd) || !file) stop('Usage: node ideas.mjs form|brief|mix|count topic.json [folder]');
  const topic = JSON.parse(await readFile(resolve(file), 'utf8')), at = n => join(resolve(dir), n), read = async n => readFile(at(n), 'utf8').catch(() => stop('there is no ' + join(dir, n) + '.'));
  await mkdir(resolve(dir), { recursive: true });
  try {
    if (cmd === 'form') { if (await readFile(at('own.md'), 'utf8').catch(() => '')) stop(join(dir, 'own.md') + ' exists already.'); await writeFile(at('own.md'), form(topic)); console.log(join(dir, 'own.md') + ': ' + claims(topic).length + ' claims, three shots each. Fill it in now, before you open another guide.'); }
    if (cmd === 'brief') { await writeFile(at('brief.md'), brief(topic)); console.log(join(dir, 'brief.md') + ': ' + claims(topic).length + ' claims. Give the file to an agent that knows nothing of this skill and let it write ' + join(dir, 'strangers.md') + '. Write your own shots into board.<scene>.shot before you read it.'); }
    if (cmd === 'mix') { const m = mix(topic, await read('strangers.md')), n = Object.keys(m.key).length; if (!n) stop('no claim has both shots: yours in board.<scene>.shot and one in ' + join(dir, 'strangers.md') + '.');
      await writeFile(at('judge-a.md'), m.a); await writeFile(at('judge-b.md'), m.b); await writeFile(at('key.json'), JSON.stringify(m.key, null, 1)); console.log(n + ' pairs. Two judges, one sheet each: judge-a.md → verdict-a.json, judge-b.md → verdict-b.json. Neither may see key.json.'); }
    if (cmd === 'count') { const r = count(JSON.parse(await read('key.json')), JSON.parse(await read('verdict-a.json')), JSON.parse(await read('verdict-b.json')));
      for (const x of r) console.log(String(x.n).padStart(2) + '  ' + x.id.padEnd(14) + ({ own: 'keep yours', stranger: 'take the stranger\'s', open: 'the judges differ: take the one that needs no explanation' })[x.take] + (x.why.length ? '\n      ' + x.why.join('\n      ') : ''));
      console.log('\nWrite the winner into board.<scene>.shot and the loser, with the reason, into board.<scene>.over. Then make the frames of the storyboard from the shot, and only then look for the technique.'); }
  } catch (e) { stop(e.message); }
}
