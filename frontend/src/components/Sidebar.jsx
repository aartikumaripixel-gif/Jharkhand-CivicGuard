import Icon from './Icon.jsx';
import { navigation } from '../data/dashboard.js';

export default function Sidebar({ activePage, onNavigate, open, onClose }) {
  return <>
    {open && <button aria-label="Close navigation" className="sidebar-scrim" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><span>J</span><i /></div>
        <div className="brand-copy"><strong>Jharkhand CivicGuard</strong><small>ADMINISTRATION</small></div>
      </div>
      <div className="workspace-chip"><span className="workspace-dot" />CivicGuard Admin<span className="workspace-caret">⌄</span></div>
      <p className="nav-label">WORKSPACE</p>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map((item) => <button key={item.label} className={`nav-item ${activePage === item.label ? 'nav-active' : ''}`} onClick={() => { onNavigate(item.label); onClose(); }}>
          <Icon name={item.icon} size={18} /><span>{item.label}</span>{item.badge && <b>{item.badge}</b>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="secure-note"><Icon name="shield" size={16} /><div><strong>Admin workspace</strong><span>Role-protected access</span></div><span className="secure-indicator" /></div>
        <div className="sidebar-foot"><span>Jharkhand CivicGuard</span><span>Admin portal</span></div>
      </div>
    </aside>
  </>;
}
