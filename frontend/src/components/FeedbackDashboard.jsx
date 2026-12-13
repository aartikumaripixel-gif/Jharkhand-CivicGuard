import { useEffect, useMemo, useState } from 'react';
import { API_URL } from '../api.js';

const filledStar = String.fromCharCode(9733);
const emptyStar = String.fromCharCode(9734);

export default function FeedbackDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [rating, setRating] = useState('All');

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const token = localStorage.getItem('civicguardToken');
        const response = await fetch(`${API_URL}/feedback`, {
          headers: { Authorization: `Bearer ${token || ''}` },
          signal: controller.signal
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Unable to load feedback.');
        setSummary(result);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, []);

  const rows = useMemo(() => (summary?.data || []).filter((item) => {
    const text = `${item.complaint?.title || 'Deleted complaint'} ${item.complaint?._id || ''} ${item.comment || ''}`.toLowerCase();
    return text.includes(query.trim().toLowerCase()) && (rating === 'All' || item.rating === Number(rating));
  }), [summary, query, rating]);

  if (loading) return <main className="dashboard-content"><p role="status">Loading feedback...</p></main>;

  return <main className="dashboard-content">
    <div className="page-heading"><div><h1>Citizen Feedback</h1><p>Review ratings and comments submitted for resolved complaints.</p></div></div>
    {error && <p className="feedback-error" role="alert">{error}</p>}
    {!error && <>
      <div className="feedback-summary-grid">
        <section className="panel feedback-stat"><span>Total feedback</span><strong>{summary?.count || 0}</strong></section>
        <section className="panel feedback-stat"><span>Average rating</span><strong>{summary?.count ? `${summary.averageRating} / 5` : '--'}</strong><span className="feedback-stars" aria-label={`${summary?.averageRating || 0} out of 5 stars`}>{filledStar.repeat(5)}</span></section>
        <section className="panel feedback-distribution"><h2>Rating distribution</h2>{[5, 4, 3, 2, 1].map((score) => {
          const count = summary?.distribution?.[score] || 0;
          const percent = summary?.count ? count / summary.count * 100 : 0;
          return <div className="rating-row" key={score}><span>{score} stars</span><div className="rating-track"><i style={{ width: `${percent}%` }} /></div><span>{count}</span></div>;
        })}</section>
      </div>
      <section className="panel feedback-list-panel">
        <div className="feedback-toolbar"><div><h2>All feedback</h2><p>{rows.length} of {summary?.count || 0} entries</p></div>
          <div className="feedback-filters"><input aria-label="Search feedback" placeholder="Search title, complaint ID or comment" value={query} onChange={(event) => setQuery(event.target.value)} /><select aria-label="Filter by rating" value={rating} onChange={(event) => setRating(event.target.value)}><option value="All">All ratings</option>{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>{score} stars</option>)}</select></div>
        </div>
        {rows.length ? <div className="table-scroll"><table><thead><tr><th>COMPLAINT</th><th>RATING</th><th>COMMENT</th><th>DATE</th></tr></thead><tbody>{rows.map((item) => <tr key={item._id}><td><strong>{item.complaint?.title || 'Complaint no longer available'}</strong><div className="complaint-id">{item.complaint?._id || '--'}</div></td><td><span className="feedback-stars" aria-label={`${item.rating} out of 5 stars`}>{filledStar.repeat(item.rating)}<span>{emptyStar.repeat(5 - item.rating)}</span></span></td><td className="feedback-comment">{item.comment || <em>No comment provided</em>}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <div className="feedback-empty"><strong>{summary?.count ? 'No feedback matches these filters.' : 'No citizen feedback yet.'}</strong><p>Feedback appears here after a citizen rates a resolved complaint.</p></div>}
      </section>
    </>}
  </main>;
}
