# SimpleDo - PWA & GitHub Pages Update

## Zusammenfassung der Änderungen

Diese Version macht SimpleDo zu einer vollwertigen Progressive Web App (PWA), die auf GitHub Pages gehostet und auf dem Handy installiert werden kann.

## Neue Features

### 1. Hybrid LocalStorage + Server Sync
- **LocalStorage First**: Todos werden immer zuerst lokal gespeichert
- **Offline-fähig**: App funktioniert komplett ohne Internetverbindung
- **Auto-Sync**: Synchronisiert automatisch mit Backend-Server (falls verfügbar)
- **Konfliktauflösung**: Neueste Version gewinnt bei Konflikten (Timestamp-basiert)
- **Verbesserte UUID-Generierung**: `crypto.randomUUID()` mit Fallback

### 2. Progressive Web App (PWA)
- **Installierbar**: Kann auf Handy & Desktop installiert werden
- **Service Worker**: Cached die App für Offline-Nutzung
- **App Manifest**: Definiert App-Name, Icons, Farben
- **Native App Feeling**: Läuft im Vollbild-Modus

### 3. GitHub Pages Deployment
- **Automatisches Deployment**: GitHub Actions Workflow
- **Kostenlos**: Hosting via GitHub Pages
- **HTTPS**: Automatisch SSL-verschlüsselt
- **Ein Push = Live**: Änderungen werden automatisch deployed

## Geänderte Dateien

### Frontend Updates

**frontend/app.js** (komplett überarbeitet)
- LocalStorage Integration
- Hybrid Sync-Logik
- Verbesserte UUID-Generierung (`crypto.randomUUID()` + Fallback)
- Offline-First Architektur
- Background Sync (alle 30 Sekunden)
- Konfliktauflösung bei Server-Sync

**frontend/index.html**
- PWA Meta-Tags hinzugefügt
- Service Worker Registration
- Manifest-Link
- iOS-spezifische Tags
- Icon-Links

**frontend/manifest.json** (NEU)
- App-Name und Beschreibung
- Icons (192x192, 512x512)
- Theme-Farben
- Standalone Display Mode
- App-Shortcuts

**frontend/sw.js** (NEU)
- Service Worker für Offline-Support
- Cache-First für statische Ressourcen
- Network-First für API-Calls
- Automatisches Cache-Management

**frontend/icon-192.svg** (NEU)
- App Icon 192x192 Pixel
- SVG-Format (skalierbar)

**frontend/icon-512.svg** (NEU)
- App Icon 512x512 Pixel
- SVG-Format (skalierbar)

### Deployment

**.github/workflows/deploy.yml** (NEU)
- GitHub Actions Workflow
- Automatisches Deployment zu GitHub Pages
- Triggered bei Push zu `main` Branch

### Dokumentation

**DEPLOYMENT.md** (NEU)
- Ausführliche Anleitung für GitHub Pages Setup
- PWA Installation auf Android/iOS/Desktop
- Backend-Server Setup (optional)
- Troubleshooting Guide

**CHANGES.md** (diese Datei)
- Übersicht aller Änderungen
- Feature-Liste

### Tools

**create-icons.py** (NEU)
- Python-Script zum Generieren der SVG Icons
- Keine Dependencies benötigt

**frontend/generate-icons.html** (NEU)
- Browser-basierter Icon-Generator
- Erstellt PNG-Versionen der Icons (optional)

## Technische Details

### LocalStorage Schema
```javascript
{
  "simpledo-todos": {
    "todos": [
      {
        "id": "uuid-v4",
        "title": "Todo Text",
        "created_at": "ISO-8601 Timestamp"
      }
    ]
  }
}
```

### Sync-Strategie

1. **Create/Update/Delete**: Sofort in LocalStorage
2. **Background Sync**: Versucht Server-Update (nicht-blockierend)
3. **Periodic Sync**: Alle 30 Sekunden mit Server synchronisieren
4. **Konfliktauflösung**: Neueste `created_at` Timestamp gewinnt
5. **Fehlerbehandlung**: Bei Server-Fehler bleibt LocalStorage Master

### Service Worker Cache-Strategie

- **Statische Assets** (HTML, CSS, JS): Cache-First
- **API Calls**: Network-First mit Cache-Fallback
- **Automatische Updates**: Neue Service Worker ersetzen alte
- **Cache-Name**: `simpledo-v1` (versioniert)

## Breaking Changes

### Keine Breaking Changes für Nutzer

Die App ist **vollständig rückwärtskompatibel**:
- Backend-Server funktioniert weiterhin wie bisher
- Alte API-Aufrufe funktionieren noch
- Frontend funktioniert auch ohne Backend (neu)

### Entwickler-Hinweise

Falls du den Code anpasst:

1. **API URL**: Wird automatisch erkannt (`window.location`)
2. **Service Worker**: Bei Änderungen Version in `sw.js` hochzählen (`simpledo-v2`)
3. **LocalStorage Key**: `simpledo-todos` (nicht ändern, sonst Datenverlust)

## Migration von alter Version

Wenn du die alte Version nutzt:

1. **Daten bleiben erhalten**: Todos vom Server werden übernommen
2. **Erste Sync**: Beim ersten Laden werden Server-Todos in LocalStorage kopiert
3. **Danach**: Hybrid-Modus aktiv (LocalStorage + Server-Sync)

## Nächste Schritte

1. **Repository auf GitHub erstellen**
2. **Code pushen** (`git push origin main`)
3. **GitHub Pages aktivieren** (Settings → Pages → Source: GitHub Actions)
4. **App öffnen** unter `https://DEIN-USERNAME.github.io/simpledo/`
5. **Auf Handy installieren** (siehe DEPLOYMENT.md)

## Optionale Backend-Nutzung

Die App funktioniert jetzt in zwei Modi:

### Modus 1: Standalone (nur LocalStorage)
- Keine Server-Verbindung nötig
- Todos nur auf diesem Gerät
- Perfekt für persönliche Nutzung

### Modus 2: Mit Backend-Server
- Todos werden synchronisiert
- Mehrere Geräte können gleiche Todos sehen
- Backend-Server muss separat gehostet werden

Siehe DEPLOYMENT.md für Backend-Hosting-Optionen.

## Fragen?

Alle Details zur Installation und Nutzung findest du in:
- **DEPLOYMENT.md** - GitHub Pages & PWA Setup
- **README.md** - Allgemeine Projekt-Dokumentation
- **API_CONTRACT.md** - Backend API Dokumentation

---

**Version**: 2.0 (PWA + GitHub Pages)
**Datum**: 2025-11-28
