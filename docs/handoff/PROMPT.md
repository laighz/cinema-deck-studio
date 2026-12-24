# Prompt für den neuen Chat

Du arbeitest im Repo `laighz/cinema-deck-studio` am Skill `skill/cinema-deck`. Der ganze Stand liegt auf dem Branch `claude/trusting-noether-0p86a3`, nicht auf `main`. Hol ihn zuerst: `git fetch origin claude/trusting-noether-0p86a3 && git merge FETCH_HEAD`. Lies dann `CLAUDE.md`, den Abschnitt „v14“ in `HANDOFF.md`, `docs/findings.md` und schau dir die vier Bilder in `docs/handoff/` an.

## Ziel

Ich gebe ein Thema oder eine fertige Präsentation. Heraus kommt eine Präsentation, die so fesselnd ist wie das originale Artefakt (`skill/cinema-deck/assets/fidelity/source.html`), für jedes Thema. Keine langweiligen Balken in 3D. Heute ist das Ergebnis noch deutlich schwächer: 9,7 von 14 Punkten beim letzten benoteten Deck, 12 braucht eine Szene zum Bestehen.

## Meine Kritik, die du abstellen sollst

1. **Der Agent rät bei der Animation.** Dinge verschwinden einfach. Im Brücken-Deck war der Anfang richtig gut. Danach ergaben die Zeichnungen keinen Sinn mehr.
2. **3D-Dinge wurden flach in 2D gezeichnet.** Das sieht billig aus.
3. **Das Papierboot faltet sich, obwohl kein Wasser da ist.** Das ergibt keinen Sinn.
4. **Gras ist eine flache Fläche.** Ich will echtes 3D-Gras. Allgemein muss alles extrem detailliert sein.

## Was schon gefunden ist

**Papierboot.** Der Schnitt `fold` stammt aus der Boot-Szene des Originals. Dort wird die alte Folie zum Boot, das danach schwimmt. Der Skill bietet ihn als normalen Schnitt für jedes Thema an („what we saw was a promise, a plan, a document“, `references/choreography.md`). Deshalb faltet sich ein Boot vor einem Lageplan (`papierboot-schnitt.jpg`) und im Brücken-Deck vor der Kette. Das ist auch ein Motiv des Originals und damit in fertigen Decks ohnehin verboten. Prüf die neun anderen Schnitte auf dieselbe Frage: Trägt der Schnitt etwas, das in der nächsten Szene weiterlebt?

**Gras.** Das Original (Szene `futures`) pflanzt bis zu 84.000 einzelne Halme. Sie stehen nicht im Kreis, sondern im Blickfächer der Kamera, etwa 6 bis 20 m vor ihr. Dazu kommen:
- Halme mit Biegung, etwa 2 bis 26 cm hoch, je nach Fleck unterschiedlich
- trockene und grüne Flecken, Blumen in Gruppen
- Windböen, die als Welle über die Wiese laufen
- dunkler Fuß, heller Halm, Licht scheint gegen die Sonne durch, echte Schatten
- ein Hügel mit Kante vor dem Wasser, ein Weg und kleine Menschen, die den Maßstab zeigen

Bei uns gibt es vier Ursachen:
- `kit.outside` baut einen Rasen mit 18 bis 52 m Radius, pflanzt aber nur in etwa 8 m um den Nullpunkt (`kit.mjs`, `outside` und `grass`). Steht die Kamera woanders, sieht man nur gemalte Bodenfarbe.
- Berechnete Welten (`kit.world`) zeichnen den Rasen als Rauschmuster im Shader. Nah sieht das wie Blattschuppen aus, fern wie Teppich (`evals/round6/quakes3/scenes/house.js`). `kit.grass` kann in einer berechneten Welt stehen, `scenes/worlds/lanterns.js` macht das vor. Kein Autor kam darauf.
- Der Wert `grass` in `kit.outside` ist ein Radius. Ein Autor hielt ihn für eine Anzahl und schrieb 14000 (`evals/round6/quakes/scenes/house.js`). Die Halme verteilten sich auf 14 km, und niemand bekam eine Meldung.
- Keine Prüfung meldet eine kahle Fläche.

**Verschwindende Dinge.** Leg `film-original-futures.jpg` neben `film-bridges-chain.jpg`. Im Original steht ab Sekunde 0 alles im Bild, was später gebraucht wird: beide Welten, derselbe Baum. Nur die Trennlinie wandert. Bei uns sind Brücke, Wasser und Kette in Beat 3 zwischen Sekunde 1,6 und 2,0 weg. Auf leerem Blatt liegen dann eine flache Taschenlampe und ein Kettenauge.

**Flach oder räumlich.** Das Original zeichnet auch flach (`loop`), aber dann ist das Blatt selbst das Ding: ein Poster, das in ein Poster fliegt. Vorschlag für die Regel: Flach ist nur, was in echt flach ist (Papier, Karte, Plakat, Schrift, Diagramm). Haus, Brücke, Werkzeug und Mensch sind räumlich.

## Aufgabe

Arbeite in dieser Reihenfolge. Zeig mir nach jedem Schritt Bilder.

1. **Gras und `fold` reparieren.** Halme dort pflanzen, wo die Kamera in jedem Beat hinschaut, auch in berechneten Welten. `fold` aus der Auswahl für fremde Themen nehmen oder durch einen Schnitt ersetzen, der zum Inhalt passt. Eine Prüfung melden lassen, wenn draußen eine kahle Fläche im Vordergrund liegt. Vorher und nachher neben `reference/targets/futures-3.jpg` legen.
2. **Das Original als Drehbuch aufschreiben.** Nimm die fertige Präsentation und schreib daraus rückwärts eine extrem ausführliche Storyline. Für jeden Beat: was gesagt wird und warum die Folie das zeigt, was im Bild steht (vorn, Mitte, hinten), Material, Licht, Kamera mit Start und Ende, Bewegung mit Sekunden, Ton. Und für jedes Ding: woher es kommt, was mit ihm passiert, wo es am Ende bleibt.
   - Werkzeug: `node skill/cinema-deck/assets/fidelity/film.mjs deck.html film/ [Szene]` zeigt ein Deck in Halbsekunden-Schritten. Das Original baust du mit `npm run build:examples` als `out/example.html`.
   - Wie etwas gemacht ist, steht im Quelltext `source.html` und in `docs/reference-anatomy.md`. Lies dort nach, statt zu raten.
3. **Gegenprobe.** Ein frischer Agent bekommt nur den Text einer Szene, kein Bild und keinen Quelltext, und baut sie. Vergleiche mit dem Original. Alles, was abweicht, war im Text geraten. Ändere das Format, bis dasselbe Bild herauskommt. Fang mit zwei Szenen an (`futures` und `boat`). Dieser Nachbau ist nur ein Test und kommt nie in ein Deck.
4. **Format in den Skill.** Der Autor schreibt immer erst dieses Drehbuch und baut dann. `board.mjs` prüft: Jedes Ding hat Herkunft und Verbleib, nichts verschwindet ohne Grund, flach ist nur, was flach ist.
5. **Test mit einer gegebenen Präsentation.** Nimm das Brücken-Deck (`evals/round6/bridges`, Vorlage `skill/cinema-deck/examples/bridges`), schreib das Drehbuch neu und bau es. Vor allem `chain` ersetzen. Vergleiche alt gegen neu mit `pairs.mjs` blind.

## Regeln

- `source.html` bleibt unverändert. Kein Code, Text, Motiv, keine Zahl und kein Thema daraus in ein Deck. Kein Hinweis auf den Autor des Originals.
- Keine selbst gebauten 3D-Modelle. Objekte kommen aus der 3D-Bibliothek (`models.mjs`). Boden, Wasser, Himmel, Papier, Licht und Schrift macht das Kit.
- Höchstens zwei bis drei berechnete Welten pro Deck. Keine Filter-Stile über 3D-Bilder legen.
- Eine klare Handlung pro Beat, dann steht das Bild. Vergleiche Bilder mitten in der Bewegung, nicht nur Endbilder.
- Jede echte Zahl hat eine Quelle. Texte laufen durch `/humanize`. Deck-Sprache ist Englisch.
- Jeder Fehler wird eine Regel, eine Prüfung oder ein besseres Beispiel im Skill, keine Handkorrektur am Deck.
- Du schaust jedes Bild selbst an, bevor du etwas fertig nennst. Sag ehrlich, was noch schwächer als das Original ist.
- Tempo: Ziel 60, mindestens 30 fps bei 1920×1080 auf meinem M4. Du hast dort keine Grafikkarte, also schick mir eine Messdatei, wenn sich das Tempo ändern kann. Mehr Gras kostet Tempo.
- Kleine Commits, nach jedem Schritt pushen. Kein Pull Request, außer ich sage es. `npm run check` muss grün sein, bevor du etwas als fertig meldest.

## Falls ich ein Video anhänge

Es zeigt das Original auf echter Hardware. Zerleg es mit `ffmpeg` in Einzelbilder und vergleiche Tempo, Schnitte und Ton mit deinem eigenen Film. Für die Frage, wie etwas gebaut ist, gilt der Quelltext.
