# Authoring a deck with the standalone starter

**Only for the engine in `assets/starter/`, when the user asked for one without the reference renderer.** For every other deck this page does not apply: its commands, fields and templates are different ones. Go to [custom scenes](custom-scenes.md) and [storyboard](storyboard.md).

The JSON is the script. Each scene carries a beat array. Each beat carries the on-screen thought, any source line, and the presenter note. Reuse a template under different IDs when the same physical image serves more than one part of the talk. Use the examples to see a complete deck and a smaller chart-free deck.

## Content fields

| Field | Purpose |
|---|---|
| `title` | Required title for the HTML and default scene titles. |
| `locale` | Language tag for the document, numbers, and live date. Defaults to `en`. Author the text in the target language. |
| `opening` | Optional `subtitle`, `agendaTitle`, up to five `agenda` strings, `critique`, `repair`, a short `montageWord`, and the `thesis` revealed after the montage. |
| `chart` | Optional `title`, visible `source`, `officeTitle`, and `points` with strictly increasing numeric `x`, numeric `y`, and optional point `label`. Omit the chart to use the thesis card and qualitative tower. A supplied series supports positive, negative, equal, and zero values. |
| `theme` | Six-digit hex colors. `accent`, `accent2`, and `light` affect selected visual surfaces. Scene source can tailor the remaining art direction. |
| `sound` | Overall gain from 0 to 1. Defaults to 0.68. The presenter also has a mute key. |
| `scenes` | Ordered scene objects. Use `kind`, a unique optional `id`, `title`, optional `transition`, `beats`, and template-specific `options`. IDs can contain hyphens. A numeric block after the final hyphen is reserved for the beat number in a link. |
| `scenes[].beats[]` | `caption`, `source`, and `notes`, plus optional `seconds`, `delay`, `hold`, and displayed `page`. Blank captions let the picture carry a beat. Author all notes that the presenter needs. |

Use plain text. A line break in a caption creates a deliberate break. The template numbers the beats by default. The opener's montage advances its display counter automatically, and the closing defaults to page 1. Supply `page` strings where different labels help the deck.

A short title, short beat captions, and a few agenda lines fit best in the standard layout. Fonts are embedded with Latin subsets. System font fallback covers other scripts where the presentation computer has those fonts, so inspect the target language on the device that will present it. The canvas caption renderer uses native text shaping and word segmentation.

## Templates and options

| Kind | Beats | Default entry | Useful options |
|---|---:|---|---|
| `office` | 3 | fade | `sketchLabel` labels the opening schematic. Customize its prose in `opening`. |
| `tower` | 4 | portal-in | Uses the supplied chart or becomes a qualitative concept wall. |
| `boat` | 3 | fold | Uses the preceding rendered frame as the print on one hull facet. |
| `loop` | 4 | wash | `labels` names the recurring stages. |
| `swarm` | 4 | portal-in | `density` controls the city grid, `rate` enables a live rate counter, and `counterLabel` provides a unit or explanation. Without a rate the counter shows the number of active rendered objects. Label modeled rates as illustrations. |
| `dominoes` | 3 | flaps | `count` from 5 to 30 and `ratio` from 1.03 to 1.5. The bodies retain that size ratio. The stylized timing represents a propagating sequence. |
| `calendar` | 4 | slam | `columns`, `rows`, `labels`, `weights`, and zero-based `focus`. Use it for a calendar, stages, a grid of topics, or allocation. Provide all cell weights and their source when interpreting the geometry quantitatively. |
| `lamp` | 3 | portal-out | Uses the written beats for one light, a field of lights, and daylight. |
| `selectall` | 3 | daybreak | Up to two `labels` name the scales being compared. |
| `aim` | 4 | line | Up to three `labels` and matching positive `distances`, `unit`, and `angle` in degrees. Displayed separation uses distance × tan(angle). `action` and `outcome` customize the final menu. |
| `futures` | 3 | tear | Two `labels` for the two outcomes. Dragging or the bracket keys controls the divider and stereo mix. |
| `pile` | 2 | portal-in | `showDate: false` hides the live local date. Shows up to 14 previous scenes. Captured frames update as the presenter visits them. |
| `questions` | 3 | portal-out | Put the temporary and final lines in beats 2 and 3. Set `tilt: 0` to omit the final tilt. |

All scene templates expose their expected beat counts. Reorder, omit, or repeat templates to fit a different talk. Choose an appropriate entry transition when the defaults refer to a neighboring template that you omitted. An untargeted portal uses a centered card. For a new kind of animation, adapt one of the scene modules and add the template's beat defaults in `src/content/config.js`.

## Build and browser check

Use Node.js 22 or newer. Run `pnpm install --frozen-lockfile` in the working copy. Run `node build.mjs your-deck.json deck.html`. With no arguments the build uses the full example and writes `dist/index.html`.

The local test runner builds a temporary copy and starts Chromium offline. Install a Playwright Chromium with `pnpm exec playwright install chromium`, or set `CHROMIUM_PATH` to an existing Chromium executable. Set `CINEMA_TEST_WEBGL=software` for SwiftShader if the test environment lacks accelerated WebGL. Run `node test.mjs your-deck.json`. To test both bundled examples, omit the argument. Set `SHOTS_DIR` to capture scene endpoints and transition midpoints for visual review. Browser errors, unintended network requests, empty renders, and failed presenter interactions fail the test.

The presenter should open the final HTML in a browser that supports WebGL 2. The deck can play offline. Click or use a key to unlock sound. Try fullscreen locally for the show if an embedded viewer restricts it. Use notes with P or N according to what the browser permits.
