# Writes topic.json. Facts come unchanged from the verified ledger of round 2. Usage: python3 make.py [scene ids for a test build]
import json, sys, os
here = os.path.dirname(os.path.abspath(__file__)); ledger = {f['id']: f for f in json.load(open(here + '/../../round2/a-vegan/topic.json'))['facts']}
ledger['animals-per-person'] = dict(ledger['animals-per-person'], value=10.47)   # 84,737,199,720 animals / 8,091,734,933 people
use = ['peas-protein', 'beef-protein', 'beef-vs-peas', 'beef-transport', 'livestock-land', 'animal-calories', 'animals-2023', 'population-2023', 'animals-per-person', 'chickens-2023', 'chicken-share', 'habit-cues', 'habit-window', 'habit-sample', 'plant-land-cut', 'land-compare', 'vegan-ghg', 'vegan-sample', 'trial-days']
G = lambda *n: {k: 'models/' + k + '.glb' for k in n}; J = lambda *n: {k: 'models/' + k + '.jpg' for k in n}
canteen = {**G('tray', 'register', 'counter', 'table', 'chair', 'lamp'), **J('terrazzo', 'tiles')}
scenes = {
 'tray': dict(title='The blank slide', module='./scenes/canteen.js', transition='fade', sound=dict(scheme='figure', place='canteen'), options=dict(part='tray'), assets={**canteen, **G('burger', 'apple')}, beats=[
  dict(caption='Tomorrow, 12:30.', room=.12, ink='dark', look='bright', seconds=4, delay=.8, hold=3, notes='Good morning. I have one slide for you, and I did not get very far with it.\n(Leave it up. Let them look at the empty slide.)'),
  dict(caption='This slide is\nyour lunch tray.', say=.5, seconds=8, hold=3, notes='(Press next and say nothing until the lights are on.)\nThat was not a slide. That is the tray you will carry tomorrow at half past twelve.'),
  dict(caption='Nobody plans\nwhat lands on it.', say=.45, seconds=5, hold=4, notes='A burger, an apple. You take it, you pay, you sit down. I want to talk about the moment before you pay.')]),
 'receipt': dict(title='The other receipt', module='./scenes/canteen.js', transition='slam', sound=dict(scheme='climb', place='canteen', placeLevel=.8), options=dict(part='receipt', peas='@peas-protein', beef='@beef-protein'), assets={**canteen, **G('burger', 'peas', 'hen')}, beats=[
  dict(figure='0.4 kg', unit='of CO₂e for 100 g of pea protein', fact='peas-protein', say=.3, seconds=6, delay=.6, hold=4, notes='Imagine the till printed what your lunch does to the climate. This is for peas, enough for a hundred grams of protein. Five centimetres of paper.'),
  dict(figure='113 ×', unit='as much, if the protein comes from beef', say=.62, fact='beef-vs-peas', seconds=14, hold=4, notes='(Press next and wait. The printer needs its time.)\nSame amount of protein, now from beef. Every mark is one kilogram. It stops at 49.9. The paper is a hundred and thirteen times as long as the one for the peas.'),
  dict(caption='Buying local\ncuts off this much.', source='Transport: 0.5 % of beef’s emissions · Our World in Data', fact='beef-transport', say=.55, seconds=8, hold=5, notes='Whenever I show this, somebody says: then I buy beef from the farm next door. That saves the transport. Transport is half a percent.\n(The hen takes it.)\nThe rest of the receipt stays.')]),
 'land': dict(title='What the tray needs', module='./scenes/farm.js', transition='wash', sound=dict(song='stroll', place='field'), options=dict(part='land'), assets=G('tray', 'cow', 'fence', 'hen', 'roll'), beats=[
  dict(caption='All the farmland\non Earth, on one tray.', seconds=6, delay=.6, hold=3, notes='Because the big part of that receipt is the land and the animals on it. So let us put all the farmland on Earth on your tray. A hundred plots.'),
  dict(figure='80 %', unit='of it feeds animals', fact='livestock-land', say=.45, seconds=10, hold=4, notes='(Press next, let the cows land.)\nEighty of the hundred plots are for livestock: pasture, and fields that grow their feed. The two strips on the left are for the rest of us.'),
  dict(figure='17 %', unit='of our calories come back', fact='animal-calories', say=.55, seconds=13, hold=5, notes='A hundred bread rolls for all the calories the world eats. Eighty-three come from plants. Seventeen come from the eighty plots with the cows.\n(The hen helps herself.)\nSixteen.')]),
 'forest': dict(title='What could grow', module='./scenes/farm.js', transition='daybreak', sound=dict(scheme='dawn', place='forest'), options=dict(part='forest'), assets=G('tray', 'cow', 'fence', 'hen'), beats=[
  dict(caption='Now picture everyone\non the new trail.', seconds=8, delay=.5, hold=3, notes='One trail is one lunch. Now a thought experiment, and it comes from a model: the whole world eats plants.'),
  dict(figure='75 %', unit='less farmland needed', source='Model of a plant-based world diet · Ritchie, Our World in Data; trees: illustration', fact='plant-land-cut', say=.5, seconds=13, hold=4, notes='Seventy-five of the hundred plots are free. What grows there is my picture. That nobody has to farm them is the result of the model.'),
  dict(caption='North America and Brazil,\nput together.', fact='land-compare', say=.4, seconds=9, hold=5, notes='That is an area as large as North America and Brazil together. And it still fits on your tray.')]),
 'orders': dict(title='Ten slips', module='./scenes/orders.js', transition='slam', sound=dict(scheme='dread', place='kitchen', tools=['tap']), options=dict(animals='@animals-2023', share='@chicken-share'), assets={**G('hen', 'peg', 'pendant', 'pass', 'tray'), **J('tiles')}, beats=[
  dict(figure='10', unit='animals a year for each of us', source='World average, 2023 · UN FAO and UN Population Prospects', fact='animals-per-person', say=.3, seconds=9, delay=.5, hold=4, notes='But the animal you order most often is not a cow. Take all the land animals slaughtered in a year and share them out between all of us. That makes ten each. Ten orders.'),
  dict(figure='85 billion', unit='for all of us together', source='Land animals slaughtered in 2023 · UN FAO; one slip in the hall = one million', fact='animals-2023', say=.4, seconds=11, hold=4, notes='(Press next and let the lamps come on, all the way to the back.)\nThese are the orders of everybody. If I hung up one slip for every animal, this would not be a hall. Behind the first ten, one slip stands for a million.'),
  dict(caption='Nine of your ten\nare her.', source='Chickens: 91 % of the animals slaughtered in 2023 · UN FAO', fact='chicken-share', say=.62, seconds=11, hold=5, notes='(Wait until she stands still.)\nNine of your ten slips say chicken. You have met.\n(Pause.)')]),
 'snow': dict(title='The trail', module='./scenes/snow.js', transition='fade', sound=dict(song='nocturne', place='snow'), assets=G('hen'), beats=[
  dict(caption='Habit is a trail:\nsame place, same time.', source='Verplanken & Roy 2016, Journal of Environmental Psychology', fact='habit-cues', seconds=6, delay=.6, hold=4, notes='But nobody in this room sat down and decided on ten animals. You walk to the same place at the same time and take what you took yesterday. That is a trail in the snow. It does not ask you anything.'),
  dict(figure='3 months', unit='the window after a move', facts=['habit-window', 'habit-sample'], say=.5, seconds=11, hold=4, notes='Then you moved here. New room, new timetable, new canteen.\n(Let it snow.)\nIn a field experiment with eight hundred people, a push towards greener habits worked better on those who had moved within the last three months.'),
  dict(caption='The first tracks\nmake the next trail.', say=.4, seconds=10, hold=5, notes='Your old trail is gone. Whatever you do in the first weeks, you will do in the third semester without thinking about it.')]),
 'lunch': dict(title='Day one', module='./scenes/canteen.js', transition='daybreak', sound=dict(song='stroll', place='canteen'), options=dict(part='lunch'), assets={**canteen, **G('falafel', 'apple', 'peas', 'hen')}, beats=[
  dict(caption='Tomorrow, 12:30.\nSame tray.', music='build', say=.5, seconds=7, delay=.5, hold=4, notes='So here is the tray again, tomorrow at half past twelve. Falafel, peas, the apple stays.'),
  dict(figure='30 days', unit='of vegan lunches, starting tomorrow', source='In a UK study, vegans’ food caused 25 % of the emissions of heavy meat-eaters’ · Scarborough et al. 2023', facts=['trial-days', 'vegan-ghg', 'vegan-sample'], music='full', say=.4, seconds=6, hold=5, notes='My proposal: thirty days, starting tomorrow. That is long enough to lay a trail, and you are inside the three months. In a British study with fifty-five thousand people, the food of vegans caused a quarter of the emissions of people who eat a lot of meat.'),
  dict(caption='What goes on it?', music='hush', room=.12, ink='dark', look='bright', say=.72, seconds=11, hold=6, notes='(Press next and say nothing.)\nThe slide is empty again.\n(Let her walk.)\nYou fill it tomorrow. Thank you.')]),
}
story = dict(
 thesis='The lunch on your tray costs far more than the till shows, and the first weeks in a new place are the moment to change it.',
 audience='First-semester students in their first weeks at a new university, no background in nutrition or farming.', minutes=6,
 action='Eat thirty vegan lunches in the canteen, starting tomorrow at 12:30.',
 arc=dict(hook='tray.2', shock='receipt.2', why='receipt.3', escalation=['land.2', 'land.3', 'orders.2', 'orders.3'], turn='snow.2', act='lunch.2'),
 callback=dict(detail='the empty lunch tray', plant='tray.1', ret='lunch.3', first='an unfinished slide that turns out to be a tray someone else fills', last='an empty tray that each listener fills tomorrow'))
story['callback']['return'] = story['callback'].pop('ret')
board = {
 'running': 'the hen',
 'tray': dict(claim='You will carry lunch tomorrow, and nobody has thought about it yet.', asks='What is there to think about? It is lunch.',
  hero=dict(what='an empty lunch tray', model='tray', why='a tray is an empty slide you fill every day without deciding anything'),
  world='a university canteen just before opening, green tiles, low sun through tall windows', medium='rendered room', light='low sun through window bars', scale='hand',
  render=dict(how='scanned', why='everyone has held this tray, so only a real one with real food on it makes the joke land', effect='one window decides where sun falls on the tray, the wall, the dust and the shafts'),
  beats=[dict(frame='A blank white slide with a time in the corner and nothing else', change='nothing happens, the slide stays empty'),
   dict(frame='The white slide is the inside of an empty lunch tray on a canteen counter next to an old till', change='the lamps flicker on and the slide becomes the bottom of the tray'),
   dict(frame='A burger and an apple sit on the tray in a stripe of sun beside the till', change='a burger drops onto the tray, then an apple')],
  onlyHere='The empty slide has the size and the round corners of a lunch tray, because it is one.', surprise='The unfinished slide was an object all along.'),
 'receipt': dict(claim='The till leaves out most of what a beef lunch costs.', asks='Where does so much come from, if it is not the transport?',
  hero=dict(what='a till receipt that prints kilograms of CO₂e', made='paper', why='a receipt is where a cost is supposed to be written down, and it runs off the counter because the real cost does'),
  world='the same canteen counter from the front, a till beside the tray, terrazzo floor', medium='paper in a rendered room', light='side sun with long bar shadows', scale='counter',
  render=dict(how='simulated', why='the audience has to watch the paper come, fall and run out across the floor to feel its length', effect='thermal paper with curl, light through it and darker overlaps'),
  link=dict(word='but', carries='the tray with the burger beside the till', line='You carry the tray to the till, but the till leaves something off the bill.'),
  beats=[dict(frame='A slip the length of a finger lies beside the till, the tray and a pea pod', change='the till rings and prints one short slip', fact='peas-protein'),
   dict(frame='A white receipt runs from the till over the counter edge and in a long loop across the terrazzo floor', change='the paper keeps coming, falls to the floor and crosses it', fact='beef-vs-peas'),
   dict(frame='A hen stands on the floor with a finger-wide red strip of the receipt in her beak, the rest of it still lies behind her', change='the hen walks in, pecks and tears the red strip off the end', fact='beef-transport')],
  onlyHere='The beef receipt is 113 times as long as the one for the peas, at five centimetres of paper for 0.4 kg.', fact='beef-vs-peas', surprise='A hen walks into the canteen and edits the bill.'),
 'land': dict(claim='Most of the farmland on Earth feeds animals and gives little food back.', asks='And how many animals are we talking about?',
  hero=dict(what='all the farmland on Earth as a hundred plots on one tray', made='terrain', why='a tray is what one person can carry, so everything on it can be counted at a glance'),
  world='a tray that holds a landscape, a wooden table like a plain around it', medium='miniature landscape', light='late sun over a table edge', scale='country',
  render=dict(how='landscape', why='a share of land is felt when every plot can be counted from above', effect='shade and hollows baked into the fields, grass and grain with wind in them'),
  link=dict(word='because', carries='the hen', line='The rest of the receipt stays, because most of it is land, and the hen knows where that is.'),
  beats=[dict(frame='A hundred green and golden plots lie inside the rim of a white tray', change='the plots grow across the tray from left to right'),
   dict(frame='Fences and black and white cows cover eighty of the hundred plots', change='fences run along the plots and cows drop onto them', fact='livestock-land'),
   dict(frame='A giant hen bends over the tray with one bread roll in her beak, rolls lie between the cows', change='a hundred bread rolls fall and the hen takes one of the seventeen', fact='animal-calories')],
  onlyHere='Eighty of a hundred plots carry cows, seventeen of a hundred bread rolls lie between them.', fact='livestock-land', surprise='The hen from the canteen is suddenly as tall as a hill.'),
 'orders': dict(claim='The number of animals is far beyond anything we picture when we order one lunch.', asks='Did I really decide that? Nobody asked me.',
  hero=dict(what='order slips on the line above a kitchen pass', made='paper', why='every slip is one order somebody gave, so the hall behind them is made of nothing but our orders'),
  world='a kitchen hall at night, one steel pass running into the dark, slips on lines on both sides', medium='night hall of paper', light='pools of light under hanging lamps', scale='hall',
  render=dict(how='crowd', why='eighty-five thousand slips hang there and each of them can still be read when the lamp above it is on',
   effect='lamp light that falls with the square of the distance through thousands of thin moving slips and the haze between their rows'),
  peak=True, unfilmable='One heat lamp shows ten slips and a tray, then lamp after lamp comes on and the rows run back until the light is too far away to read by.',
  link=dict(word='but', carries='the tray and the hen', line='Those were the cows, but the animal you order most often has been on your tray the whole time.'),
  beats=[dict(frame='Ten order slips glow under one heat lamp above an empty tray on a steel pass, behind them hangs something in the dark', change='ten slips are clipped to the line one after the other', fact='animals-per-person'),
   dict(frame='A hall of slips under rows of lamps to the horizon, the first ten and the tray are tiny at the front', change='the lamps come on row by row and uncover the slips that hung there all along', fact='animals-2023'),
   dict(frame='Nine red slips and one white one hang above the hen beside the tray, the hall behind them has turned red', change='the hen walks up the pass and the slips turn over, first the ten, then the hall', fact='chicken-share')],
  onlyHere='One slip hangs in the hall for every million land animals slaughtered in 2023, 85 thousand slips in all.', fact='animals-2023', surprise='The dark behind the ten slips was never empty.'),
 'snow': dict(claim='Nobody decided this. It is a trail that one lunch after another has trodden.', asks='And what if everybody took the new trail?',
  hero=dict(what='a trail trodden into deep snow', made='terrain', why='a trail is made by walking it and then tells you where to walk, which is what a habit does'),
  world='a snowy slope at first light, a dark forest edge, one house with a warm window', medium='winter landscape', light='low winter sun, blue shade', scale='valley',
  render=dict(how='simulated', why='the trail has to disappear under falling snow in front of the audience, slowly and for good', effect='snow that settles in the trail grain by grain and glitters against the low sun'),
  link=dict(word='but', carries='the hen', line='Ten orders a year, but nobody in this room ever sat down and chose the hen.'),
  beats=[dict(frame='A deep trail runs through untouched snow from our feet to a house at the forest edge', change='a few flakes drift over the trail and nobody comes', fact='habit-cues'),
   dict(frame='The slope is white and smooth, the trail is gone, the house window still glows', change='heavy snow falls and fills the trail up to the brim', fact='habit-window'),
   dict(frame='The hen walks off across the fresh snow and leaves the first tracks of a new trail', change='the hen sets one track after another in a new direction')],
  onlyHere='The snow falls for three months, the time in which a push towards greener habits worked better after a move.', fact='habit-window', surprise='The thing that was in the way for the whole talk now leads the way.'),
 'forest': dict(claim='If everyone took the new trail, most of the farmland could rest.', asks='So what do I do tomorrow?',
  hero=dict(what='a forest that comes up along the hen’s trail', model='oak', why='what nobody has to farm any more does not stay empty, it grows back from the trail outwards'),
  world='the landscape on the tray again, seen from the height of a cow, morning mist over the pasture', medium='living miniature', light='morning light from behind the leaves', scale='meadow to continent',
  render=dict(how='landscape', why='the freed plots must be countable from above after the audience has stood between the trunks', effect='leaves lit from behind, mist between the trunks and trees that grow in stages'),
  link=dict(word='so', carries='the hen on her new trail', line='One trail is one lunch, so let us follow the hen and picture everyone behind her.'),
  beats=[dict(frame='The hen walks a narrow trail between cows and fences on the tray', change='the hen lays a trail through the pasture'),
   dict(frame='Forest covers seventy-five of the hundred plots, young trees stand along the trail', change='fences fall, cows leave and trees come up from the trail outwards', fact='plant-land-cut'),
   dict(frame='The whole tray stands on the table and carries a forest with a small strip of fields', change='the mist lifts off the forest and the rim of the tray appears', fact='land-compare')],
  onlyHere='Exactly seventy-five of the hundred plots turn into forest, twenty-five stay fields.', fact='plant-land-cut', returns='The same tray with the same hundred plots, so the audience can compare it with the first time.'),
 'lunch': dict(claim='It starts with one tray, tomorrow at half past twelve.', asks='',
  hero=dict(what='the same tray with a different lunch', model='tray', why='the tray returns to the counter and this time the audience knows what stands on it'),
  world='the canteen on the next day, brighter, chairs pulled out, the till quiet', medium='bright rendered room and a blank page', light='high morning sun', scale='hand',
  render=dict(how='scanned', why='the proposal must look like a lunch one would actually eat, not like a symbol', effect='the window light of the first scene from a higher sun, and a white page with real hen tracks'),
  link=dict(word='so', carries='the tray', line='So the tray goes back to the counter, tomorrow at half past twelve.'),
  beats=[dict(frame='Falafel, peas and the apple stand on the same tray in full sun', change='falafel, apple and peas land on the tray'),
   dict(frame='A slip beside the tray says day 1 of 30, the hen waits at the edge of the counter', change='the till prints a slip for the first day', fact='trial-days'),
   dict(frame='An empty white slide with a hen that has walked across it and left her tracks', change='the food vanishes, the slide is empty again and the hen crosses it')],
  onlyHere='The last slide is the first one again, empty, but now with the tracks of the hen on it.', fact='trial-days', surprise='The empty slide comes back and is a question now.', returns='The talk ends where it began, so the empty slide can mean something else.'),
}
order = ['tray', 'receipt', 'land', 'orders', 'snow', 'forest', 'lunch']
scenes = {k: scenes[k] for k in order if k in scenes}
want = sys.argv[1:] or list(scenes)
topic = dict(title="Tomorrow's Lunch", locale='en', story=story, board={k: v for k, v in board.items() if k == 'running' or k in want}, sequence=[k for k in scenes if k in want], scenes={k: v for k, v in scenes.items() if k in want}, facts=[ledger[k] for k in use])
name = 'topic.json' if not sys.argv[1:] else 'dev.json'
json.dump(topic, open(here + '/' + name, 'w'), indent=2, ensure_ascii=False); print(name, topic['sequence'])
