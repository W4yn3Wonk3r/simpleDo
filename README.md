# Local Todo Application

A simple, local-first todo application that runs on your desktop PC and can be accessed from mobile devices on the same network.

## Features

- Local file-based storage (no external database)
- Access from any device on your WLAN
- Desktop PC acts as server
- Mobile-friendly responsive design
- Real-time connection status
- Add, edit, and delete todos
- Automatic timestamps

## Project Structure

```
.
├── README.md                 # This file
├── PROJECT_SPEC.md          # Project specification
├── API_CONTRACT.md          # API documentation
├── backend-nodejs/          # Node.js backend implementation
│   ├── package.json
│   ├── server.js
│   └── todos.json           # Created automatically
└── frontend/                # Web interface
    ├── index.html
    ├── style.css
    └── app.js
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher recommended)
- npm (comes with Node.js)

### Installation

1. Navigate to the backend directory:
```bash
cd backend-nodejs
```

2. Install dependencies:
```bash
npm install
```

### Running the Server

Start the server:
```bash
npm start
```

You should see output like:
```
==================================================
Local Todo Server Started
==================================================
Port: 3000
Todos file: /path/to/todos.json

Access from:
  - This device: http://localhost:3000
  - Local network: http://<your-local-ip>:3000

API Endpoints:
  - GET    /api/health
  - GET    /api/todos
  - POST   /api/todos
  - PUT    /api/todos/:id
  - DELETE /api/todos/:id
==================================================
```

### Finding Your Local IP Address

To access from mobile device, you need your desktop's local IP address:

**On Linux/Mac:**
```bash
ip addr show | grep "inet " | grep -v 127.0.0.1
# or
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**On Windows:**
```cmd
ipconfig
```

Look for an address like `192.168.1.100` or `10.0.0.50`

### Accessing the Application

**From Desktop:**
- Open browser and go to: `http://localhost:3000`

**From Mobile Phone (on same WLAN):**
- Open browser and go to: `http://<your-desktop-ip>:3000`
- Example: `http://192.168.1.100:3000`

## Usage

### Adding a Todo
1. Type your todo in the input field
2. Press Enter or click "Add" button
3. Todo appears in the list

### Editing a Todo
1. Click "Edit" button on a todo
2. Modify the text
3. Click "Save" or press Enter
4. Click "Cancel" or press Escape to cancel

### Deleting a Todo
1. Click "Delete" button on a todo
2. Confirm the deletion
3. Todo is removed

### Connection Status
- **Green dot**: Connected to server
- **Red dot**: Offline (server not reachable)
- **Yellow dot**: Connecting...

## Development

### Development Mode (Auto-restart on changes)

If you have Node.js v18.11.0 or higher:
```bash
npm run dev
```

This uses Node's built-in watch mode to restart the server when files change.

### Testing the API

**Check server health:**
```bash
curl http://localhost:3000/api/health
```

**Get all todos:**
```bash
curl http://localhost:3000/api/todos
```

**Create a todo:**
```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test todo"}'
```

**Update a todo:**
```bash
curl -X PUT http://localhost:3000/api/todos/<id> \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated todo"}'
```

**Delete a todo:**
```bash
curl -X DELETE http://localhost:3000/api/todos/<id>
```

## Architecture

### Backend (Replaceable)
The backend follows the API contract defined in `API_CONTRACT.md`. You can implement the same API in any language/framework:
- Current: Node.js + Express
- Future options: Python (Flask/FastAPI), Go, Rust, etc.

### Frontend (Backend-Agnostic)
The frontend only communicates via the API endpoints. It will work with any backend implementation that follows the contract.

### Data Storage
Todos are stored in a JSON file (`todos.json`) with this structure:
```json
{
  "todos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Buy groceries",
      "created_at": "2025-10-29T14:30:00Z"
    }
  ]
}
```

## Security Notes

- **CORS Protection**: Only allows requests from local network IPs (192.168.x.x, 10.x.x.x, localhost)
- **No Authentication**: Assumes trusted local network
- **No Encryption**: Data transmitted in plain HTTP on local network
- **File Access**: Only the backend accesses the todos file

## Troubleshooting

### Can't connect from mobile
1. Check both devices are on same WLAN
2. Verify desktop firewall allows port 3000
3. Confirm you're using correct desktop IP address
4. Try pinging desktop from mobile

### Server won't start
1. Check if port 3000 is already in use
2. Try different port: `PORT=3001 npm start`
3. Check Node.js is installed: `node --version`

### Todos not saving
1. Check file permissions in backend-nodejs directory
2. Look for error messages in server console
3. Verify `todos.json` was created

## Future Enhancements

Potential features to add:
- Offline mode with local storage sync
- Todo categories/tags
- Due dates and reminders
- Priority levels
- Search and filter
- Export/import functionality
- Alternative backend implementations

## License

UNLICENSED - Private project for personal use

---

**Created:** 2025-10-29
