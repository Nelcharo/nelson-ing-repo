import React, { useState } from 'react';
import { loginAccount, registerAccount } from '../services/api.js';

export default function Login({ mode, onModeChange, onMessage, onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    onMessage(null);
    try {
      if (isRegister) {
        await registerAccount({ name, email, password });
        onMessage({ type: 'success', text: 'Inscription validée. Votre accès au système est prêt.' });
        onModeChange('login');
        setPassword('');
      } else {
        const result = await loginAccount({ email, password });
        localStorage.setItem('todo_api_token', result.token);
        onMessage({ type: 'success', text: 'Authentification réussie. Bienvenue dans le système.' });
        onLogin(email);
      }
    } catch (error) {
      onMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      
      <div className="panel-emblem" aria-hidden="true"><span>✧</span></div>
      <p className="eyebrow">ACCÈS AU SYSTÈME</p>
      <h2 id="auth-title">{isRegister ? 'Créer un compte' : 'Connexion'}</h2>
      <p className="panel-subtitle">{isRegister ? 'Initialisez votre profil pour commencer.' : 'Identifiez-vous pour accéder à votre espace.'}</p>

      <form onSubmit={handleSubmit} className="auth-form">
        {isRegister && <label>Nom complet<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Votre nom" required /></label>}
        <label>Adresse e-mail<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nom@exemple.com" required /></label>
        <label>Mot de passe<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" minLength="6" required /></label>
        <button className="submit-button" type="submit" disabled={busy}>
          <span>{busy ? 'Traitement en cours…' : isRegister ? 'Créer mon compte' : 'Se connecter'}</span>
        </button>
      </form>
      <p className="auth-alternate">
        {isRegister ? 'Déjà membre ?' : 'Pas encore de compte ?'}{' '}
        <button type="button" onClick={() => onModeChange(isRegister ? 'login' : 'register')}>
          {isRegister ? 'Connexion' : 'Inscription'}
        </button>
      </p>
      <p className="secure-note"><span className="status-dot" /> CONNEXION SÉCURISÉE <span className="separator">/</span> SESSION PROTÉGÉE</p>
    </section>
  );
}
