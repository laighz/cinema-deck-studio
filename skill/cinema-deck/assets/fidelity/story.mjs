// Storyline check: the topic JSON carries the argument, not only the scenes.
//
//   "story": {
//     "thesis": "One sentence the whole talk proves.",
//     "audience": "Who listens, where, what they already believe.",
//     "minutes": 6,
//     "action": "What the audience should do or think afterwards.",
//     "arc": { "hook": "kilo.1", "shock": "kilo.2", "why": "kilo.3", "escalation": ["land.1", "land.2"], "turn": "land.3", "act": "close.1" },
//     "callback": { "detail": "the single white plate", "plant": "kilo.1", "return": "close.3",
//                   "first": "what the detail means when it appears", "last": "what it means when it returns" }
//   }
// Beat references are "scene-id.n" with n counted from 1, as in the deck's #scene-n links.
// See references/storyline.md.

const ROLES = ['hook', 'shock', 'why', 'escalation', 'turn', 'act'];
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

/** What the presenter says aloud: the notes without stage directions in brackets on their own line and without the model credits. */
export const aloud = notes => String(notes || '').split('\n').filter(l => !/^\s*3D model: /.test(l) && !/^\s*\([^()]*\)\s*$/.test(l)).join('\n');

/** Seconds a beat holds the screen, and seconds its notes take to say (about 2.3 words a second, i.e. 140 per minute). */
export function beatSeconds(beat) {
  const shown = (beat.delay || 0) + (beat.dur ?? beat.seconds ?? 4) + (beat.hold ?? 3);
  const spoken = words(aloud(beat.notes)) / 2.3;
  return Math.max(shown, spoken);
}

export function deckSeconds(content) {
  let total = 0;
  for (const id of content.sequence) for (const beat of content.scenes[id]?.beats || []) total += beatSeconds(beat);
  return total;
}

export function checkStory(content) {
  const errors = [], warnings = [];
  const story = content.story;
  if (!story || typeof story !== 'object') {
    errors.push('story: add a "story" block with thesis, audience, minutes, action and callback (references/storyline.md).');
    return { errors, warnings };
  }
  for (const key of ['thesis', 'audience', 'action']) if (typeof story[key] !== 'string' || !story[key].trim()) errors.push('story.' + key + ': missing.');
  if (words(story.thesis) > 30) warnings.push('story.thesis: ' + words(story.thesis) + ' words. A thesis fits in one sentence of about 20 words.');
  if (!Number.isFinite(story.minutes) || story.minutes <= 0) errors.push('story.minutes: give the talk length in minutes.');

  // beat addresses in deck order
  const order = [];
  for (const id of content.sequence) (content.scenes[id]?.beats || []).forEach((_, i) => order.push(id + '.' + (i + 1)));
  const at = ref => order.indexOf(ref);
  const check = (ref, where) => {
    if (typeof ref !== 'string' || at(ref) < 0) { errors.push(where + ': "' + ref + '" is not a beat. Use "scene-id.n" (n from 1).'); return -1; }
    return at(ref);
  };

  const cb = story.callback;
  if (!cb || typeof cb !== 'object') errors.push('story.callback: plan the closing callback (detail, plant, return, first, last).');
  else {
    for (const key of ['detail', 'first', 'last']) if (typeof cb[key] !== 'string' || !cb[key].trim()) errors.push('story.callback.' + key + ': missing.');
    const p = check(cb.plant, 'story.callback.plant'), r = check(cb.return, 'story.callback.return');
    if (p >= 0 && r >= 0) {
      if (p >= r) errors.push('story.callback: plant it before it returns.');
      if (p > order.length * 0.4) warnings.push('story.callback.plant: plant the detail in the first third of the talk, so it has time to be forgotten.');
      if (r < order.length - 3) warnings.push('story.callback.return: bring the detail back in one of the last three beats.');
    }
  }

  if (story.arc) {
    let last = -1, lastRole = '';
    for (const role of ROLES) {
      const refs = [].concat(story.arc[role] ?? []);
      for (const ref of refs) {
        const i = check(ref, 'story.arc.' + role);
        if (i >= 0 && i < last) warnings.push('story.arc.' + role + ': comes before ' + lastRole + '. The arc runs hook → shock → why → escalation → turn → act.');
        if (i >= 0) { last = i; lastRole = role; }
      }
    }
    for (const role of ['hook', 'shock', 'turn', 'act']) if (story.arc[role] === undefined) warnings.push('story.arc.' + role + ': not placed. Which beat does this job?');
  } else warnings.push('story.arc: map the arc roles (hook, shock, why, escalation, turn, act) to beats so the order can be checked.');

  if (Number.isFinite(story.minutes) && story.minutes > 0) {
    const est = deckSeconds(content) / 60, want = story.minutes;
    if (est < want * 0.8 || est > want * 1.15) {   // too long is worse: somebody else is waiting
      warnings.push('story.minutes: the beats and notes take about ' + est.toFixed(1) + ' min, the talk is ' + want +
        ' min. ' + (est < want ? 'Add beats or notes' : 'Cut beats or notes') + ' (estimate: on-screen time or 140 spoken words a minute, whichever is longer).');
    }
  }
  return { errors, warnings };
}
