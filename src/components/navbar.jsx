import React, { useRef, useState } from 'react';
import './navbar.css';

function photoStorageKey(email) {
  return `todo_api_photo:${(email || '').trim().toLowerCase()}`;
}

export default function Navbar({ name, email, onSignOut, menuOpen, onToggleMenu, onPhotoChange }) {
  const fileInput = useRef(null);
  const [photo, setPhoto] = useState(() => localStorage.getItem(photoStorageKey(email)) || '');
  const initial = (name || email || 'U').trim().charAt(0).toUpperCase();

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onPhotoChange?.({ type: 'error', text: 'Choisis un fichier image pour ta photo de profil.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onPhotoChange?.({ type: 'error', text: 'La photo doit peser moins de 2 Mo.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 320;
        const scale = Math.min(size / image.width, size / image.height, 1);
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        try {
          localStorage.setItem(photoStorageKey(email), dataUrl);
          setPhoto(dataUrl);
          onPhotoChange?.(null);
        } catch {
          onPhotoChange?.({ type: 'error', text: 'Impossible d’enregistrer cette image. Choisis une photo plus légère.' });
        }
      };
      image.onerror = () => onPhotoChange?.({ type: 'error', text: 'Cette image ne peut pas être ouverte.' });
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  return (
    <header className="dashboard-navbar">
      <button className={`hamburger-button ${menuOpen ? 'is-open' : ''}`} type="button" onClick={onToggleMenu} aria-expanded={menuOpen} aria-controls="dashboard-sidebar" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}>
        <span /><span /><span />
      </button>
      <a className="navbar-brand" href="#top" aria-label="Accueil Mes tâches"><span className="navbar-brand-mark">✦</span><span>MES TÂCHES</span></a>
      <div className="navbar-account">
        <div className="navbar-greeting"><span>Bonjour,</span><strong>{name || (email || 'Utilisateur').split('@')[0]}</strong></div>
        <input ref={fileInput} className="profile-file-input" type="file" accept="image/*" onChange={handlePhoto} aria-label="Choisir une photo de profil" />
        <button className="profile-photo-button" type="button" onClick={() => fileInput.current?.click()} title="Changer la photo de profil" aria-label="Changer la photo de profil">
          {photo ? <img src={photo} alt="" /> : <span>{initial}</span>}
          <i aria-hidden="true">＋</i>
        </button>
        <button className="navbar-signout" type="button" onClick={onSignOut}>Déconnexion</button>
      </div>
    </header>
  );
}
