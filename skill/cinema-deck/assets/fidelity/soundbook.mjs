// The sound book: what every scheme, place, song and effect of sound.mjs is, and what it is for. One source for the sound board
// (sounds.mjs), the JSON schema (sound.schema.json), the lint and references/sound.md. test-tools checks that nothing is missing.
// `from` names the bed of the reference a scheme was taken from; it stays in the repo and never reaches a deck.

/** How the sound of a scene behaves from its first beat to its last. One per scene, instead of a song. */
export const SCHEMES = {
  figure: { from: 'office', says: 'Something is put together piece by piece.', beats: 'First beat: only the place. Every further beat, and every effect the scene plays, adds a note to a small figure.', place: 'office', role: 'opening, building an idea' },
  climb: { from: 'tower', says: 'It keeps growing and there is no top.', beats: 'An endless rise, faster with every beat. Last beat: everything falls away to a thin line.', place: 'city', role: 'growth, cost, scale' },
  trial: { from: 'boat', says: 'Something strains, and then it holds.', beats: 'Two notes rub against each other, louder with every beat. Last beat: one hit, then a wide open chord.', place: 'storm', role: 'conflict and relief' },
  echo: { from: 'loop', says: 'The same thing happens at every size.', beats: 'One tune, joined by itself at half and double speed. Last beat: an endless fall through all speeds.', place: null, role: 'patterns, feedback, self-reference' },
  gather: { from: 'swarm', says: 'One becomes many.', beats: 'Single voices, then dozens, talking in the notes of the theme.', place: null, role: 'crowds, adoption, networks' },
  dread: { from: 'dominoes', says: 'A small thing has started something big.', beats: 'A quiet room with little knocks. Seven seconds into the second beat a low chord is there that was not there before.', place: 'library', role: 'risk, chain reactions' },
  deadline: { from: 'calendar', says: 'Time is running out.', beats: 'The clock slows down while everything between its ticks gets faster.', place: 'office', role: 'pressure, schedules, limits' },
  dawn: { from: 'lamp', says: 'After a long dark there is light.', beats: 'A few glass notes. Last beat: a sunrise of sixteen voices over nine seconds.', place: 'night', role: 'discovery, solution, hope' },
  flood: { from: 'selectall', says: 'It gets so much that it turns into one thing.', beats: 'A breathing chord, twice as fast every few seconds, until it stands still as one tone.', place: null, role: 'overload, mass, saturation' },
  miss: { from: 'aim', says: 'A small error grows with the distance.', beats: 'One steady tone, a second one drifts away and beats against it. Last beat: nearly silent.', place: null, role: 'precision, error, misunderstanding' },
  fork: { from: 'futures', says: 'There are two ways this can go.', beats: 'A machine in the left ear, a garden in the right. The last beat (or ctx.audio.param(\'mix\', 0…1)) decides.', place: null, role: 'choice, comparison of futures' },
  rewind: { from: 'pile', says: 'Look at what it was before.', beats: 'The theme backwards, slower and slower.', place: 'library', role: 'memory, consequence, cleaning up' },
  open: { from: 'questions', says: 'Your turn.', beats: 'The place alone. After five quiet seconds one soft unfinished tone.', place: 'office', role: 'questions, last slide' },
  reveal: { from: null, says: 'And there it is.', beats: 'One held note, brighter with every beat. Last beat: a hit, then the theme in full.', place: null, role: 'result, product, name' },
  work: { from: null, says: 'This is how it is made.', beats: 'The scene\'s own noises (`tools`) fall into step, one more with every beat, the theme walks in the bass.', place: 'machine', role: 'process, production, routine' },
};

/** What the room sounds like. Runs under a scheme or a song, or alone. */
export const PLACES = {
  canteen: 'Many people eating: voices, cutlery, a chair, far away the till.', kitchen: 'Extractor hood, a knife on a board, something in the pan.', office: 'Air conditioning, keyboards, a printer now and then.', library: 'A clock, pages, a pencil, somebody coughs.', lab: 'Freezer hum, a slow beep, bubbles in glass.', crowd: 'A full hall before it starts.',
  street: 'Cars passing, footsteps, a horn.', city: 'The town from high up: a low roar, sirens far away.', train: 'Rolling, a joint in the rail every second.', machine: 'A hall with a press, a robot arm and steam.', servers: 'Fans and relays.', field: 'Wind over grass, birds, bees, cattle far off.', forest: 'Leaves, birds, a woodpecker, a trunk creaks.',
  snow: 'Almost nothing, gusts, ice settling.', night: 'Crickets on both sides, an owl.', rain: 'Rain on leaves and on a roof, thunder far away.', storm: 'Gusts, thunder, wood under load.', shore: 'Waves every six seconds, gulls.', underwater: 'Pressure, bubbles, a whale.', cave: 'Drops with a long tail.', fire: 'Crackling, embers.', space: 'A low station hum, a ping.',
};

/** Pieces of music. All of them play the deck's own theme; the moods of the beats decide how many voices join. */
export const SONGS = {
  stroll: 'Marimba and bass out for a walk. Everyday life, light humour.', clockwork: 'Ticks, glass and plucks. Systems, plans, numbers that add up.', pulse: 'Bass and strings with a kick. Progress, technology, momentum.', drift: 'Slow chords, single glass notes. Space, nature, thinking.', nocturne: 'Felt piano. A personal story, loss, honesty.', elegy: 'Strings and one singing line. Damage, farewell, respect.', march: 'Drums, low strings, horns. Power, effort, a fight.',
  chase: 'Short bows, always a step higher. Competition, urgency.', lullaby: 'A music box. Childhood, animals, irony.', anthem: 'Organ, strings and horns. The high point, the call to act.', groove: 'Bass riff and claps. Money, food, attitude.', weave: 'Two marimbas drift apart and meet again. Patterns, variation.', suspense: 'A heartbeat and a semitone. Danger, waiting.',
};

/** What the music does at a beat. */
export const MOODS = { hint: 'a few notes', build: 'voices join', full: 'everybody plays', hush: 'only the place is left', drop: 'cut off, one low hit, then nothing', slow: 'the music runs down', rush: 'the music runs away' };

/** One-shot effects, by what makes the noise. The first group is the reference's own. */
export const EFFECTS = {
  'from the reference': ['tick', 'click', 'type', 'select', 'delete', 'whoosh', 'thud', 'snap', 'riser', 'boom', 'shimmer', 'pop', 'drip', 'creak', 'wave', 'paper', 'slam', 'domino', 'bell', 'sub', 'rise', 'splash'],
  animals: ['cluck', 'moo', 'bark', 'chirp', 'gull', 'owl', 'buzz'],
  'shop and table': ['register', 'coin', 'print', 'drawer', 'clink', 'plate', 'tray'],
  room: ['chair', 'door', 'knock', 'switch'],
  'paper and hand': ['stamp', 'write', 'scissors', 'rip', 'page', 'tap', 'match'],
  kitchen: ['crackle', 'sizzle', 'chop', 'pour', 'bubble'],
  outside: ['step', 'snowstep', 'gravel', 'rustle', 'rocks', 'ice', 'gust', 'thunder'],
  machines: ['gear', 'servo', 'engine', 'horn', 'pass', 'beep', 'alarm', 'shutter', 'spark', 'steam', 'press'],
  body: ['heart', 'breath', 'applause'],
  signals: ['chime', 'ping', 'gong', 'swell', 'fall', 'tada', 'wrong', 'count', 'glitch', 'spring', 'bounce'],
};

/** What a stranger should hear, in plain words: listen.mjs plays every part to a model that knows real recordings and asks which of
 *  these sentences fits. Only parts that copy something real stand here; the rest (select, sub, swell, count …) has no real model. */
export const HEARD = {
  effects: {
    tick: 'a clock ticking', click: 'a computer mouse click', type: 'typing on a computer keyboard', whoosh: 'a fast whoosh', thud: 'a heavy thud on the floor', snap: 'something snapping in two', boom: 'a deep cinematic boom', pop: 'a short pop', drip: 'a drop of water falling', creak: 'wood creaking', wave: 'an ocean wave breaking on the shore',
    paper: 'paper being handled', slam: 'a door slamming shut', domino: 'a domino falling over', bell: 'a bell ringing', splash: 'a splash in water', riser: 'a rising riser building tension', shimmer: 'a magical shimmer of small bells',
    cluck: 'a chicken clucking', moo: 'a cow mooing', bark: 'a dog barking', chirp: 'a small bird chirping', gull: 'a seagull calling', owl: 'an owl hooting', buzz: 'a fly buzzing',
    register: 'an old cash register opening with a ring', coin: 'a coin dropped on a table', print: 'a receipt printer printing', drawer: 'a drawer sliding shut', clink: 'two glasses clinking', plate: 'a plate put down on a table', tray: 'a tray set down on a counter',
    chair: 'a chair scraping over the floor', door: 'a door closing', knock: 'somebody knocking on a door', switch: 'a light switch being flipped',
    stamp: 'a rubber stamp hitting paper', write: 'a pen writing on paper', scissors: 'scissors cutting paper', rip: 'paper being torn', page: 'a page of a book being turned', tap: 'a finger tapping on wood', match: 'a match being struck',
    crackle: 'a fire crackling', sizzle: 'food sizzling in a frying pan', chop: 'a knife chopping on a cutting board', pour: 'water being poured into a glass', bubble: 'bubbles rising in water',
    step: 'a single footstep', snowstep: 'a footstep in snow', gravel: 'a footstep on gravel', rustle: 'leaves rustling', rocks: 'rocks tumbling down', ice: 'ice cracking', gust: 'a gust of wind', thunder: 'thunder',
    gear: 'a gear mechanism ratcheting', servo: 'a small robot motor moving', engine: 'a car engine running', horn: 'a car horn honking', pass: 'a car driving past', beep: 'an electronic beep', alarm: 'an alarm going off', shutter: 'a camera shutter', spark: 'an electric spark', steam: 'steam hissing out of a pipe', press: 'an industrial press stamping metal',
    heart: 'a heartbeat', breath: 'somebody breathing', applause: 'an audience clapping', chime: 'a door chime', ping: 'a sonar ping', gong: 'a gong being struck', tada: 'a short triumphant fanfare', wrong: 'a buzzer for a wrong answer', glitch: 'a digital glitch', spring: 'a metal spring boinging', bounce: 'a ball bouncing on the floor',
  },
  places: {
    canteen: 'a busy canteen with many voices and cutlery', kitchen: 'somebody cooking in a kitchen', office: 'a quiet office with keyboards', library: 'a quiet room with a ticking clock', lab: 'a laboratory with humming machines and beeps', crowd: 'a large crowd of people talking in a hall',
    street: 'a city street with cars passing', city: 'a distant city with traffic far below', train: 'riding inside a train on rails', machine: 'heavy machines in a factory hall', servers: 'fans humming in a server room', field: 'a meadow with wind, birds and insects', forest: 'a forest with birds singing',
    snow: 'cold winter wind over snow', night: 'crickets at night', rain: 'rain falling on leaves and a roof', storm: 'a storm with strong wind and thunder', shore: 'ocean waves on a beach with seagulls', underwater: 'being under water with bubbles', cave: 'water dripping in a cave with echo', fire: 'a campfire crackling', space: 'the low hum inside a spaceship',
  },
};
