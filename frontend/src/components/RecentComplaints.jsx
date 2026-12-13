import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

export default function RecentComplaints({ query = '' }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('civicguardToken');

        if (!token) {
          throw new Error('Admin login required.');
        }

        const response = await fetch(
          `${API_URL}/complaints`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch recent complaints');
        }

        const result = await response.json();

        setComplaints(result.data || []);
        setError('');

      } catch (error) {
        setError(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();

    const interval = setInterval(fetchComplaints, 10000);

    return () => clearInterval(interval);

  }, []);

  const filtered = complaints.filter((item) =>
    `${item._id || item.id} ${item.title} ${item.category} ${item.district} ${item.priority} ${item.status}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  if (loading) {
    return (
      <section className="panel complaints-panel">
        <h2>Loading recent complaints...</h2>
      </section>
    );
  }

  return (
    <section className="panel complaints-panel">

      <div className="panel-heading">
        <div>
          <h2>Recent complaints</h2>
          <p>Latest reports submitted by citizens</p>
        </div>

        <button className="text-action">
          View all complaints
          <Icon name="chevron" size={15} />
        </button>
      </div>

      {error && <p>{error}</p>}

      <div className="table-scroll">
        <table>

          <thead>
            <tr>
              <th>COMPLAINT</th>
              <th>CATEGORY</th>
              <th>DISTRICT</th>
              <th>PRIORITY</th>
              <th>STATUS</th>
              <th aria-label="Actions" />
            </tr>
          </thead>

          <tbody>

            {filtered.map((item) => {
              const complaintId = item._id || item.id;

              return (
                <tr key={complaintId}>

                  <td>
                    <div className="complaint-id">
                      {complaintId}
                    </div>

                    <div className="complaint-title">
                      {item.title}
                    </div>
                  </td>

                  <td>
                    <span className="category-label">
                      {item.category}
                    </span>
                  </td>

                  <td>{item.district}</td>

                  <td>
                    <span
                      className={`priority priority-${(item.priority || 'medium').toLowerCase()}`}
                    >
                      <i />
                      {item.priority}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status-pill status-${(item.status || 'pending').toLowerCase().replace(' ', '-')}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="row-menu"
                      aria-label={`More actions for ${complaintId}`}
                    >
                      <Icon name="more" size={18} />
                    </button>
                  </td>

                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td className="empty-result" colSpan="6">
                  No complaints match your search.
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>

      <div className="table-footer">
        <span>
          Showing <strong>{filtered.length}</strong> of{' '}
          <strong>{complaints.length}</strong> complaints
        </span>

        <button className="pagination-button">
          View all
          <Icon name="chevron" size={14} />
        </button>
      </div>

    </section>
  );
}
