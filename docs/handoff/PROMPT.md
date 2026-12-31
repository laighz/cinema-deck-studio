# Auftrag: Drehbuch vor dem Szenenbau

Das ist der Auftrag des Nutzers im Wortlaut (nur die Versionsnummern der Modelle fehlen). Er ersetzt den früheren Handoff-Prompt. Die vier Bilder daneben sind die Belege zu seiner Kritik. Den Stand der Arbeit hält `HANDOFF.md` fest.

---

Du arbeitest im Repo `laighz/cinema-deck-studio` am Skill `skill/cinema-deck`. Führe eine neue Stufe ein: Vor dem Bauen schreibt der Autor ein extrem genaues Drehbuch. Leite das Format rückwärts aus der Original-Präsentation ab. Teste es dann am Brücken-Deck.

Dieser Prompt ersetzt `docs/handoff/PROMPT.md` und die `PROMPT.md` im Hauptordner.

## Start

1. Der Stand liegt nicht auf `main`. Hol ihn: `git fetch origin claude/trusting-noether-0p86a3 && git merge FETCH_HEAD`.
2. Lies `CLAUDE.md`, den Abschnitt „v14“ in `HANDOFF.md`, `docs/findings.md`, `skill/cinema-deck/SKILL.md` und `references/storyboard.md`.
3. Schau dir die vier Bilder in `docs/handoff/` an.

Begriffe:
- **Original**: `skill/cinema-deck/assets/fidelity/source.html`.
- **Builder**: der Agent, der Szenen codet. Nenne ihn nie „Artist“ und das Ergebnis nie „Art“.
- **Drehbuch**: der genaue Text pro Beat, nach dem der Builder baut.

## Ziel

Ich gebe ein Thema oder eine fertige Präsentation. Heraus kommt eine Präsentation, die so fesselt wie das Original, bei jedem Thema. Heute schafft das letzte benotete Deck 9,7 von 14 Punkten. Eine Szene besteht ab 12.

## Meine Kritik

1. **Der Builder rät.** Der Anfang des Brücken-Decks war extrem gut. Danach verschwinden Dinge, und die Zeichnungen ergeben keinen Sinn mehr.
2. **Dinge mit Volumen sind flach gezeichnet.** Das sieht billig aus.
3. **Ein Papierboot faltet sich, obwohl kein Wasser da ist.**
4. **Die Umgebung ist leer.** Die Modelle sehen gut aus. Weiter weg wird es schlecht. Gras ist eine flache Fläche. Ich will echtes 3D-Gras und durchgehend viele Details.

Mein Auge zählt mehr als die Noten. `chain` bekam von Kritikern 12 von 14. Ich finde die Szene trotzdem schlecht.

## Bekannte Ursachen

**Drehbuch fehlt.** Das Storyboard gibt pro Beat nur `frame`, `view` und `change` vor. Boden, Ferne und Verbleib der Dinge fehlen. Der Builder erfindet sie. Prüfe diese Vermutung am Code und widersprich, wenn sie nicht stimmt.

**Papierboot.** Der Schnitt `fold` stammt aus der Boot-Szene des Originals. `references/choreography.md` bietet ihn für jedes Thema an. Das Motiv ist in fertigen Decks ohnehin verboten.

**Gras.** Das Original pflanzt in `futures` bis zu 84.000 Halme im Blickfächer der Kamera, etwa 6 bis 20 m vor ihr. Dazu kommen verschiedene Höhen, trockene und grüne Flecken, Blumen, Windwellen, Gegenlicht, Schatten, ein Weg und kleine Menschen als Maßstab. Bei uns gilt:
- `kit.outside` baut einen Rasen ab 18 m Radius, pflanzt aber nur etwa 8 m um den Nullpunkt.
- Berechnete Welten (`kit.world`) zeichnen Rasen als Rauschmuster. `kit.grass` funktioniert auch dort. `scenes/worlds/lanterns.js` zeigt es.
- `grass` in `kit.outside` ist ein Radius. Ein Autor hielt ihn für eine Anzahl und schrieb 14000. Niemand bekam eine Meldung.
- Keine Prüfung meldet eine kahle Fläche.

**Verschwindende Dinge.** Vergleiche `film-original-futures.jpg` mit `film-bridges-chain.jpg`. Im Original steht ab Sekunde 0 alles im Bild, was später gebraucht wird. Bei uns sind Brücke, Wasser und Kette in Beat 3 zwischen Sekunde 1,6 und 2,0 weg.

**Flache Szenen.** `board.mjs` warnt bei mehr als drei räumlichen Szenen in Folge und verlangt dann eine flache. `storyboard.md` empfiehlt flache Szenen für jeden Mechanismus. Beides drückt den Builder in die Zeichnungen, die ich nicht will.

## Aufgabe

Denk Schritt für Schritt und begründe Entscheidungen kurz. Zeig mir nach jedem Schritt Bilder und mach dann ohne Warten weiter.

### 1. Gras und Schnitte reparieren

- Pflanze Halme dort, wo die Kamera in jedem Beat hinschaut, auch in berechneten Welten.
- Fang unsinnige Werte bei `grass` mit einer klaren Meldung ab.
- Melde eine kahle Fläche im Vordergrund von Außenszenen.
- Nimm `fold` aus der Auswahl oder ersetze ihn durch einen Schnitt, der zum Inhalt passt. Prüfe die neun anderen Schnitte: Trägt der Schnitt etwas, das in der nächsten Szene weiterlebt?
- Lege vorher und nachher neben `reference/targets/futures-3.jpg`.

### 2. Original ansehen und als Drehbuch aufschreiben (Rolle: Beobachter)

Rendere das Original selbst und schau es dir an:

`node skill/cinema-deck/assets/fidelity/film.mjs skill/cinema-deck/assets/fidelity/source.html out/film-original <szene> --step .5`

Fehlt Playwrights Chromium, setze `CHROMIUM_PATH` auf ein installiertes Chrome. Öffne das HTML auch im Browser und spiel die Szene durch. Wie etwas gebaut ist, steht im Quelltext und in `docs/reference-anatomy.md`. Rate nicht.

Schreibe pro Beat alles auf, was im Bild sein muss, damit es echt wirkt. Beantworte zu jedem Element: Warum ist es da? Was fehlt ohne es? Womit wirkt es zusammen?

Reihenfolge:
1. Beginne mit `futures` und `boat`.
2. Schärfe das Format mit der Gegenprobe aus Schritt 3.
3. Schreibe danach alle übrigen Szenen des Originals in diesem Format auf. Das Drehbuch zu `lamp` schreibst du erst, wenn die Regeln stehen.

Nachbauen musst du nur `futures`, `boat` und `lamp`.

### 3. Ohne Original nachbauen (Rolle: Nachbauer)

- Ein frischer Subagent bekommt nur das Drehbuch einer Szene und den Skill. Er öffnet weder `source.html`, `reference/`, `references/targets/`, `out/film-original` noch die Analysen in `docs/`.
- Der Beobachter vergleicht Nachbau und Original Bild für Bild, auch mitten in der Bewegung.
- Ordne jede Abweichung zu. Der Text sagt es nicht: Ergänze das Format. Der Nachbauer hat es ignoriert: Bau eine Prüfung. Das Kit kann es nicht: Erweitere das Kit oder notiere die Grenze.
- Gib dem Nachbauer nie Bilder oder Code des Originals. Starte jede Runde mit einem neuen Nachbauer.
- Wiederhole das, bis zwei blinde Kritiker den Nachbau nicht mehr als den billigeren erkennen. Bringen zwei Runden in Folge keine sichtbare Verbesserung, notiere die Ursache und geh weiter.

Leite aus jeder Runde Regeln ab: Was funktioniert zusammen, wo ergibt es Sinn und warum? Belege jede Regel mit einem Vorher-nachher-Bild. Teste die Regeln danach an `lamp`, einer bis dahin unbenutzten Szene. Behalte nur Regeln, die auch dort helfen.

Die Nachbauten sind Testmaterial. Sie bleiben in `out/` und kommen nie in ein Deck oder in den Skill.

### 4. Format in den Skill einbauen

- Neuer Ablauf: Idee → Storyboard → Drehbuch → Szenenbau. Der kurze `shot` bleibt für die Ideenwahl.
- Schreibe `references/script.md` mit Format und einem vollständigen eigenen Beispiel. `film.mjs` verweist schon auf diese Datei, sie fehlt noch.
- Das Drehbuch legt das Bild fest und nennt pro Element die passende Technik aus dem Kit oder der 3D-Bibliothek. Den Code entscheidet der Builder.
- `board.mjs` stoppt den Build, wenn ein Pflichtfeld fehlt, ein Ding ohne Grund verschwindet oder ein Ding mit Volumen flach geplant ist. Passe die widersprechenden Regeln in `board.mjs`, `storyboard.md` und `flat.md` an. Ergänze Tests.
- Lückentest: Ein frischer Agent liest nur das Drehbuch und listet auf, was er raten müsste. Das Drehbuch ist fertig, wenn keine Lücke mehr das Bild verändert.

### 5. Test mit einer gegebenen Präsentation

Nimm das Brücken-Deck (`evals/round6/bridges`, Vorlage `skill/cinema-deck/examples/bridges`). Schreibe das Drehbuch für alle sieben Szenen neu. Ersetze `chain`. Baue jede weitere Szene neu, die gegen die Bildregeln verstößt. Behalte, was gut ist, vor allem `fog`. Vergleiche alt und neu blind mit `pairs.mjs`.

## Modelle für Subagenten

| Rolle | Modell |
|---|---|
| Drehbuch schreiben, Original beobachten | Opus |
| Szenen des Brücken-Decks bauen | Opus |
| Nachbau nur aus dem Text | Sonnet |
| Lückentest, blinde Kritik | Sonnet |

- Der Nachbau läuft bewusst auf Sonnet. Ein stärkeres Modell füllt Lücken im Text eher selbst und verdeckt sie damit.
- Scheitert Sonnet beim Nachbau zweimal an derselben Stelle, gib denselben Text einmal an Opus. Schafft Opus es, lag es am Modell. Scheitert auch Opus, liegt es am Drehbuch oder am Kit.
- Lass zuerst `chain` aus demselben Drehbuch von beiden Modellen bauen. Vergleiche die Ergebnisse blind mit `pairs.mjs`. Gewinnt Opus nicht klar, baut Sonnet die restlichen Szenen.

## Pflichtfelder pro Beat

Das ist der Startpunkt. Verbessere ihn nach der Gegenprobe.

1. **Aussage**: was gesagt wird und warum das Bild genau das zeigt.
2. **Startbild und Endbild**: was wo steht und wie groß.
3. **Tiefe**: vorn, Mitte, hinten, Horizont. Pro Ebene: Dinge, Anzahl, Größe, Abstand, Material, Technik.
4. **Boden**: Geometrie nah an der Kamera, Übergang in die Ferne, Abschluss am Rand.
5. **Kamera**: Höhe, Brennweite, Start, Weg, Ende, Schärfe.
6. **Licht und Luft**: Quelle, Richtung, Farbe, Schatten, Dunst.
7. **Bewegung in Sekunden**: was sich wann bewegt und was das eine große Ereignis ist.
8. **Dinge**: woher jedes kommt, was mit ihm passiert, wo es am Ende bleibt.
9. **Text und Ton**: Wortlaut, Platz, ruhige Fläche dahinter, Soundeinsatz.
10. **Verbotene billige Lösung**: die naheliegende schlechte Umsetzung.
11. **Übergabe**: was der nächste Beat übernimmt.

<beispiel>
Die Werte sind erfunden und zeigen nur die nötige Genauigkeit.

Zu ungenau: „Ein Haus auf einer Wiese am Abend, die Kamera fährt näher.“

Genau genug (Auszug):
- Vorn, 0,5 bis 3 m: 3D-Halme, 10 bis 40 cm hoch, vom Wind nach rechts gedrückt. Links ein unscharfer Zaunpfahl, vom Bildrand angeschnitten.
- Mitte, 25 m: weißes Holzhaus im rechten Drittel, ein Viertel der Bildhöhe. Ein Kiesweg führt zur Tür. Am Sockel wächst höheres Gras.
- Hinten, 60 bis 400 m: lockere Kieferngruppen in drei Größen, dahinter zwei Hügelketten. Die hintere ist blasser.
- Boden: Ab 15 m gehen die Halme in eine gescannte Wiese mit dunkleren Flecken über. Die Hügel verdecken ihren Rand.
- Licht: Die Sonne steht tief hinter dem Haus. Die Halme leuchten im Gegenlicht. Der Hausschatten fällt zur Kamera.
- Bewegung: 0 bis 2 s bewegt sich nur das Gras. Bei 2 s geht im Erdgeschoss das Licht an. Von 2 bis 7 s fährt die Kamera auf 12 m heran.
- Dinge: Haus, Weg und Kiefern bleiben. Der Zaunpfahl verlässt das Bild links durch die Kamerafahrt.
- Verboten: eine glatte grüne Fläche mit einer Reihe gleicher Bäume.
</beispiel>

## Bildregeln

- **Flach ist nur, was in echt flach ist**: Papier, Karte, Plakat, Schrift, Diagramm. Haus, Brücke, Werkzeug und Mensch sind räumlich. Abwechslung kommt aus Licht, Ort und Maßstab.
- **Kein nackter Boden.** Nah an der Kamera steht echte Geometrie. In der Ferne tragen Hügel, Bäume oder Dunst das Bild.
- **Nichts verschwindet einfach.** Ein Ding geht nur durch Handlung, Kamera, Licht oder Schnitt.
- **Die letzte Szene ist so ausgearbeitet wie die erste.**
- **Details brauchen einen Zweck**: Tiefe, Maßstab oder Aussage. Das Hauptobjekt bleibt auf einen Blick erkennbar.
- **Eine klare Handlung pro Beat**, dann steht das Bild.

## Feste Regeln

- `source.html` bleibt unverändert. Kein Code, Text, Motiv, Thema und keine Zahl daraus kommt in ein Deck. Kein Hinweis auf den Autor des Originals.
- Bau keine eigenen 3D-Modelle. Objekte kommen über `models.mjs` aus der 3D-Bibliothek. Boden, Gras, Wasser, Himmel, Papier, Licht und Schrift macht das Kit.
- Höchstens drei berechnete Welten pro Deck. Keine Filter-Stile über 3D-Bildern.
- Jede echte Zahl hat eine Quelle. Texte laufen durch `/humanize`. Decks und Repo-Dateien sind auf Englisch.
- Aus jedem Fehler wird eine Regel, eine Prüfung oder ein besseres Beispiel im Skill, keine Handkorrektur am Deck.
- Tempo: Ziel 60, mindestens 30 fps bei 1920×1080 auf meinem M4. Hast du keine Grafikkarte, markiere das Tempo als ungemessen und schick mir eine Messdatei. Mehr Gras kostet Tempo.
- Mach kleine Commits und pushe nach jedem Schritt. Kein Pull Request und kein Merge nach `main`, außer ich sage es.

## Fertig, wenn

- alle Szenen des Originals als Drehbuch vorliegen,
- die Gegenprobe für `futures`, `boat` und `lamp` dokumentiert ist, mit Vergleichsbildern und offenen Abweichungen,
- der Build ein unvollständiges Drehbuch ablehnt,
- das Brücken-Deck ohne `--draft` baut und `npm run check` und `test.mjs` grün sind,
- du jeden Beat in den `film.mjs`-Bildern selbst angesehen hast und kein Ding ohne Grund verschwindet,
- beide blinden Kritiker die neuen Szenen bevorzugen. Tun sie das nicht, sag es offen und nenne den Grund.

## Bericht

- Berichte auf Deutsch. Frag nur, wenn eine Entscheidung wirklich bei mir liegt. Sonst triff eine Annahme und notiere sie.
- Zeig mir am Ende das neue Brücken-Deck, die Vorher-nachher-Bilder, das Drehbuch einer Szene und höchstens zehn Sätze: Was ist besser, was ist noch schwächer als das Original, und hat sich Opus beim Szenenbau gelohnt?
- Wird dein Kontext knapp, schreib Stand, offene Punkte und nächsten Schritt in `HANDOFF.md`.
- Hänge ich ein Video an, zeigt es das Original auf echter Hardware. Zerleg es mit `ffmpeg` und vergleiche Tempo, Schnitte und Ton. Wie etwas gebaut ist, entscheidet der Quelltext.
- Wenn du etwas nicht sicher weißt, sag es klar, statt zu raten.
