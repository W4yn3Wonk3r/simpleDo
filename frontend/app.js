// ============================================================================
// Configuration
// ============================================================================

// Automatically detect API URL (works for both localhost and network access)
const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:${window.location.port || 3000}/api`;

// ============================================================================
// State Management
// ============================================================================

let todos = [];
let isOnline = false;
let currentEditingId = null;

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
// API Functions
// ============================================================================

/**
 * Check server health
 */
async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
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
async function fetchTodos() {
  try {
    const response = await fetch(`${API_BASE_URL}/todos`);
    if (!response.ok) {
      throw new Error('Failed to fetch todos');
    }
    const data = await response.json();
    todos = data.todos || [];
    renderTodos();
    hideError();
  } catch (error) {
    console.error('Error fetching todos:', error);
    showError('Failed to load todos. Check your connection.');
  }
}

/**
 * Create a new todo
 */
async function createTodo(title) {
  try {
    const response = await fetch(`${API_BASE_URL}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create todo');
    }

    const newTodo = await response.json();
    todos.push(newTodo);
    renderTodos();
    hideError();
    return newTodo;
  } catch (error) {
    console.error('Error creating todo:', error);
    showError(error.message);
    throw error;
  }
}

/**
 * Update a todo
 */
async function updateTodo(id, title) {
  try {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update todo');
    }

    const updatedTodo = await response.json();
    const index = todos.findIndex(t => t.id === id);
    if (index !== -1) {
      todos[index] = updatedTodo;
    }
    renderTodos();
    hideError();
    return updatedTodo;
  } catch (error) {
    console.error('Error updating todo:', error);
    showError(error.message);
    throw error;
  }
}

/**
 * Delete a todo
 */
async function deleteTodo(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete todo');
    }

    todos = todos.filter(t => t.id !== id);
    renderTodos();
    hideError();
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
    elements.statusText.textContent = 'Connected';
  } else {
    elements.statusIndicator.className = 'status-indicator offline';
    elements.statusText.textContent = 'Offline';
  }

  elements.addBtn.disabled = !online;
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
  if (!isOnline) {
    showError('Cannot edit while offline');
    return;
  }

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
  if (!isOnline) {
    showError('Cannot delete while offline');
    return;
  }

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

  if (!isOnline) {
    showError('Cannot add todos while offline');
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
    elements.addBtn.disabled = !isOnline;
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
  console.log('Initializing Todo App...');
  console.log('API Base URL:', API_BASE_URL);

  // Check health and load todos
  const healthy = await checkHealth();

  if (healthy) {
    await fetchTodos();
  } else {
    elements.loadingState.classList.add('hidden');
    showError('Cannot connect to server. Make sure the backend is running.');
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
