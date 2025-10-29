# Local Todo Application - Project Specification

## Overview
A locally-hosted todo application designed for use within a home/office WLAN, with a desktop PC acting as the server and mobile devices as clients.

## Core Requirements

### Architecture
- **Server**: Desktop PC running backend + file storage
- **Client**: Mobile phone accessing via web browser
- **Network**: Local WLAN only (no internet/cloud services)
- **Storage**: File-based (no external database)

### Key Principles
1. **Local-First**: All data stays on local network
2. **No Third-Party Services**: No Google Drive, Dropbox, etc.
3. **Backend-Agnostic**: Frontend talks to API contract, backend is replaceable
4. **Simplicity**: Start with minimal viable features

## Technical Design

### Backend (Replaceable)
- **First Implementation**: Node.js + Express
- **Future Options**: Python (Flask/FastAPI), Go, Rust, etc.
- **Responsibility**:
  - Serve web interface
  - Manage todo file (read/write)
  - Provide REST API
  - Run on local network (e.g., 192.168.x.x:PORT)

### Frontend
- Web-based interface (HTML/CSS/JavaScript)
- Accessible from any device on WLAN
- Talks only to API (backend-agnostic)
- Used by both desktop and mobile

### Data Storage
- **Format**: To be decided (JSON or SQLite)
- **Location**: Desktop PC filesystem
- **Single Source of Truth**: Backend manages all file access

### Todo States
1. **Persisted**: Successfully saved to file
2. **In-Memory/Pending**: Created but not yet saved (when file unreachable)
3. **Future consideration**: Offline mode with sync when reconnected

## API Contract (To Be Defined)
Core endpoints needed:
- List all todos
- Create new todo
- Update existing todo
- Delete todo
- Health check

Detailed API documentation to be created in separate file.

## Implementation Phases

### Phase 1: Basic Functionality
- Node.js + Express backend
- Simple file storage (JSON)
- Basic web interface
- CRUD operations for todos

### Phase 2: Enhanced Features
- Todo states (pending/saved)
- Offline detection
- Better error handling

### Phase 3: Alternative Backends
- Reimplement backend in another language
- Verify API contract works as expected

## Open Questions
- [ ] Choose file format: JSON vs SQLite
- [ ] Desktop PC interface: same web UI or separate?
- [ ] Mobile offline behavior: error message or queue for sync?
- [ ] Todo data structure: what fields? (title, description, status, dates, etc.)

## Technology Stack (Phase 1)
- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JavaScript (or framework TBD)
- **Storage**: JSON file (initially)
- **Network**: HTTP server on local WLAN

## Non-Requirements
- No user authentication (trusted local network)
- No encryption (local network assumed secure)
- No real-time collaboration features (initially)
- No mobile native app (web interface only)

---

*Document created: 2025-10-29*
