import React, { useState } from 'react';
import { loginAccount } from '../services/api.js';
import './login.css';

export default function Login({ onModeChange, onMessage, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    onMessage(null);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const result = await loginAccount({ email: normalizedEmail, password });
      localStorage.setItem('todo_api_token', result.token);
      onLogin(normalizedEmail, result.name);
    } catch (error) {
      onMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel login-panel" aria-labelledby="auth-title">
      <div className="panel-emblem" aria-hidden="true"><span>✧</span></div>
      <p className="eyebrow">ACCÈS AU SYSTÈME</p>
      <h1 id="auth-title">Connexion</h1>
      <p className="panel-subtitle">Connecte-toi pour retrouver tes tâches.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <label htmlFor="login-email">Adresse e-mail
          <input id="login-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="nom@exemple.com" required />
        </label>
        <label htmlFor="login-password">Mot de passe
          <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="••••••••" required />
        </label>
        <button className="submit-button" type="submit" disabled={busy}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
      <p className="auth-alternate">Pas encore de compte ?{' '}
        <button type="button" onClick={() => { onMessage(null); onModeChange('register'); }}>Créer un compte</button>
      </p>
      <p className="secure-note"><span className="status-dot" /> CONNEXION SÉCURISÉE <span className="separator">/</span> SESSION PROTÉGÉE</p>
    </section>
  );
}
