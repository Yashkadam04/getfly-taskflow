
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import {
  CheckCircle2,
  LogOut,
  Plus,
  Trash2,
  Check,
  Pencil,
  X
} from 'lucide-react';
import './style.css';

// API configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Attach authentication token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }

  return config;
});

const CATEGORIES = ['Personal', 'Study', 'Work', 'Projects'];

function App() {
  // Authentication states
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');

  // Task states
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Personal');
  const [dueAt, setDueAt] = useState('');

  // Filters and sorting
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Edit task states
  const [editingTask, setEditingTask] = useState(null);

  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Personal',
    dueAt: ''
  });

  // Load tasks
  const load = async () => {
    const response = await api.get('/tasks', {
      params: { search, status }
    });

    setTasks(response.data.tasks);
  };

  // Restore logged-in user
  useEffect(() => {
    if (localStorage.getItem('token')) {
      api.get('/auth/me')
        .then(response => setUser(response.data.user))
        .catch(() => {
          localStorage.removeItem('token');
        });
    }
  }, []);

  // Refresh tasks when filters change
  useEffect(() => {
    if (user) {
      load().catch(console.error);
    }
  }, [user, search, status]);

  // Login and registration
  const submit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post(
        '/auth/' + mode,
        form
      );

      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);

    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to continue'
      );
    }
  };

  // Add new task
  const add = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      await api.post('/tasks', {
        title: title.trim(),
        description,
        priority,
        category,
        dueAt: dueAt || null
      });

      setTitle('');
      setDescription('');
      setPriority('Medium');
      setCategory('Personal');
      setDueAt('');

      await load();

    } catch (err) {
      alert(
        err.response?.data?.message || 'Unable to add task'
      );
    }
  };

  // Complete or reopen task
  const toggle = async (task) => {
    try {
      await api.patch('/tasks/' + task._id, {
        completed: !task.completed
      });

      await load();

    } catch (err) {
      alert('Unable to update task status');
    }
  };

  // Delete task
  const remove = async (task) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      await api.delete('/tasks/' + task._id);
      await load();

    } catch (err) {
      alert('Unable to delete task');
    }
  };

  // Open edit popup
  const openEdit = (task) => {
    let localDate = '';

    if (task.dueAt) {
      const date = new Date(task.dueAt);

      date.setMinutes(
        date.getMinutes() - date.getTimezoneOffset()
      );

      localDate = date.toISOString().slice(0, 16);
    }

    setEditingTask(task);

    setEditForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'Medium',
      category: task.category || 'Personal',
      dueAt: localDate
    });
  };

  // Save edited task
  const saveEdit = async (e) => {
    e.preventDefault();

    if (!editForm.title.trim()) return;

    try {
      await api.patch('/tasks/' + editingTask._id, {
        title: editForm.title.trim(),
        description: editForm.description,
        priority: editForm.priority,
        category: editForm.category,
        dueAt: editForm.dueAt || null
      });

      setEditingTask(null);
      await load();

    } catch (err) {
      alert(
        err.response?.data?.message || 'Unable to update task'
      );
    }
  };

  // Dashboard calculations
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    task => task.completed
  ).length;

  const pendingTasks = tasks.filter(
    task => !task.completed
  ).length;

  const overdueTasks = tasks.filter(
    task =>
      !task.completed &&
      task.dueAt &&
      new Date(task.dueAt) < new Date()
  ).length;

  const completionRate = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Sort tasks
  const sortedTasks = [...tasks].sort((a, b) => {
    const priorityOrder = {
      High: 1,
      Medium: 2,
      Low: 3
    };

    switch (sortBy) {
      case 'priority':
        return (
          (priorityOrder[a.priority] || 4) -
          (priorityOrder[b.priority] || 4)
        );

      case 'dueDate':
        if (!a.dueAt) return 1;
        if (!b.dueAt) return -1;

        return new Date(a.dueAt) - new Date(b.dueAt);

      case 'oldest':
        return new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0);

      case 'newest':
      default:
        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0);
    }
  });

  // Apply category filter
  const visibleTasks = sortedTasks.filter(task =>
    categoryFilter === 'all' ||
    (task.category || 'Personal') === categoryFilter
  );

  // Login and registration screen
  if (!user) {
    return (
      <main className="auth">
        <section>
          <div className="logo">✦ Taskflow</div>

          <h1>
            Make room for
            <br />
            <em>what matters.</em>
          </h1>

          <p>
            Your personal space to plan, focus and make progress.
          </p>
        </section>

        <form className="panel" onSubmit={submit}>
          <small>
            GETFLY TECHNOLOGIES · FULL STACK ASSIGNMENT
          </small>

          <h2>
            {mode === 'login'
              ? 'Welcome back'
              : 'Create your account'}
          </h2>

          {mode === 'register' && (
            <input
              placeholder="Full name"
              required
              value={form.name}
              onChange={e =>
                setForm({ ...form, name: e.target.value })
              }
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            required
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            minLength="8"
            placeholder="Password (8+ characters)"
            required
            value={form.password}
            onChange={e =>
              setForm({ ...form, password: e.target.value })
            }
          />

          {error && <p className="error">{error}</p>}

          <button className="primary">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <p className="switch">
            {mode === 'login'
              ? 'New here?'
              : 'Already registered?'}

            <button
              type="button"
              onClick={() =>
                setMode(mode === 'login' ? 'register' : 'login')
              }
            >
              {mode === 'login'
                ? 'Create account'
                : 'Sign in'}
            </button>
          </p>
        </form>
      </main>
    );
  }

  // Main dashboard
  return (
    <main className="app">

      {/* Header */}
      <header>
        <div className="logo">✦ Taskflow</div>

        <div>
          Hi, {user.name}

          <button
            className="plain"
            onClick={() => {
              localStorage.removeItem('token');
              setUser(null);
            }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <small>YOUR PERSONAL WORKSPACE</small>
        <h1>Make today count.</h1>
        <p>
          Plan your tasks. Protect your focus. See your progress.
        </p>
      </section>

      {/* Dashboard statistics */}
      <section className="stats-grid">

        <article className="stat-card">
          <span>Total Tasks</span>
          <h2>{totalTasks}</h2>
          <small>All your tasks</small>
        </article>

        <article className="stat-card">
          <span>Completed</span>
          <h2>{completedTasks}</h2>
          <small>Successfully finished</small>
        </article>

        <article className="stat-card">
          <span>Pending</span>
          <h2>{pendingTasks}</h2>
          <small>Still in progress</small>
        </article>

        <article className="stat-card">
          <span>Overdue</span>
          <h2>{overdueTasks}</h2>
          <small>Past due date</small>
        </article>

      </section>

      {/* Progress bar */}
      <section className="progress-panel">
        <div className="progress-heading">
          <strong>Overall Progress</strong>
          <strong>{completionRate}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <small>
          {completedTasks} of {totalTasks} tasks completed
        </small>
      </section>

      {/* Add task form */}
      <section className="compose">
        <form onSubmit={add}>

          <input
            placeholder="What needs to get done?"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Add a description (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {CATEGORIES.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <div className="row">

            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              type="datetime-local"
              value={dueAt}
              onChange={e => setDueAt(e.target.value)}
            />

            <button className="primary" type="submit">
              <Plus size={17} /> Add task
            </button>

          </div>
        </form>
      </section>

      {/* Task filters and sorting */}
      <section className="listhead">

        <h2>Your tasks</h2>

        <input
          placeholder="Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Upcoming</option>
        </select>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>

          {CATEGORIES.map(item => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="priority">Priority: High to Low</option>
          <option value="dueDate">Due Date: Earliest First</option>
        </select>

      </section>

      {/* Task list */}
      <section className="tasks">

        {visibleTasks.map(task => (
          <article
            className={`${task.completed ? 'done' : ''} priority-${(task.priority || 'medium').toLowerCase()}`}
            key={task._id}
          >

            <button
              className="round"
              onClick={() => toggle(task)}
              title={task.completed ? 'Reopen task' : 'Complete task'}
            >
              {task.completed ? <Check /> : <CheckCircle2 />}
            </button>

            <div className="taskbody">

              <strong>{task.title}</strong>

              <p>{task.description}</p>

              <small>
                <span className={`priority-label priority-${(task.priority || 'medium').toLowerCase()}`}>
                  {task.priority} priority
                </span>

                {' · '}

                <span className="category-label">
                  {task.category || 'Personal'}
                </span>

                {' · '}

                {task.dueAt
                  ? 'Due ' + new Date(task.dueAt).toLocaleString()
                  : 'No due date'}
              </small>

            </div>

            <div className="task-actions">

              <button
                className="plain"
                onClick={() => openEdit(task)}
                title="Edit task"
              >
                <Pencil size={17} />
              </button>

              <button
                className="plain"
                onClick={() => remove(task)}
                title="Delete task"
              >
                <Trash2 size={17} />
              </button>

            </div>

          </article>
        ))}

        {visibleTasks.length === 0 && (
          <p className="empty">
            No matching tasks found. Add a task or change your filters.
          </p>
        )}

      </section>

      {/* Edit task modal */}
      {editingTask && (
        <div className="modal-overlay">

          <form className="edit-modal" onSubmit={saveEdit}>

            <div className="modal-header">
              <h2>Edit Task</h2>

              <button
                type="button"
                className="plain"
                onClick={() => setEditingTask(null)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Task title</label>

            <input
              value={editForm.title}
              onChange={e =>
                setEditForm({
                  ...editForm,
                  title: e.target.value
                })
              }
              required
            />

            <label>Description</label>

            <textarea
              value={editForm.description}
              onChange={e =>
                setEditForm({
                  ...editForm,
                  description: e.target.value
                })
              }
            />

            <label>Priority</label>

            <select
              value={editForm.priority}
              onChange={e =>
                setEditForm({
                  ...editForm,
                  priority: e.target.value
                })
              }
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <label>Category</label>

            <select
              value={editForm.category}
              onChange={e =>
                setEditForm({
                  ...editForm,
                  category: e.target.value
                })
              }
            >
              {CATEGORIES.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label>Due date and time</label>

            <input
              type="datetime-local"
              value={editForm.dueAt}
              onChange={e =>
                setEditForm({
                  ...editForm,
                  dueAt: e.target.value
                })
              }
            />

            <div className="modal-actions">

              <button
                type="button"
                className="cancel-btn"
                onClick={() => setEditingTask(null)}
              >
                Cancel
              </button>

              <button type="submit" className="primary">
                Save Changes
              </button>

            </div>

          </form>
        </div>
      )}

    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
