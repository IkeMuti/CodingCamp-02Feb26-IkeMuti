// Temporary storage for todo items with persistence
let todos = [];
let currentFilter = 'all';

const STORAGE_KEY = 'ike_todos_v1';

// Add a new todo item
function addTodo() {
    const todoInput = document.getElementById('todo-input');
    const todoDate = document.getElementById('todo-date');

    if (todoInput.value.trim() === '' || todoDate.value === '') {
        alert('Please enter both a todo item and a due date.');
        return;
    }

    const newTodo = {
        id: Date.now(),
        todo: todoInput.value.trim(),
        date: todoDate.value,
        completed: false
    };

    todos.push(newTodo);

    todoInput.value = '';
    todoDate.value = '';

    saveTodos();
    renderTodos();
}

// Render todo items into the table body
function renderTodos() {
    const todoList = document.getElementById('todo-list');

    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'completed') return todo.completed;
        if (currentFilter === 'uncompleted') return !todo.completed;
        return true;
    });

    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<tr class="no-tasks"><td colspan="4">No task found</td></tr>';
        return;
    }

    filteredTodos.forEach((item) => {
        const statusClass = item.completed ? 'status-completed' : 'status-pending';
        const statusText = item.completed ? 'Completed' : 'Pending';
        const completeButtonText = item.completed ? 'Undo' : 'Complete';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(item.todo)}</td>
            <td>${formatDate(item.date)}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>
                <button class="btn-action ${item.completed ? 'btn-delete' : 'btn-complete'}" onclick="toggleTodo(${item.id})">${completeButtonText}</button>
                <button class="btn-action btn-delete" onclick="deleteTodo(${item.id})">Delete</button>
            </td>
        `;
        todoList.appendChild(row);
    });
}

// Simple HTML escape for safety when inserting text
function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Format date YYYY-MM-DD to readable form
function formatDate(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', options);
}

// Persist todos to localStorage
function saveTodos() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
        console.error('Failed to save todos to localStorage', e);
    }
}

// Load todos from localStorage
function loadTodos() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            todos = JSON.parse(raw);
        } else {
            todos = [];
        }
    } catch (e) {
        console.error('Failed to load todos from localStorage', e);
        todos = [];
    }
}

// Toggle completion state
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// Delete single todo
function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

// Delete all todos
function deleteAllTodos() {
    if (todos.length === 0) {
        alert('No tasks to delete!');
        return;
    }
    if (confirm('Are you sure you want to delete all tasks?')) {
        todos = [];
        currentFilter = 'all';
        const sel = document.getElementById('filter-todos');
        if (sel) sel.value = 'all';
        saveTodos();
        renderTodos();
    }
}

// Filter todos and re-render
function filterTodos() {
    const filterSelect = document.getElementById('filter-todos');
    currentFilter = filterSelect ? filterSelect.value : 'all';
    renderTodos();
}

// Initialize: load stored todos and render when DOM ready
window.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    const sel = document.getElementById('filter-todos');
    if (sel) sel.value = currentFilter;
    renderTodos();
});