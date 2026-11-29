import React, { useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import Login from './components/login.jsx';
import Register from './components/register.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';

function userStorageKey(kind, email) {
  return `todo_api_${kind}:${(email || '').trim().toLowerCase()}`;
}

export default function App() {
  const [mode, setMode] = useState('login');
  const [message, setMessage] = useState(null);
  const [signedInEmail, setSignedInEmail] = useState(() => localStorage.getItem('todo_api_email') || '');
  const [signedInName, setSignedInName] = useState(() => localStorage.getItem('todo_api_name') || '');
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('todo_api_token')));

  function signOut() {
    localStorage.removeItem('todo_api_token');
    localStorage.removeItem('todo_api_email');
    localStorage.removeItem('todo_api_name');
    setSignedInEmail('');
    setSignedInName('');
    setIsAuthenticated(false);
    setMode('login');
    setMessage({ type: 'info', text: 'Session terminée. À bientôt !' });
  }

  function handleLogin(email, name) {
    const normalizedEmail = email.trim().toLowerCase();
    const savedName = localStorage.getItem(userStorageKey('name', normalizedEmail));
    const displayName = name?.trim() || savedName || normalizedEmail.split('@')[0];
    localStorage.setItem(userStorageKey('name', normalizedEmail), displayName);
    localStorage.setItem('todo_api_email', normalizedEmail);
    localStorage.setItem('todo_api_name', displayName);
    setSignedInEmail(normalizedEmail);
    setSignedInName(displayName);
    setIsAuthenticated(true);
    setMessage(null);
  }

  const isRegister = !isAuthenticated && mode === 'register';
  const screenTheme = isAuthenticated ? 'dark' : isRegister ? 'light' : 'current';

  return (
    <main className={`system-screen theme-${screenTheme}`}>
      {!isAuthenticated && <>
        <video className="background-video" autoPlay muted loop playsInline aria-hidden="true">
          <source src="/quest-background.mp4" type="video/mp4" />
        </video>
        <div className="video-shade" aria-hidden="true" />
        <div className="background-glow glow-one" aria-hidden="true" />
        <div className="background-glow glow-two" aria-hidden="true" />
      </>}

      <section className={`auth-stage ${isAuthenticated ? 'dashboard-stage' : ''}`} id="top">
        <PrivateRoute isAuthenticated={isAuthenticated} fallback={(
          <div className={`auth-wrap ${isRegister ? 'register-wrap' : 'login-wrap'}`}>
            {message && <div className={`system-message ${message.type}`} role="status">
              <span className="message-icon">{message.type === 'error' ? '!' : '◇'}</span>
              <div><strong>{message.type === 'error' ? 'AVERTISSEMENT' : 'MESSAGE DU SYSTÈME'}</strong><p>{message.text}</p></div>
              <button type="button" aria-label="Fermer le message" onClick={() => setMessage(null)}>×</button>
            </div>}
            {isRegister
              ? <Register onModeChange={setMode} onMessage={setMessage} />
              : <Login onModeChange={setMode} onMessage={setMessage} onLogin={handleLogin} />}
          </div>
        )}>
          <Dashboard email={signedInEmail} name={signedInName} onSignOut={signOut} />
        </PrivateRoute>
      </section>
    </main>
  );
}
