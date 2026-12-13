import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';

export default function Reports() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${API_URL}/complaints`, { headers: { Authorization: `Bearer ${localStorage.getItem('civicguardToken') || ''}` } });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Unable to load reports.');
        setComplaints(result.data || []);
      } catch (loadError) { setError(loadError.message); }
      finally { setLoading(false); }
    };
    load();
  }, []);
  const stats = [
    ['Total complaints', complaints.length],
    ['Resolved', complaints.filter((item) => item.status === 'Resolved').length],
    ['Pending', complaints.filter((item) => item.status === 'Pending').length],
    ['High priority', complaints.filter((item) => item.priority === 'High').length]
  ];
  return <main className="dashboard-content">
    <div className="page-heading"><div><h1>Reports</h1><p>Complaint activity recorded in CivicGuard.</p></div></div>
    {error && <p role="alert">{error}</p>}
    <div className="stats-grid">{stats.map(([label, value]) => <article className="stat-card" key={label}><span className="stat-label">{label}</span><div className="stat-value">{loading ? '…' : value}</div></article>)}</div>
    <section className="panel"><div className="panel-heading"><div><h2>Complaint summary</h2><p>Citizen reports currently recorded</p></div></div>
      {loading ? <p role="status">Loading complaints…</p> : complaints.length ? <div className="table-scroll"><table><thead><tr><th>COMPLAINT ID</th><th>TITLE</th><th>DISTRICT</th><th>PRIORITY</th><th>STATUS</th></tr></thead><tbody>{complaints.map((item) => <tr key={item._id}><td>{item._id}</td><td>{item.title}</td><td>{item.district}</td><td>{item.priority}</td><td>{item.status}</td></tr>)}</tbody></table></div> : <div className="feedback-empty"><strong>No complaints to report.</strong></div>}
    </section>
  </main>;
}
