import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://nelson-ing-repo.onrender.com',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

function getErrorMessage(error) {
  if (!error.response) {
    return 'Connexion au serveur impossible. Vérifie que l’API est démarrée.';
  }
  const message = error.response.data?.error || error.response.data?.message;
  if (message) return message;
  if (error.response.status === 404) {
    return 'Route API introuvable (404). Les corrections des routes PUT/DELETE doivent être déployées sur Render.';
  }
  if (error.response.status === 401) return 'Session expirée. Déconnecte-toi puis reconnecte-toi.';
  return `La requête a échoué (erreur ${error.response.status}).`;
}

export async function registerAccount({ name, email, password }) {
  try {
    const { data } = await api.post('/api/auth/register', { name, email, password });
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function loginAccount({ email, password }) {
  try {
    const { data } = await api.post('/api/auth/login', { email, password });
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

function authConfig() {
  const token = localStorage.getItem('todo_api_token');
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function getTodos() {
  try {
    const { data } = await api.get('/api/todos', authConfig());
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function createTodo(title) {
  try {
    const { data } = await api.post('/api/todos', { title }, authConfig());
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function updateTodo(id, changes) {
  try {
    const { data } = await api.put(`/api/todos/${encodeURIComponent(id)}`, changes, authConfig());
    return data.todo || data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function deleteTodo(id) {
  try {
    const { data } = await api.delete(`/api/todos/${encodeURIComponent(id)}`, authConfig());
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}
