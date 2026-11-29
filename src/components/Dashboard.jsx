import React, { useCallback, useEffect, useState } from 'react';
import { createTodo, deleteTodo, getTodos, updateTodo } from '../services/api.js';

export default function Dashboard({ email, onSignOut, theme, onThemeChange }) {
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
      setNotice({ type: 'success', text: 'Nouvelle quête ajoutée à votre liste.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(todo) {
    try {
      const updated = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos(current => current.map(item => item._id === todo._id ? updated : item));
      setNotice({ type: 'success', text: updated.completed ? 'Quête accomplie.' : 'Quête réactivée.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    }
  }

  function beginEdit(todo) {
    setEditingId(todo._id);
    setEditTitle(todo.title);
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
      setNotice({ type: 'success', text: 'Quête mise à jour.' });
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
      return;
    }
    setDeletingId(todo._id);
    setNotice(null);
    try {
      await deleteTodo(todo._id);
      setTodos(current => current.filter(item => item._id !== todo._id));
      setConfirmDeleteId(null);
      setNotice({ type: 'success', text: 'Quête supprimée.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setDeletingId(null);
    }
  }

  const completed = todos.filter(todo => todo.completed).length;
  const remaining = todos.length - completed;
  const completion = todos.length ? Math.round((completed / todos.length) * 100) : 0;
  const visibleTodos = todos.filter(todo => filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed));

  return (
    <section className="dashboard-shell" aria-label="Tableau de bord des tâches">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand"><span className="brand-mark">S</span><div><strong>SYSTEM</strong><small>ESPACE PERSONNEL</small></div></div>

        <p className="sidebar-label">ESPACE DE TRAVAIL</p>
        <nav className="sidebar-nav" aria-label="Filtres de tâches">
          <button className={filter === 'all' ? 'active' : ''} type="button" onClick={() => setFilter('all')}>
            <span className="nav-symbol">◇</span><span>Toutes les tâches</span><span className="nav-count">{todos.length}</span>
          </button>
          <button className={filter === 'active' ? 'active' : ''} type="button" onClick={() => setFilter('active')}>
            <span className="nav-symbol">◷</span><span>À accomplir</span><span className="nav-count">{remaining}</span>
          </button>
          <button className={filter === 'completed' ? 'active' : ''} type="button" onClick={() => setFilter('completed')}>
            <span className="nav-symbol">✓</span><span>Terminées</span><span className="nav-count">{completed}</span>
          </button>
        </nav>

        <div className="sidebar-theme">
          <label htmlFor="theme-select">APPARENCE</label>
          <select id="theme-select" value={theme} onChange={event => onThemeChange(event.target.value)}>
            <option value="current">Violet actuel</option>
            <option value="dark">Sombre</option>
            <option value="light">Clair</option>
          </select>
        </div>

        <div className="sidebar-account">
          <div className="account-avatar" aria-hidden="true">{(email || 'C').slice(0, 1).toUpperCase()}</div>
          <div className="account-details"><strong>{email || 'Chasseur'}</strong><span>Session active</span></div>
          <button className="sidebar-signout" type="button" aria-label="Se déconnecter" title="Se déconnecter" onClick={onSignOut}>↗</button>
        </div>
      </aside>

      <div className="dashboard-main">
        <div className="dashboard-heading">
          <div><p className="eyebrow">TABLEAU DE QUÊTES</p><h1>Mes tâches<span className="brand-period">.</span></h1><p className="dashboard-greeting">Chaque étape vous rapproche de votre objectif.</p></div>
          <button className="mobile-signout" type="button" onClick={onSignOut}>Déconnexion</button>
        </div>

        {notice && <div className={`system-message ${notice.type}`} role="status">
          <span className="message-icon">{notice.type === 'error' ? '!' : '◇'}</span>
          <div><strong>{notice.type === 'error' ? 'AVERTISSEMENT' : 'MESSAGE DU SYSTÈME'}</strong><p>{notice.text}</p></div>
          <button type="button" aria-label="Fermer le message" onClick={() => setNotice(null)}>×</button>
        </div>}

        <section className="progress-panel" aria-label="Progression des tâches">
          <div className="progress-copy"><span className="panel-kicker">PROGRESSION GLOBALE</span><strong>{completion}<small>%</small></strong><span className="progress-caption">{completed} terminée{completed === 1 ? '' : 's'} sur {todos.length}</span></div>
          <div className="progress-meter-wrap"><div className="progress-meter" role="progressbar" aria-label="Progression des tâches" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}><span style={{ width: `${completion}%` }} /></div><span className="progress-hint">{remaining ? `${remaining} tâche${remaining === 1 ? '' : 's'} restante${remaining === 1 ? '' : 's'}` : 'Toutes les tâches sont terminées'}</span></div>
        </section>

        <section className="todo-panel">
          <div className="todo-panel-heading"><div><span className="panel-kicker">VOTRE LISTE</span><h2>{filter === 'active' ? 'À accomplir' : filter === 'completed' ? 'Tâches terminées' : 'Toutes les tâches'}</h2></div><div className="task-count"><strong>{visibleTodos.length}</strong><span>{visibleTodos.length === 1 ? 'tâche' : 'tâches'}</span></div></div>

          <form className="create-task-form" onSubmit={handleCreate}>
            <label className="sr-only" htmlFor="new-task">Nouvelle tâche</label>
            <input id="new-task" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ajouter une nouvelle tâche…" maxLength={180} required />
            <button type="submit" className="add-task-button" disabled={busy || !draft.trim()}><span aria-hidden="true">＋</span> Ajouter</button>
          </form>

          {loading ? <div className="empty-state"><span className="loading-orb" />Chargement de vos tâches…</div> : visibleTodos.length === 0 ? (
            <div className="empty-state"><span className="empty-glyph">◇</span><strong>{todos.length ? 'Aucune tâche dans cette catégorie' : 'Aucune tâche pour le moment'}</strong><span>{todos.length ? 'Choisissez un autre filtre dans la barre latérale.' : 'Ajoutez votre première quête ci-dessus.'}</span></div>
          ) : (
            <ul className="todo-list">
              {visibleTodos.map((todo, index) => <li className={`todo-item ${todo.completed ? 'is-complete' : ''}`} key={todo._id}>
                <button className="todo-check" type="button" aria-label={todo.completed ? `Réactiver ${todo.title}` : `Terminer ${todo.title}`} aria-pressed={todo.completed} onClick={() => handleToggle(todo)}>{todo.completed && <span aria-hidden="true">✓</span>}</button>
                <span className="todo-index">{String(index + 1).padStart(2, '0')}</span>
                {editingId === todo._id ? (
                  <form className="edit-task-form" onSubmit={event => handleEdit(event, todo._id)}>
                    <input aria-label="Modifier le titre" value={editTitle} onChange={event => setEditTitle(event.target.value)} maxLength={180} autoFocus required />
                    <button type="submit" disabled={busy}>Enregistrer</button><button type="button" onClick={() => setEditingId(null)}>Annuler</button>
                  </form>
                ) : <><span className="todo-title">{todo.title}</span><span className="todo-status">{todo.completed ? 'Terminée · 100 %' : 'En cours · 0 %'}</span>
                  <div className="todo-actions"><button type="button" aria-label={`Modifier ${todo.title}`} onClick={() => beginEdit(todo)}>Modifier</button>{confirmDeleteId === todo._id ? <><button type="button" className="delete-confirm" aria-label={`Confirmer la suppression de ${todo.title}`} disabled={deletingId === todo._id} onClick={() => handleDelete(todo)}>{deletingId === todo._id ? 'Suppression…' : 'Confirmer'}</button><button type="button" onClick={() => setConfirmDeleteId(null)}>Annuler</button></> : <button type="button" aria-label={`Supprimer ${todo.title}`} onClick={() => handleDelete(todo)}>Supprimer</button>}</div></>}
              </li>)}
            </ul>
          )}
        </section>

        <div className="dashboard-footnote"><span className="status-dot" /> Vos tâches sont enregistrées sur votre compte.</div>
      </div>
    </section>
  );
}
