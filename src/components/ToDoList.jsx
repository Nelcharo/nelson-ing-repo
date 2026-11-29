import React from 'react';
import './todo.css';

const statusLabels = {
  todo: 'À faire',
  in_progress: 'En cours',
  completed: 'Terminée',
};

function getStatus(todo) {
  if (todo.status && statusLabels[todo.status]) return todo.status;
  return todo.completed ? 'completed' : 'todo';
}

export default function ToDoList({ todos, loading, hasTasks, onStatusChange, editingId, editTitle, onEditTitleChange, onEditSubmit, onEditStart, onEditCancel, onDelete, onDeleteCancel, confirmDeleteId, deletingId, busy }) {
  if (loading) return <div className="empty-state"><span className="loading-orb" />Chargement de tes tâches…</div>;
  if (!todos.length) return (
    <div className="empty-state">
      <span className="empty-glyph">◇</span>
      <strong>{hasTasks ? 'Aucune tâche dans cette catégorie' : 'Aucune tâche pour le moment'}</strong>
      <span>{hasTasks ? 'Essaie un autre filtre dans le menu.' : 'Ajoute ta première tâche ci-dessus.'}</span>
    </div>
  );

  return (
    <ul className="todo-list">
      {todos.map((todo, index) => {
        const status = getStatus(todo);
        const isComplete = status === 'completed';
        return (
          <li className={`todo-item ${isComplete ? 'is-complete' : ''}`} key={todo._id}>
            <span className="todo-index">{String(index + 1).padStart(2, '0')}</span>
            {editingId === todo._id ? (
              <form className="edit-task-form" onSubmit={event => onEditSubmit(event, todo._id)}>
                <input aria-label="Modifier le titre" value={editTitle} onChange={event => onEditTitleChange(event.target.value)} maxLength={180} autoFocus required />
                <button type="submit" disabled={busy}>Enregistrer</button>
                <button type="button" onClick={onEditCancel}>Annuler</button>
              </form>
            ) : (
              <>
                <span className="todo-title">{todo.title}</span>
                <div className="todo-controls">
                  <label className="status-select-label">
                    <span className="sr-only">Statut de {todo.title}</span>
                    <select className={`todo-status-select status-${status}`} value={status} onChange={event => onStatusChange(todo, event.target.value)}>
                      <option value="todo">À faire</option>
                      <option value="in_progress">En cours</option>
                      <option value="completed">Terminée</option>
                    </select>
                  </label>
                  <div className="todo-actions">
                    <button type="button" aria-label={`Modifier ${todo.title}`} onClick={() => onEditStart(todo)}>Modifier</button>
                    {confirmDeleteId === todo._id ? <>
                      <button type="button" className="delete-confirm" aria-label={`Confirmer la suppression de ${todo.title}`} disabled={deletingId === todo._id} onClick={() => onDelete(todo)}>{deletingId === todo._id ? 'Suppression…' : 'Confirmer'}</button>
                      <button type="button" onClick={onDeleteCancel}>Annuler</button>
                    </> : <button type="button" aria-label={`Supprimer ${todo.title}`} onClick={() => onDelete(todo)}>Supprimer</button>}
                  </div>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
