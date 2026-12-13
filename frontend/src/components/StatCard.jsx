import Icon from './Icon.jsx';

export default function StatCard({ stat }) {
  return <article className="stat-card">
    <div className="stat-top"><span className="stat-label">{stat.label}</span><span className={`stat-icon ${stat.tone}`}><Icon name={stat.icon} size={18} /></span></div>
    <div className="stat-value">{stat.value}</div>
    <div className="stat-foot"><span className={`stat-change ${stat.tone}`}>{stat.tone !== 'red' && <span>{stat.tone === 'gold' ? '•' : '↗'}</span>}{stat.change}</span><span className="stat-note">{stat.note}</span></div>
  </article>;
}
