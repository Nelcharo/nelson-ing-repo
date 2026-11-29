import React, { useState } from 'react';
import { registerAccount } from '../services/api.js';
import './login.css';

function nameStorageKey(email) {
  return `todo_api_name:${email.trim().toLowerCase()}`;
}

export default function Register({ onModeChange, onMessage }) {
  const [name, setName] = useState('');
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
      const cleanName = name.trim();
      await registerAccount({ name: cleanName, email: normalizedEmail, password });
      localStorage.setItem(nameStorageKey(normalizedEmail), cleanName);
      onMessage({ type: 'success', text: 'Inscription réussie. Tu peux maintenant te connecter.' });
      onModeChange('login');
    } catch (error) {
      onMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel register-panel" aria-labelledby="register-title">
      <div className="panel-emblem" aria-hidden="true"><span>✧</span></div>
      <p className="eyebrow">NOUVEAU PROFIL</p>
      <h1 id="register-title">Créer un compte</h1>
      <p className="panel-subtitle">Inscris-toi pour commencer à organiser tes tâches.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <label htmlFor="register-name">Nom complet
          <input id="register-name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Ton nom" maxLength={80} required />
        </label>
        <label htmlFor="register-email">Adresse e-mail
          <input id="register-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="nom@exemple.com" required />
        </label>
        <label htmlFor="register-password">Mot de passe
          <input id="register-password" type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Au moins 6 caractères" minLength={6} required />
        </label>
        <button className="submit-button" type="submit" disabled={busy}>
          {busy ? 'Création du compte…' : 'Créer mon compte'}
        </button>
      </form>
      <p className="auth-alternate">Déjà inscrit ?{' '}
        <button type="button" onClick={() => { onMessage(null); onModeChange('login'); }}>Se connecter</button>
      </p>
      <p className="secure-note"><span className="status-dot" /> PROFIL SÉCURISÉ</p>
    </section>
  );
}
