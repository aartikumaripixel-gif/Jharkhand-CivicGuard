import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
const categories = ['Roads & Transport', 'Water Supply', 'Drainage', 'Streetlights', 'Bridges', 'Public Buildings', 'Other'];

export default function Infrastructure() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch complaints from MongoDB
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('civicguardToken');
        const response = await fetch(`${API_URL}/complaints`, { headers: { Authorization: `Bearer ${token || ''}` } });

        if (!response.ok) {
          throw new Error('Failed to fetch infrastructure data');
        }

        const result = await response.json();

        setComplaints(result.data);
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

  // Calculate complaint-based indicators
  const dynamicInfrastructure = categories.map((name) => {
    const related = complaints.filter((item) => name === 'Other' ? !categories.slice(0, -1).includes(item.category) : item.category === name);
    const highPriorityCount = related.filter((item) => item.priority === 'High').length;
    return { name, complaintCount: related.length, highPriorityCount, riskPercentage: related.length ? Math.round(highPriorityCount / related.length * 100) : 0 };
  });

  return (
    <section className="panel infrastructure-panel">

      <div className="panel-heading">
        <div>
          <h2>Infrastructure monitoring</h2>
          <p>Complaint-based risk indicators</p>
        </div>

      </div>

      {error && <p>{error}</p>}

      {loading ? (
        <p>Loading infrastructure data...</p>
      ) : (
        <div className="infra-list">

          {dynamicInfrastructure.map((item) => (
            <article className="infra-item" key={item.name}>

              <div className={`infra-icon ${item.highPriorityCount ? 'gold' : 'green'}`}>
                <Icon name="building" size={19} />
              </div>

              <div className="infra-info">

                <div className="infra-name">
                  {item.name}

                  <span className="infra-state green">{item.highPriorityCount} high priority</span>
                </div>

                <p>
                  {item.complaintCount} reported complaints
                </p>

                <div className="health-track">
                  <span
                      className={item.highPriorityCount ? 'gold' : 'green'}
                    style={{
                      width: `${item.riskPercentage}%`
                    }}
                  />
                </div>

              </div>

              <strong className="health-score">
                {item.riskPercentage}
                <small>%</small>
              </strong>

            </article>
          ))}

        </div>
      )}

      <p className="chart-note">
        Complaint counts reflect reports in CivicGuard only; they do not represent verified infrastructure condition.
      </p>

      <p className="chart-note">No government infrastructure feed is connected.</p>

    </section>
  );
}
