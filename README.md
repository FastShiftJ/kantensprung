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

Es gibt drei Levels: Morgenrot (leicht), Gezeiten (mittel) und Hochofen (schwer). Jedes enthält drei Münzen, die neue Formen für die Figur freischalten.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `engine.js` | Physik und Kollision, läuft auch in Node |
| `levels.js` | Levels als Textbilder, ein Baustein pro Takt |
| `music.js` | Musik und Geräusche, im Browser erzeugt |
| `draw.js` | Hintergründe, Level und Figuren |
| `game.js` | Ablauf, Eingabe, Menüs, Speicherstand |
| `demo.js` | Eingaben für die Vorführung im Startbild (erzeugt) |

## Levels ändern

Die Zeichen sind am Anfang von `levels.js` erklärt. Nach einer Änderung prüfen, ob alle Levels samt Münzen schaffbar sind:

```bash
node tools/solver.js
```

Danach die Vorführung im Startbild neu erzeugen:

```bash
node tools/demo.js
```
