# Portfolio – Information Systems & Videografie

Statische Website aus HTML, CSS und JavaScript. Du brauchst keinen Server und kein Build-Tool.

## Dateien

| Datei        | Inhalt                                          |
|--------------|-------------------------------------------------|
| `index.html` | Startseite mit geteiltem Bildschirm + Kontakt   |
| `video.html` | Showreel + Videoprojekte mit Filter             |
| `code.html`  | Programmierprojekte als Karten                  |
| `style.css`  | Komplettes Design (Farben oben in `:root`)      |
| `script.js`  | Video-Player, Filter, Jahr im Footer            |
| `assets/img` | Deine Screenshots und Bilder                    |

## Lokal ansehen

`index.html` doppelklicken. Besser ist es, den Ordner in VS Code zu öffnen und die Erweiterung **Live Server** zu nutzen. Dann lädt die Seite bei jedem Speichern automatisch neu.

## Inhalte eintragen

**Video hinzufügen:** In `video.html` einen `<article class="card">`-Block kopieren und die ID eintragen:

```html
<div class="video-embed" data-youtube="dQw4w9WgXcQ"></div>   <!-- aus youtube.com/watch?v=… -->
<div class="video-embed" data-vimeo="123456789"></div>        <!-- aus vimeo.com/… -->
```

`data-category` steuert den Filter (`imagefilm`, `event`, `kurzfilm`). Wenn du eine neue Kategorie willst, legst du auch einen passenden Button an.

**Programmierprojekt hinzufügen:** In `code.html` einen `<article class="card">`-Block kopieren. Den Platzhalter für das Bild ersetzt du durch:

```html
<img class="card-img" src="assets/img/mein-screenshot.png" alt="Beschreibung">
```

**Alles mit `TODO`, `DEIN-NAME` und `deine@mail.de` durch deine Daten ersetzen.**

## Online stellen mit GitHub Pages (kostenlos)

1. Auf GitHub ein neues Repository anlegen, z. B. `portfolio`
2. Im Ordner:
   ```bash
   git init
   git add .
   git commit -m "Erste Version"
   git branch -M main
   git remote add origin https://github.com/DEIN-NAME/portfolio.git
   git push -u origin main
   ```
3. Auf GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / root** → Save
4. Nach 1–2 Minuten ist die Seite unter `https://DEIN-NAME.github.io/portfolio` erreichbar

Tipp: Wenn du das Repo `DEIN-NAME.github.io` nennst, wird die Seite direkt unter `https://DEIN-NAME.github.io` erreichbar. Eine eigene Domain kannst du später unter Settings → Pages verbinden.

## Rechtliches (Deutschland)

Für eine öffentliche Website, die du geschäftsmäßig nutzt (z. B. um Videografie-Aufträge zu bekommen), brauchst du ein **Impressum** und eine **Datenschutzerklärung**. Die eingebetteten YouTube- und Vimeo-Videos laden erst beim Klick und laufen im datensparsamen Modus (`youtube-nocookie`, `dnt=1`). Erwähnen musst du sie in der Datenschutzerklärung trotzdem.
