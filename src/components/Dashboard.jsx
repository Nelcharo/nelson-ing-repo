import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createTodo, deleteTodo, getTodos, updateTodo } from '../services/api.js';
import Navbar from './navbar.jsx';
import ToDoList from './ToDoList.jsx';

function statusOf(todo) {
  if (['todo', 'in_progress', 'completed'].includes(todo.status)) return todo.status;
  return todo.completed ? 'completed' : 'todo';
}

export default function Dashboard({ email, name, onSignOut }) {
  const [todos, setTodos] = useState([]);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const loadTodos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTodos();
      setTodos(Array.isArray(data) ? data : []);
      setNotice(null);
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTodos(); }, [loadTodos]);

  async function handleCreate(event) {
    event.preventDefault();
    const title = draft.trim();
    if (!title || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const todo = await createTodo(title);
      setTodos(current => [todo, ...current]);
      setDraft('');
      setFilter('all');
      setNotice({ type: 'success', text: 'Tâche ajoutée à ta liste.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusChange(todo, status) {
    try {
      const updated = await updateTodo(todo._id, { status, completed: status === 'completed' });
      setTodos(current => current.map(item => item._id === todo._id ? updated : item));
      setNotice({ type: 'success', text: `Statut modifié : ${status === 'todo' ? 'à faire' : status === 'in_progress' ? 'en cours' : 'terminée'}.` });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    }
  }

  function beginEdit(todo) {
    setEditingId(todo._id);
    setEditTitle(todo.title);
    setConfirmDeleteId(null);
    setNotice(null);
  }

  async function handleEdit(event, id) {
    event.preventDefault();
    const title = editTitle.trim();
    if (!title) return;
    setBusy(true);
    try {
      const updated = await updateTodo(id, { title });
      setTodos(current => current.map(item => item._id === id ? updated : item));
      setEditingId(null);
      setNotice({ type: 'success', text: 'Tâche mise à jour.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(todo) {
    if (deletingId) return;
    if (confirmDeleteId !== todo._id) {
      setConfirmDeleteId(todo._id);
      setEditingId(null);
      return;
    }
    setDeletingId(todo._id);
    setNotice(null);
    try {
      await deleteTodo(todo._id);
      setTodos(current => current.filter(item => item._id !== todo._id));
      setConfirmDeleteId(null);
      setNotice({ type: 'success', text: 'Tâche supprimée.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setDeletingId(null);
    }
  }

  const counts = useMemo(() => todos.reduce((result, todo) => {
    result[statusOf(todo)] += 1;
    return result;
  }, { todo: 0, in_progress: 0, completed: 0 }), [todos]);
  const completion = todos.length ? Math.round((counts.completed / todos.length) * 100) : 0;
  const visibleTodos = todos.filter(todo => filter === 'all' || statusOf(todo) === filter);

  function dismissEditing() {
    setEditingId(null);
    setConfirmDeleteId(null);
  }

  return (
    <section className={`dashboard-shell ${menuOpen ? 'menu-open' : ''}`} aria-label="Tableau de bord des tâches">
      <Navbar name={name} email={email} onSignOut={onSignOut} menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(open => !open)} onPhotoChange={setNotice} />

      <aside className="dashboard-sidebar" id="dashboard-sidebar" aria-label="Menu des tâches" aria-hidden={!menuOpen}>
        <p className="sidebar-label">MES TÂCHES</p>
        <nav className="sidebar-nav" aria-label="Filtres de tâches">
          <button className={filter === 'all' ? 'active' : ''} type="button" onClick={() => { setFilter('all'); setMenuOpen(false); }}>
            <span className="nav-symbol">◇</span><span>Toutes</span><span className="nav-count">{todos.length}</span>
          </button>
          <button className={filter === 'todo' ? 'active' : ''} type="button" onClick={() => { setFilter('todo'); setMenuOpen(false); }}>
            <span className="nav-symbol">○</span><span>À faire</span><span className="nav-count">{counts.todo}</span>
          </button>
          <button className={filter === 'in_progress' ? 'active' : ''} type="button" onClick={() => { setFilter('in_progress'); setMenuOpen(false); }}>
            <span className="nav-symbol">◷</span><span>En cours</span><span className="nav-count">{counts.in_progress}</span>
          </button>
          <button className={filter === 'completed' ? 'active' : ''} type="button" onClick={() => { setFilter('completed'); setMenuOpen(false); }}>
            <span className="nav-symbol">✓</span><span>Terminées</span><span className="nav-count">{counts.completed}</span>
          </button>
        </nav>
      </aside>

      <div className="dashboard-main">
        {notice && <div className={`system-message ${notice.type}`} role="status">
          <span className="message-icon">{notice.type === 'error' ? '!' : '◇'}</span>
          <div><strong>{notice.type === 'error' ? 'AVERTISSEMENT' : 'MESSAGE'}</strong><p>{notice.text}</p></div>
          <button type="button" aria-label="Fermer le message" onClick={() => setNotice(null)}>×</button>
        </div>}

        <section className="progress-panel" aria-label="Progression des tâches">
          <div className="progress-copy"><span className="panel-kicker">PROGRESSION GLOBALE</span><strong>{completion}<small>%</small></strong><span className="progress-caption">{counts.completed} terminée{counts.completed === 1 ? '' : 's'} sur {todos.length}</span></div>
          <div className="progress-meter-wrap"><div className="progress-meter" role="progressbar" aria-label="Progression des tâches terminées" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}><span style={{ width: `${completion}%` }} /></div><span className="progress-hint">{todos.length - counts.completed} tâche{todos.length - counts.completed === 1 ? '' : 's'} à terminer</span></div>
        </section>

        <section className="todo-panel">
          <div className="todo-panel-heading"><div><span className="panel-kicker">TON ESPACE</span><h1>{filter === 'todo' ? 'À faire' : filter === 'in_progress' ? 'En cours' : filter === 'completed' ? 'Terminées' : 'Mes tâches'}</h1></div><div className="task-count"><strong>{visibleTodos.length}</strong><span>{visibleTodos.length === 1 ? 'tâche' : 'tâches'}</span></div></div>

          <form className="create-task-form" onSubmit={handleCreate}>
            <label className="sr-only" htmlFor="new-task">Nouvelle tâche</label>
            <input id="new-task" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ajouter une nouvelle tâche…" maxLength={180} required />
            <button type="submit" className="add-task-button" disabled={busy || !draft.trim()}><span aria-hidden="true">＋</span> Ajouter</button>
          </form>

          <ToDoList
            todos={visibleTodos}
            loading={loading}
            hasTasks={todos.length > 0}
            onStatusChange={handleStatusChange}
            editingId={editingId}
            editTitle={editTitle}
            onEditTitleChange={setEditTitle}
            onEditSubmit={handleEdit}
            onEditStart={beginEdit}
            onEditCancel={dismissEditing}
            onDelete={handleDelete}
            onDeleteCancel={() => setConfirmDeleteId(null)}
            confirmDeleteId={confirmDeleteId}
            deletingId={deletingId}
            busy={busy}
          />
        </section>

        <div className="dashboard-footnote"><span className="status-dot" /> Tes tâches sont enregistrées sur ton compte.</div>
      </div>
    </section>
  );
}
