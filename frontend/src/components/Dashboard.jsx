import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';

import Analytics from './Analytics.jsx';
import Infrastructure from './Infrastructure.jsx';
import RecentComplaints from './RecentComplaints.jsx';
import StatCard from './StatCard.jsx';
import Icon from './Icon.jsx';
import { stats } from '../data/dashboard.js';

export default function Dashboard({ query }) {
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
          throw new Error('Unable to fetch dashboard data');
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

  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    (item) => item.status === 'Pending'
  ).length;

  const resolvedComplaints = complaints.filter(
    (item) => item.status === 'Resolved'
  ).length;

  const highRiskComplaints = complaints.filter(
    (item) => item.priority === 'High'
  ).length;

  const liveStats = stats.map((stat) => {
    let value = 0;

    if (stat.label === 'Total Complaints') {
      value = totalComplaints;
    } else if (stat.label === 'Pending Complaints') {
      value = pendingComplaints;
    } else if (stat.label === 'Resolved Complaints') {
      value = resolvedComplaints;
    } else if (stat.label === 'High-Risk Complaints') {
      value = highRiskComplaints;
    }

    return {
      ...stat,
      value: loading ? '...' : value,
      change: 'Live',
      note: 'From MongoDB'
    };
  });

  return (
    <main className="dashboard-content">

      <div className="page-heading">
        <div>
          <div className="page-kicker">
            <span className="live-dot" />
            STATE OVERVIEW
          </div>

          <h1>Good morning, Admin</h1>

          <p>
            Here’s what’s happening across Jharkhand today.
          </p>
        </div>

        <button className="export-button">
          <Icon name="download" size={16} />
          Export report
        </button>
      </div>

      {error && <p>{error}</p>}

      <div className="stats-grid">
        {liveStats.map((stat) => (
          <StatCard
            key={stat.label}
            stat={stat}
          />
        ))}
      </div>

      <div className="content-grid">
        <Analytics />
        <Infrastructure />
      </div>

      <RecentComplaints query={query} />

      <footer className="dashboard-footer">
        <span>
          Jharkhand CivicGuard · Smart Governance. Safer Infrastructure.
        </span>

        <span>
          Auto-sync every 10 seconds <i />
        </span>
      </footer>

    </main>
  );
}
