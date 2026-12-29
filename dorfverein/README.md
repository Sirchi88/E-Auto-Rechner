# Vom Hinterhof zum Weltklub

Aufbauspiel für den Handy-Browser: eigener Fußballverein, 14 Ligen, 7 Standorte, 8 Bauplätze mit je 28 sichtbaren Stufen, Stickeralbum mit 56 Spielern.

Starten: `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen.

| Datei | Inhalt |
|---|---|
| `data.js` | Ligen, Sticker, Gegner, Ereignisse, Reisen |
| `logic.js` | Spielregeln und Balance, ohne Darstellung |
| `stufen.js` | Zeichnung aller Ausbaustufen |
| `bau.js` | 3D-Baukasten mit Comic-Kontur |
| `welt.js` | Szene, Umgebung, Fans, Spieltag, Kamera |
| `spiel.js`, `stil.css` | Menüs, Ablauf, Speichern |
| `sim.js` | Tempo-Test: `node sim.js 1` simuliert einen Durchlauf |
