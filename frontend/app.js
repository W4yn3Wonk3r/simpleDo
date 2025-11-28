// ============================================================================
// Configuration
// ============================================================================

const STORAGE_KEY = 'simpledo-todos';
const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:${window.location.port || 3000}/api`;

// ============================================================================
// State Management
// ============================================================================

let todos = [];
let isOnline = false;
let currentEditingId = null;
let syncInProgress = false;

// ============================================================================
// DOM Elements
// ============================================================================

const elements = {
  todoInput: document.getElementById('todoInput'),
  addBtn: document.getElementById('addBtn'),
  todoList: document.getElementById('todoList'),
  todoCount: document.getElementById('todoCount'),
  statusIndicator: document.getElementById('statusIndicator'),
  statusText: document.getElementById('statusText'),
  errorMessage: document.getElementById('errorMessage'),
  emptyState: document.getElementById('emptyState'),
  loadingState: document.getElementById('loadingState')
};

// ============================================================================
// LocalStorage Functions
// ============================================================================

/**
 * Load todos from LocalStorage
 */
function loadFromLocalStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      return data.todos || [];
    }
  } catch (error) {
    console.error('Error loading from LocalStorage:', error);
  }
  return [];
}

/**
 * Save todos to LocalStorage
 */
function saveToLocalStorage(todosToSave) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos: todosToSave }));
  } catch (error) {
    console.error('Error saving to LocalStorage:', error);
  }
}

/**
 * Generate a unique ID for new todos
 * Uses crypto.randomUUID() if available, otherwise falls back to timestamp+random
 */
function generateId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers: timestamp + random
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ============================================================================
// API Functions
// ============================================================================

/**
 * Check server health
 */
async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000)
    });
    if (response.ok) {
      updateConnectionStatus(true);
      return true;
    }
    updateConnectionStatus(false);
    return false;
  } catch (error) {
    updateConnectionStatus(false);
    return false;
  }
}

/**
 * Fetch all todos from API
 */
async function fetchTodosFromAPI() {
  try {
    const response = await fetch(`${API_BASE_URL}/todos`, {
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) {
      throw new Error('Failed to fetch todos');
    }
    const data = await response.json();
    return data.todos || [];
  } catch (error) {
    console.error('Error fetching todos from API:', error);
    return null;
  }
}

/**
 * Sync todos with server
 */
async function syncWithServer() {
  if (syncInProgress || !isOnline) return;

  syncInProgress = true;
  try {
    const serverTodos = await fetchTodosFromAPI();
    if (serverTodos === null) {
      syncInProgress = false;
      return;
    }

    // Merge local and server todos with conflict resolution
    const localTodos = loadFromLocalStorage();
    const merged = mergeTodos(localTodos, serverTodos);

    // Update server with merged todos if needed
    await pushTodosToServer(merged);

    // Update local state and storage
    todos = merged;
    saveToLocalStorage(todos);
    renderTodos();
  } catch (error) {
    console.error('Error syncing with server:', error);
  } finally {
    syncInProgress = false;
  }
}

/**
 * Merge local and server todos (conflict resolution by timestamp)
 */
function mergeTodos(localTodos, serverTodos) {
  const todoMap = new Map();

  // Add all server todos
  serverTodos.forEach(todo => {
    todoMap.set(todo.id, todo);
  });

  // Merge with local todos (newer wins)
  localTodos.forEach(localTodo => {
    const serverTodo = todoMap.get(localTodo.id);
    if (!serverTodo) {
      // Local-only todo
      todoMap.set(localTodo.id, localTodo);
    } else {
      // Compare timestamps - newer wins
      const localTime = new Date(localTodo.created_at).getTime();
      const serverTime = new Date(serverTodo.created_at).getTime();
      if (localTime > serverTime) {
        todoMap.set(localTodo.id, localTodo);
      }
    }
  });

  return Array.from(todoMap.values());
}

/**
 * Push todos to server
 */
async function pushTodosToServer(todosToSync) {
  try {
    const serverTodos = await fetchTodosFromAPI();
    if (serverTodos === null) return;

    // Find todos that need to be created on server
    const serverIds = new Set(serverTodos.map(t => t.id));
    const newTodos = todosToSync.filter(t => !serverIds.has(t.id));

    // Create new todos on server
    for (const todo of newTodos) {
      await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(todo),
        signal: AbortSignal.timeout(5000)
      });
    }
  } catch (error) {
    console.error('Error pushing to server:', error);
  }
}

// ============================================================================
// Todo CRUD Operations (LocalStorage first)
// ============================================================================

/**
 * Create a new todo (LocalStorage first, then sync)
 */
async function createTodo(title) {
  try {
    const newTodo = {
      id: generateId(),
      title: title.trim(),
      created_at: new Date().toISOString()
    };

    // Add to local state
    todos.push(newTodo);
    saveToLocalStorage(todos);
    renderTodos();
    hideError();

    // Try to sync with server in background
    if (isOnline) {
      try {
        await fetch(`${API_BASE_URL}/todos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTodo),
          signal: AbortSignal.timeout(5000)
        });
      } catch (error) {
        console.log('Server sync failed, todo saved locally:', error);
      }
    }

    return newTodo;
  } catch (error) {
    console.error('Error creating todo:', error);
    showError(error.message);
    throw error;
  }
}

/**
 * Update a todo (LocalStorage first, then sync)
 */
async function updateTodo(id, title) {
  try {
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error('Todo not found');
    }

    // Update locally
    todos[index].title = title.trim();
    saveToLocalStorage(todos);
    renderTodos();
    hideError();

    // Try to sync with server in background
    if (isOnline) {
      try {
        await fetch(`${API_BASE_URL}/todos/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: title.trim() }),
          signal: AbortSignal.timeout(5000)
        });
      } catch (error) {
        console.log('Server sync failed, todo updated locally:', error);
      }
    }

    return todos[index];
  } catch (error) {
    console.error('Error updating todo:', error);
    showError(error.message);
    throw error;
  }
}

/**
 * Delete a todo (LocalStorage first, then sync)
 */
async function deleteTodo(id) {
  try {
    // Delete locally
    todos = todos.filter(t => t.id !== id);
    saveToLocalStorage(todos);
    renderTodos();
    hideError();

    // Try to sync with server in background
    if (isOnline) {
      try {
        await fetch(`${API_BASE_URL}/todos/${id}`, {
          method: 'DELETE',
          signal: AbortSignal.timeout(5000)
        });
      } catch (error) {
        console.log('Server sync failed, todo deleted locally:', error);
      }
    }
  } catch (error) {
    console.error('Error deleting todo:', error);
    showError(error.message);
    throw error;
  }
}

// ============================================================================
// UI Functions
// ============================================================================

/**
 * Update connection status indicator
 */
function updateConnectionStatus(online) {
  isOnline = online;

  if (online) {
    elements.statusIndicator.className = 'status-indicator online';
    elements.statusText.textContent = 'Synced';
  } else {
    elements.statusIndicator.className = 'status-indicator offline';
    elements.statusText.textContent = 'Offline';
  }
}

/**
 * Show error message
 */
function showError(message) {
  elements.errorMessage.textContent = message;
  elements.errorMessage.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
  elements.errorMessage.classList.add('hidden');
}

/**
 * Format date for display
 */
function formatDate(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString();
}

/**
 * Render all todos
 */
function renderTodos() {
  elements.loadingState.classList.add('hidden');

  if (todos.length === 0) {
    elements.todoList.classList.add('hidden');
    elements.emptyState.classList.remove('hidden');
  } else {
    elements.todoList.classList.remove('hidden');
    elements.emptyState.classList.add('hidden');

    elements.todoList.innerHTML = todos
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(todo => createTodoElement(todo))
      .join('');
  }

  elements.todoCount.textContent = todos.length;
}

/**
 * Create HTML for a single todo item
 */
function createTodoElement(todo) {
  return `
    <div class="todo-item" data-id="${todo.id}">
      <div class="todo-content">
        <div class="todo-text">
          <div class="todo-title">${escapeHtml(todo.title)}</div>
          <div class="todo-date">${formatDate(todo.created_at)}</div>
        </div>
        <div class="todo-actions">
          <button class="btn btn-edit" onclick="startEditing('${todo.id}')">Edit</button>
          <button class="btn btn-danger" onclick="handleDelete('${todo.id}')">Delete</button>
        </div>
      </div>
      <div class="todo-edit-form" id="edit-form-${todo.id}">
        <input
          type="text"
          class="todo-edit-input"
          id="edit-input-${todo.id}"
          value="${escapeHtml(todo.title)}"
          maxlength="200"
        >
        <div class="todo-edit-actions">
          <button class="btn btn-save" onclick="saveEdit('${todo.id}')">Save</button>
          <button class="btn btn-cancel" onclick="cancelEdit('${todo.id}')">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Start editing a todo
 */
function startEditing(id) {
  // Cancel any existing edit
  if (currentEditingId) {
    cancelEdit(currentEditingId);
  }

  currentEditingId = id;
  const todoItem = document.querySelector(`[data-id="${id}"]`);
  const editForm = document.getElementById(`edit-form-${id}`);
  const editInput = document.getElementById(`edit-input-${id}`);

  todoItem.classList.add('editing');
  editForm.classList.add('active');
  editInput.focus();
  editInput.select();
}

/**
 * Save edited todo
 */
async function saveEdit(id) {
  const editInput = document.getElementById(`edit-input-${id}`);
  const newTitle = editInput.value.trim();

  if (!newTitle) {
    showError('Title cannot be empty');
    return;
  }

  try {
    await updateTodo(id, newTitle);
    cancelEdit(id);
  } catch (error) {
    // Error already handled in updateTodo
  }
}

/**
 * Cancel editing
 */
function cancelEdit(id) {
  const todoItem = document.querySelector(`[data-id="${id}"]`);
  const editForm = document.getElementById(`edit-form-${id}`);

  if (todoItem && editForm) {
    todoItem.classList.remove('editing');
    editForm.classList.remove('active');
  }

  currentEditingId = null;
}

/**
 * Handle todo deletion
 */
async function handleDelete(id) {
  if (confirm('Delete this todo?')) {
    try {
      await deleteTodo(id);
    } catch (error) {
      // Error already handled in deleteTodo
    }
  }
}

/**
 * Handle add todo button click
 */
async function handleAddTodo() {
  const title = elements.todoInput.value.trim();

  if (!title) {
    showError('Please enter a todo title');
    return;
  }

  try {
    elements.addBtn.disabled = true;
    await createTodo(title);
    elements.todoInput.value = '';
    elements.todoInput.focus();
  } catch (error) {
    // Error already handled in createTodo
  } finally {
    elements.addBtn.disabled = false;
  }
}

// ============================================================================
// Event Listeners
// ============================================================================

// Add todo on button click
elements.addBtn.addEventListener('click', handleAddTodo);

// Add todo on Enter key
elements.todoInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleAddTodo();
  }
});

// Clear error on input focus
elements.todoInput.addEventListener('focus', hideError);

// Handle edit form submission with Enter key
document.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && currentEditingId) {
    const activeInput = document.getElementById(`edit-input-${currentEditingId}`);
    if (document.activeElement === activeInput) {
      saveEdit(currentEditingId);
    }
  }
});

// Handle edit form cancellation with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && currentEditingId) {
    cancelEdit(currentEditingId);
  }
});

// ============================================================================
// Initialization
// ============================================================================

/**
 * Initialize the application
 */
async function init() {
  console.log('Initializing SimpleDo App...');
  console.log('API Base URL:', API_BASE_URL);

  // Load from LocalStorage first (instant)
  todos = loadFromLocalStorage();
  renderTodos();
  elements.loadingState.classList.add('hidden');

  // Check server health in background
  const healthy = await checkHealth();

  if (healthy) {
    // Sync with server in background
    syncWithServer();

    // Set up periodic sync (every 30 seconds)
    setInterval(async () => {
      await checkHealth();
      if (isOnline) {
        syncWithServer();
      }
    }, 30000);
  }

  // Set up periodic health check (every 10 seconds)
  setInterval(checkHealth, 10000);
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
