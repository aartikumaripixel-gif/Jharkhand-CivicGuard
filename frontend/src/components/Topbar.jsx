import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

export default function Topbar({ onMenu, query, onSearch, activePage }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const user = (() => { try { return JSON.parse(localStorage.getItem('civicguardUser') || 'null'); } catch { return null; } })();
  const displayName = user?.name || 'Administrator';
  const profileButtonRef = useRef(null);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return undefined;
    const closeOnOutsidePointer = (event) => {
      if (!profileButtonRef.current?.contains(event.target) && !profileMenuRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        profileButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [profileOpen]);

  return <header className={`topbar ${profileOpen ? 'profile-menu-open' : ''}`}>
    <button type="button" className="mobile-menu icon-button" aria-label="Open navigation" onClick={onMenu}><Icon name="menu" /></button>
    <label className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Search complaints, districts..." /><kbd>Ctrl K</kbd></label>
    <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{activePage}</strong></div>
    <div className="topbar-actions">
      <div className="topbar-divider" />
      <button
        ref={profileButtonRef}
        type="button"
        className="profile-button"
        aria-label="Administrator profile"
        aria-expanded={profileOpen}
        aria-controls="administrator-profile-panel"
        onClick={() => setProfileOpen((isOpen) => !isOpen)}
      >
        <div className="avatar">{displayName.slice(0, 1).toUpperCase()}</div><span><strong>{displayName}</strong><small>Administrator</small></span><span className="profile-caret">⌄</span>
      </button>
    </div>
    {profileOpen && <section id="administrator-profile-panel" ref={profileMenuRef} className="profile-menu" aria-label="Administrator profile details">
      <div className="profile-menu-heading"><div className="avatar">{displayName.slice(0, 1).toUpperCase()}</div><div><strong>{displayName}</strong><span>Administrator</span></div></div>
      <p>{user?.email || 'Signed-in administrator account'}</p>
      <div className="profile-access"><i /> Signed in to CivicGuard</div>
      <button type="button" className="export-button" onClick={() => { localStorage.removeItem('civicguardToken'); localStorage.removeItem('civicguardUser'); window.location.assign('/citizen'); }}>Sign out</button>
    </section>}
  </header>;
}
