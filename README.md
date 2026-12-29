# Kantensprung

Ein Rhythmus-Plattformspiel im Stil von Geometry Dash, mit eigener Grafik, eigener Musik und eigenen Levels. Es läuft im Browser, ohne Installation und ohne Build-Schritt.

## Spielen

`index.html` im Browser öffnen.

| Aktion | Eingabe |
| --- | --- |
| Springen (gedrückt halten geht auch) | Leertaste, W, Pfeil hoch, Klick, Tippen |
| Pause | P oder Esc |
| Neu starten | R |
| Checkpoint setzen / löschen (beim Üben) | C / X |

53 Levels in sechs Welten: drei handgebaute Klassiker und je zehn Levels in Dünen, Eiskamm, Pilzwald, Großstadt und Weltall, von leicht bis extrem. Jedes enthält drei Münzen, die neue Formen für die Figur freischalten.

Der Endlosmodus erfindet die Strecke bei jedem Lauf neu, wird schwerer und schneller und zählt Punkte: einen pro Meter, 25 pro Münze. Jeder neue Takt wird vor dem Einbau auf Schaffbarkeit geprüft.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `engine.js` | Physik und Kollision, läuft auch in Node |
| `levels.js` | Die drei Klassiker als Textbilder, ein Baustein pro Takt |
| `gen.js` | Baustein-Generator, Schaffbarkeitsprüfung, Endlosmodus |
| `worlds.js` | Welten, Levelnamen, Farben, Schwierigkeit |
| `campaign.js` | Die 50 Kampagnenlevels als Bausteinnamen (erzeugt) |
| `music.js` | Musik und Geräusche, im Browser erzeugt |
| `draw.js` | Hintergründe, Level und Figuren |
| `game.js` | Ablauf, Eingabe, Menüs, Speicherstand |
| `demo.js` | Eingaben für die Vorführung im Startbild (erzeugt) |

## Levels ändern

**Klassiker:** Die Zeichen sind am Anfang von `levels.js` erklärt. Danach die Vorführung im Startbild neu erzeugen:

```bash
node tools/demo.js
```

**Kampagne:** Namen, Farben und Schwierigkeit stehen in `worlds.js`. Nach Änderungen an `gen.js` oder am Bauplan die Levels neu erzeugen (etwa 1,5 Minuten auf vier Kernen):

```bash
node tools/campaign.js
```

Zum Schluss prüfen, ob alle Levels samt Münzen schaffbar sind:

```bash
node tools/solver.js
```
