import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';

const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const plot = {
  left: 40,
  right: 770,
  top: 4,
  bottom: 166
};

const xAt = (index) =>
  plot.left + index * (plot.right - plot.left) / 11;

export default function Analytics() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('civicguardToken');

        if (!token) {
          throw new Error('Please login as admin.');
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
          throw new Error('Failed to fetch analytics data');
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

  const totalReceived = complaints.length;

  const totalResolved = complaints.filter(
    (item) => item.status === 'Resolved'
  ).length;

  const received = months.map((month, index) => {
    return complaints.filter((item) => {
      if (!item.createdAt) return false;

      const date = new Date(item.createdAt);

      return (
        date.getMonth() === index &&
        date.getFullYear() === new Date().getFullYear()
      );
    }).length;
  });

  const resolved = months.map((month, index) => {
    return complaints.filter((item) => {
      if (!item.createdAt) return false;

      const date = new Date(item.createdAt);

      return (
        date.getMonth() === index &&
        date.getFullYear() === new Date().getFullYear() &&
        item.status === 'Resolved'
      );
    }).length;
  });

  const maxValue = Math.max(5, ...received, ...resolved);

  const yAt = (value) =>
    plot.bottom - value * (plot.bottom - plot.top) / maxValue;

  const pointString = (series) =>
    series.map((value, index) =>
      `${xAt(index)},${yAt(value)}`
    ).join(' ');

  return (
    <section className="panel analytics-panel">

      <div className="panel-heading">
        <div>
          <h2>Complaint analytics</h2>
          <p>Track complaint activity across Jharkhand</p>
        </div>

        <button className="select-button" type="button">
          Current year <span>⌄</span>
        </button>
      </div>

      {error && <p>{error}</p>}

      <div className="chart-summary">
        <div className="chart-metric">
          <strong>{loading ? '...' : totalReceived}</strong>
          <span>Complaints received</span>
        </div>

        <div className="chart-metric">
          <strong>{loading ? '...' : totalResolved}</strong>
          <span>Complaints resolved</span>
        </div>

        <div className="chart-legend">
          <span className="legend-item">
            <i /> Received
          </span>

          <span className="legend-item">
            <i className="legend-gold" /> Resolved
          </span>
        </div>
      </div>

      <div className="chart-wrap">

        <div className="chart-y-labels" aria-hidden="true">
          {[4, 3, 2, 1, 0].map((value) => (
            <span
              key={value}
              style={{
                top: `${yAt(maxValue * value / 4) / 190 * 100}%`
              }}
            >
              {Math.round(maxValue * value / 4)}
            </span>
          ))}
        </div>

        <div className="chart-plot">

          <div className="chart-grid" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </div>

          <svg
            viewBox="0 0 800 190"
            preserveAspectRatio="none"
            role="img"
            aria-label="Monthly complaints received and currently resolved"
          >

            <polyline
              points={pointString(received)}
              fill="none"
              stroke="#176b46"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />

            <polyline
              points={pointString(resolved)}
              fill="none"
              stroke="#c9a55c"
              strokeWidth="2.5"
              strokeDasharray="7 6"
              vectorEffect="non-scaling-stroke"
            />

            {received.map((value, index) => (
              <circle
                key={`received-${index}`}
                cx={xAt(index)}
                cy={yAt(value)}
                r="4"
                fill="#fff"
                stroke="#176b46"
                strokeWidth="2.5"
              />
            ))}

            {resolved.map((value, index) => (
              <circle
                key={`resolved-${index}`}
                cx={xAt(index)}
                cy={yAt(value)}
                r="4"
                fill="#fff"
                stroke="#c9a55c"
                strokeWidth="2.5"
              />
            ))}

          </svg>

          <div className="chart-x-labels">
            {months.map((month) => (
              <span key={month}>{month}</span>
            ))}
          </div>

        </div>
      </div>

      <p className="chart-note">
        Resolved values show complaints currently marked Resolved,
        grouped by their creation month.
      </p>

    </section>
  );
}
