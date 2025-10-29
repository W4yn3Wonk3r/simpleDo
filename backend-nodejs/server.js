const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const TODOS_FILE = path.join(__dirname, 'todos.json');

// CORS Configuration - Allow local network only
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, or same-origin)
    if (!origin) return callback(null, true);

    // Allow local network IPs (192.168.x.x, 10.x.x.x, localhost)
    if (origin.match(/^http:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|localhost|127\.0\.0\.1)(:\d+)?$/)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

// Middleware
app.use(express.json());

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// ============================================================================
// FILE OPERATIONS
// ============================================================================

/**
 * Initialize todos file if it doesn't exist
 */
async function initializeTodosFile() {
  try {
    await fs.access(TODOS_FILE);
  } catch (error) {
    // File doesn't exist, create it
    await fs.writeFile(TODOS_FILE, JSON.stringify({ todos: [] }, null, 2));
    console.log('Created todos.json file');
  }
}

/**
 * Read todos from file
 */
async function readTodos() {
  try {
    const data = await fs.readFile(TODOS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading todos:', error);
    throw new Error('Failed to read todos');
  }
}

/**
 * Write todos to file
 */
async function writeTodos(data) {
  try {
    await fs.writeFile(TODOS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing todos:', error);
    throw new Error('Failed to write todos');
  }
}

/**
 * Generate UUID v4
 */
function generateId() {
  return crypto.randomUUID();
}

/**
 * Get current timestamp in ISO 8601 format
 */
function getCurrentTimestamp() {
  return new Date().toISOString();
}

// ============================================================================
// API ENDPOINTS
// ============================================================================

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', async (req, res) => {
  try {
    await fs.access(TODOS_FILE);
    res.json({
      status: 'ok',
      timestamp: getCurrentTimestamp()
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      error: 'Cannot access todo file'
    });
  }
});

/**
 * GET /api/todos
 * Get all todos
 */
app.get('/api/todos', async (req, res) => {
  try {
    const data = await readTodos();
    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to read todos'
    });
  }
});

/**
 * POST /api/todos
 * Create a new todo
 */
app.post('/api/todos', async (req, res) => {
  try {
    const { title } = req.body;

    // Validate title
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({
        error: 'Title is required'
      });
    }

    // Read current todos
    const data = await readTodos();

    // Create new todo
    const newTodo = {
      id: generateId(),
      title: title.trim(),
      created_at: getCurrentTimestamp()
    };

    // Add to array
    data.todos.push(newTodo);

    // Write back to file
    await writeTodos(data);

    // Return created todo
    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create todo'
    });
  }
});

/**
 * PUT /api/todos/:id
 * Update a todo's title
 */
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    // Validate title
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({
        error: 'Title is required'
      });
    }

    // Read current todos
    const data = await readTodos();

    // Find todo by id
    const todoIndex = data.todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
      return res.status(404).json({
        error: 'Todo not found'
      });
    }

    // Update title (keep id and created_at unchanged)
    data.todos[todoIndex].title = title.trim();

    // Write back to file
    await writeTodos(data);

    // Return updated todo
    res.json(data.todos[todoIndex]);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to update todo'
    });
  }
});

/**
 * DELETE /api/todos/:id
 * Delete a todo
 */
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Read current todos
    const data = await readTodos();

    // Find todo by id
    const todoIndex = data.todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
      return res.status(404).json({
        error: 'Todo not found'
      });
    }

    // Remove todo
    data.todos.splice(todoIndex, 1);

    // Write back to file
    await writeTodos(data);

    // Return 204 No Content
    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      error: 'Failed to delete todo'
    });
  }
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

async function startServer() {
  try {
    // Initialize todos file
    await initializeTodosFile();

    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log('='.repeat(50));
      console.log('Local Todo Server Started');
      console.log('='.repeat(50));
      console.log(`Port: ${PORT}`);
      console.log(`Todos file: ${TODOS_FILE}`);
      console.log('');
      console.log('Access from:');
      console.log(`  - This device: http://localhost:${PORT}`);
      console.log(`  - Local network: http://<your-local-ip>:${PORT}`);
      console.log('');
      console.log('API Endpoints:');
      console.log(`  - GET    /api/health`);
      console.log(`  - GET    /api/todos`);
      console.log(`  - POST   /api/todos`);
      console.log(`  - PUT    /api/todos/:id`);
      console.log(`  - DELETE /api/todos/:id`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
