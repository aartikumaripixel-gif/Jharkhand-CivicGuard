import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';
import Feedback from './Feedback.jsx';

export default function TrackComplaint({ initialComplaintId = '' }) {
  const [complaintId, setComplaintId] = useState(initialComplaintId);
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchComplaint = async (id) => {
    const token = localStorage.getItem('civicguardToken');

    if (!token) {
      setError('Please login to track your complaint.');
      return;
    }

    if (!id) return;

    setLoading(true);
    setError('');
    setComplaint(null);

    try {
      const response = await fetch(
        `${API_URL}/complaints/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Complaint not found');
      }

      setComplaint(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialComplaintId) {
      setComplaintId(initialComplaintId);
      fetchComplaint(initialComplaintId);
    }
  }, [initialComplaintId]);

  const handleTrack = (e) => {
    e.preventDefault();
    fetchComplaint(complaintId);
  };

  return (
    <div className="citizen-form-page">
      <h1>Track Your Complaint</h1>
      <p>Enter your Complaint ID to check its latest recorded status.</p>

      <form onSubmit={handleTrack}>
        <label>Complaint ID</label>

        <input
          value={complaintId}
          onChange={(e) => setComplaintId(e.target.value.trim())}
          placeholder="Enter your Complaint ID"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Checking...' : 'Track Complaint'}
        </button>
      </form>

      {error && <p>{error}</p>}

      {complaint && (
        <div className="complaint-result">
          <h2>{complaint.title}</h2>
          <p>Category: {complaint.category}</p>
          <p>District: {complaint.district}</p>
          <p>Priority: {complaint.priority}</p>
          <p>Status: {complaint.status}</p>
          <small>Complaint ID: {complaint._id}</small>

          {complaint.status === 'Resolved' && (
            <Feedback complaintId={complaint._id} />
          )}
        </div>
      )}
    </div>
  );
}
