 // ── State ────────────────────────────────────────────────────────────
let tasks = JSON.parse(localStorage.getItem('done-tasks') || '[]');
let filter = 'all'; // 'all' | 'active' | 'done'

// ── DOM refs ─────────────────────────────────────────────────────────
const form       = document.getElementById('add-form');
const input      = document.getElementById('task-input');
const taskList   = document.getElementById('task-list');
const statDone   = document.getElementById('stat-done');
const statTotal  = document.getElementById('stat-total');
const progressBar= document.getElementById('progress-bar');
const clearBtn   = document.getElementById('clear-done');
const tabs       = document.querySelectorAll('.tab');

// ── Save to localStorage ─────────────────────────────────────────────
function save() {
  localStorage.setItem('done-tasks', JSON.stringify(tasks));
}

// ── Render ───────────────────────────────────────────────────────────
function render() {
  taskList.innerHTML = '';

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'done')   return  t.done;
    return true;
  });

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    const messages = {
      all:    [ 'No tasks yet. Add one above!'],
      active: [ 'All caught up!'],
      done:   ['○',  'Nothing completed yet.'],
    };
    const [icon, msg] = messages[filter];
    empty.innerHTML = `<span>${icon}</span>${msg}`;
    taskList.appendChild(empty);
  } else {
    filtered.forEach(task => {
      taskList.appendChild(createTaskEl(task));
    });
  }

  updateStats();
}

// ── Create task element ───────────────────────────────────────────────
function createTaskEl(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.done ? ' done' : '');
  li.dataset.id = task.id;

  li.innerHTML = `
    <button class="check-btn" aria-label="Toggle task" data-id="${task.id}"></button>
    <span class="task-text">${escapeHtml(task.text)}</span>
    <span class="priority-dot"></span>
    <button class="delete-btn" aria-label="Delete task" data-id="${task.id}">✕</button>
  `;

  return li;
}

// ── Update stats & progress bar ───────────────────────────────────────
function updateStats() {
  const total     = tasks.length;
  const doneCount = tasks.filter(t => t.done).length;
  statTotal.textContent = total;
  statDone.textContent  = doneCount;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  progressBar.style.width = pct + '%';
}

// ── Add task ──────────────────────────────────────────────────────────
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const task = {
    id:   Date.now().toString(),
    text: trimmed,
    done: false,
  };
  tasks.unshift(task);
  save();
  render();
}

// ── Toggle task ───────────────────────────────────────────────────────
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    save();
    render();
  }
}

// ── Delete task ───────────────────────────────────────────────────────
function deleteTask(id) {
  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (li && li.tagName === 'LI') {
    li.classList.add('removing');
    li.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }, { once: true });
  } else {
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
  }
}

// ── Clear completed ───────────────────────────────────────────────────
function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
}

// ── Escape HTML ───────────────────────────────────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Event: form submit ────────────────────────────────────────────────
form.addEventListener('submit', (e) => {
  e.preventDefault();
  addTask(input.value);
  input.value = '';
  input.focus();
});

// ── Event: task list (delegation) ────────────────────────────────────
taskList.addEventListener('click', (e) => {
  const checkBtn  = e.target.closest('.check-btn');
  const deleteBtn = e.target.closest('.delete-btn');

  if (checkBtn)  toggleTask(checkBtn.dataset.id);
  if (deleteBtn) deleteTask(deleteBtn.dataset.id);
});

// ── Event: filter tabs ────────────────────────────────────────────────
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    filter = tab.dataset.filter;
    render();
  });
});

// ── Event: clear completed ────────────────────────────────────────────
clearBtn.addEventListener('click', clearCompleted);

// ── Event: keyboard shortcut (Escape to clear input) ─────────────────
input.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') input.value = '';
});

// ── Init ──────────────────────────────────────────────────────────────
render();
