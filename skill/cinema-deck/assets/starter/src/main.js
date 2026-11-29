import config from 'cinema:deck';
import { createDeck } from './engine/deck.js';
import { boot } from './engine/ui.js';
import { createAudio } from './engine/audio.js';
import { transitions } from './transitions/index.js';
import { makeHook } from './scenes/hook.js';
import { makeQuestions } from './scenes/questions.js';
import { boat, loop } from './scenes/water-loop.js';
import { calendar, lamp, aim, futures } from './scenes/canvas-worlds.js';
import { tower, swarm, dominoes, selectall, pile } from './scenes/worlds.js';

const { chart, opening, locale } = config;
const builders = {
  office(spec) {
    const header = chart || { officeTitle: spec.beats[1].caption || opening.agendaTitle,
      title: opening.thesis, sub: spec.beats[2].source, pts: [], labels: [] };
    return makeHook({ spec, title: spec.title, subtitle: opening.subtitle, agenda: opening.agenda,
      agendaTitle: opening.agendaTitle, bad: opening.critique, fix: opening.repair, word: opening.montageWord,
      chart: { ...header, locale, sketchLabel: spec.options.sketchLabel },
      notes: spec.beats.map(beat => beat.notes) });
  },
  tower(spec) { return tower(spec, chart ? { ...chart, locale } : null, opening); },
  boat, loop, swarm, dominoes, calendar, lamp, selectall, aim, futures, pile,
  questions(spec) {
    return makeQuestions({ spec, title: spec.title, fake: spec.beats[1].caption || 'I have one.',
      ask: spec.beats[2].caption || opening.thesis, tilt: spec.options.tilt === 0 ? 0 : 1,
      notes: spec.beats.map(beat => beat.notes) });
  },
};
const scenes = config.scenes.map(spec => builders[spec.kind](spec));
const audio = createAudio({ beds: Object.fromEntries(scenes.map(s => [s.id, s.bed])), volume: config.sound });
boot({ createDeck, scenes, transitions, audio }).catch(error => {
  console.error(error);
  const message = document.createElement('div');
  message.className = 'help';
  message.setAttribute('role', 'alert');
  message.textContent = 'The presentation could not start. Try reloading the HTML in the browser.';
  document.getElementById('ui').append(message);
});
