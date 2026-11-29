import React, { useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import Login from './components/login.jsx';

export default function App() {
  const [mode, setMode] = useState('login');
  const [message, setMessage] = useState(null);
  const [signedInEmail, setSignedInEmail] = useState(() => localStorage.getItem('todo_api_email') || '');
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('todo_api_token')));
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('todo_theme');
    return ['current', 'dark', 'light'].includes(saved) ? saved : 'current';
  });

  function handleThemeChange(nextTheme) {
    setTheme(nextTheme);
    localStorage.setItem('todo_theme', nextTheme);
  }

  function signOut() {
    localStorage.removeItem('todo_api_token');
    localStorage.removeItem('todo_api_email');
    setSignedInEmail('');
    setIsAuthenticated(false);
    setMessage({ type: 'info', text: 'Session terminée. À bientôt, chasseur.' });
  }

  function handleLogin(email) {
    localStorage.setItem('todo_api_email', email);
    setSignedInEmail(email);
    setIsAuthenticated(true);
    setMessage(null);
  }

  return (
    <main className={`system-screen theme-${theme}`}>
      <video className="background-video" autoPlay muted loop playsInline aria-hidden="true">
        <source src="/quest-background.mp4" type="video/mp4" />
      </video>
      <div className="video-shade" aria-hidden="true" />
      <div className="background-glow glow-one" aria-hidden="true" />
      <div className="background-glow glow-two" aria-hidden="true" />

     

      <section className="auth-stage" id="top">
        {isAuthenticated ? <Dashboard email={signedInEmail} onSignOut={signOut} theme={theme} onThemeChange={handleThemeChange} /> : <div className="auth-wrap">
          {message && <div className={`system-message ${message.type}`} role="status">
            <span className="message-icon">{message.type === 'error' ? '!' : '◇'}</span>
            <div><strong>{message.type === 'error' ? 'AVERTISSEMENT' : 'MESSAGE DU SYSTÈME'}</strong><p>{message.text}</p></div>
            <button type="button" aria-label="Fermer le message" onClick={() => setMessage(null)}>×</button>
          </div>}
          <Login mode={mode} onModeChange={setMode} onMessage={setMessage} onLogin={handleLogin} />
        </div>}
      </section>
    </main>
  );
}

git add package.json package-lock.json index.html vite.config.js src/App.jsx src/index.js src/styles.css src/services/api.js src/components/login.jsx src/components/Dashboard.jsx public/quest-background.mp4 routes/todoRoutes.js controllers/todoController
git commit -m "Prepare frontend deployment"
git push origin main