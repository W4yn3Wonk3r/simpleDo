# GitHub Pages & PWA Deployment Guide

Diese Anleitung zeigt, wie du SimpleDo als PWA auf GitHub Pages deployen kannst.

## Was wurde hinzugefügt?

### PWA Features
- **Progressive Web App (PWA)** - Installierbar auf Handy & Desktop
- **Offline-Funktionalität** - Service Worker cached die App
- **LocalStorage** - Todos werden lokal im Browser gespeichert
- **Optionale Server-Sync** - Synchronisiert mit Backend wenn verfügbar
- **Auto-Sync mit Konfliktauflösung** - Neueste Version gewinnt bei Konflikten

### Neue Dateien
```
frontend/
├── manifest.json          # PWA Manifest
├── sw.js                  # Service Worker für Offline-Support
├── icon-192.svg          # App Icon (192x192)
├── icon-512.svg          # App Icon (512x512)
└── generate-icons.html   # Optionaler Icon-Generator für PNGs

.github/
└── workflows/
    └── deploy.yml        # Automatisches GitHub Pages Deployment
```

## GitHub Pages Setup

### Schritt 1: Repository auf GitHub erstellen

1. Gehe zu [github.com](https://github.com) und erstelle ein neues Repository
2. Nenne es z.B. `simpledo` (oder einen anderen Namen)
3. Mache es **public** (für kostenlose GitHub Pages)

### Schritt 2: Code zu GitHub pushen

```bash
# Im simpleDo Ordner
git add .
git commit -m "Add PWA support and GitHub Pages deployment"
git branch -M main
git remote add origin https://github.com/DEIN-USERNAME/simpledo.git
git push -u origin main
```

### Schritt 3: GitHub Pages aktivieren

1. Gehe zu deinem Repository auf GitHub
2. Klicke auf **Settings** (Einstellungen)
3. Gehe zu **Pages** im linken Menü
4. Unter **Build and deployment**:
   - Source: **GitHub Actions** auswählen
5. Der Workflow wird automatisch laufen bei jedem Push zu `main`

### Schritt 4: Deployment überprüfen

1. Gehe zum **Actions** Tab in deinem Repository
2. Warte bis der "Deploy to GitHub Pages" Workflow fertig ist (grüner Haken)
3. Deine App ist jetzt live unter:
   ```
   https://DEIN-USERNAME.github.io/simpledo/
   ```

## PWA Installation auf dem Handy

### Android (Chrome/Edge)

1. Öffne die App-URL in Chrome: `https://DEIN-USERNAME.github.io/simpledo/`
2. Tippe auf das **Menü** (⋮) oben rechts
3. Wähle **"Zum Startbildschirm hinzufügen"** oder **"App installieren"**
4. Bestätige die Installation
5. Die App erscheint jetzt wie eine native App auf deinem Homescreen

### iOS (Safari)

1. Öffne die App-URL in Safari
2. Tippe auf den **Teilen-Button** (Quadrat mit Pfeil nach oben)
3. Scrolle runter und wähle **"Zum Home-Bildschirm"**
4. Gib einen Namen ein (z.B. "SimpleDo")
5. Tippe auf **Hinzufügen**
6. Die App erscheint auf deinem Homescreen

### Desktop (Chrome/Edge)

1. Öffne die App-URL im Browser
2. Klicke auf das **Install-Icon** (⊕) in der Adressleiste
3. Oder: Menü → "SimpleDo installieren..."
4. Die App öffnet sich in einem eigenen Fenster

## Wie funktioniert die Hybrid-Sync?

### LocalStorage First (Offline-fähig)
- Todos werden **immer** zuerst in LocalStorage gespeichert
- App funktioniert **komplett offline**
- Keine Internetverbindung nötig

### Optionale Server-Synchronisation
- Wenn Backend-Server erreichbar ist: automatische Sync
- Sync läuft alle 30 Sekunden im Hintergrund
- Bei Konflikten: **neueste Version** (nach Timestamp) gewinnt

### Status-Anzeige
- **Grün (Synced)**: Mit Server verbunden und synchronisiert
- **Rot (Offline)**: Nur LocalStorage, keine Server-Verbindung

## Backend-Server (Optional)

Falls du den Backend-Server nutzen möchtest:

### Lokales Netzwerk (wie bisher)

```bash
cd backend-nodejs
npm start
```

Die App verbindet sich automatisch mit:
- `http://localhost:3000/api` (wenn lokal geöffnet)
- Funktioniert auch über lokales Netzwerk

### Server in der Cloud hosten

Du kannst den Backend-Server auf folgenden Plattformen hosten:

1. **Railway.app** (Empfohlen)
   - Kostenlos für Hobby-Projekte
   - Deploy mit einem Klick

2. **Render.com**
   - Kostenloses Tier verfügbar
   - Auto-Deploy von GitHub

3. **Fly.io**
   - Kostenlos für kleine Apps

### API URL anpassen

Falls du einen Server hostest, musst du die API URL in `app.js` anpassen:

```javascript
// Zeile 6 in frontend/app.js
const API_BASE_URL = 'https://dein-server.railway.app/api';
```

Oder du lässt es wie es ist - dann funktioniert die App offline mit LocalStorage.

## Troubleshooting

### PWA wird nicht zur Installation angeboten

- Stelle sicher, dass die App über **HTTPS** läuft (GitHub Pages macht das automatisch)
- Prüfe in den Browser DevTools → Application → Manifest
- Service Worker muss erfolgreich registriert sein

### Service Worker Fehler

```bash
# Im Browser DevTools → Console
# Prüfe auf Fehler bei der Service Worker Registrierung
```

Lösung:
- Cache leeren: DevTools → Application → Clear Storage
- Seite neu laden mit Strg+Shift+R (Hard Reload)

### Icons werden nicht angezeigt

Die SVG Icons sollten funktionieren. Falls du PNG möchtest:

1. Öffne `frontend/generate-icons.html` im Browser
2. Klicke auf "Generate Icons"
3. Lade die generierten PNG Dateien herunter
4. Speichere sie als `icon-192.png` und `icon-512.png` im `frontend/` Ordner
5. Ändere in `manifest.json` den `type` von `image/svg+xml` zu `image/png`

### Todos werden nicht gespeichert

- Prüfe ob LocalStorage aktiviert ist (Private/Inkognito-Modus kann das blockieren)
- Browser DevTools → Application → Local Storage → prüfe ob `simpledo-todos` existiert

### Sync funktioniert nicht

- Status zeigt **"Offline"**: Backend-Server läuft nicht
- Status zeigt **"Synced"**: Alles ok, Sync funktioniert
- CORS-Fehler in Console: Server muss CORS für deine GitHub Pages URL erlauben

## Weitere Anpassungen

### App-Name ändern

Ändere in `frontend/manifest.json`:
```json
{
  "name": "Dein App Name",
  "short_name": "DeinApp"
}
```

### Theme-Farben ändern

In `frontend/manifest.json`:
```json
{
  "background_color": "#deine-farbe",
  "theme_color": "#deine-farbe"
}
```

Und in `frontend/style.css` die Gradient-Farben anpassen.

### Eigene Icons

1. Erstelle Icons in 192x192 und 512x512 Pixel
2. Exportiere als PNG oder SVG
3. Ersetze `icon-192.svg` und `icon-512.svg`
4. Icons sollten quadratisch sein mit transparentem Hintergrund

## Vorteile dieser Lösung

✅ **Offline-fähig** - Funktioniert ohne Internet
✅ **Schnell** - LocalStorage ist sofort verfügbar
✅ **Installierbar** - Wie eine native App
✅ **Sync-fähig** - Optional mit eigenem Server
✅ **Kostenlos** - GitHub Pages ist gratis
✅ **Automatisch** - Deploy via Git Push
✅ **Plattform-übergreifend** - Android, iOS, Desktop

## Lizenz

UNLICENSED - Privates Projekt für persönliche Nutzung
