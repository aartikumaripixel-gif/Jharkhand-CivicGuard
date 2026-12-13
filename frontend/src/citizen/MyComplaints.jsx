import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadComplaints = async () => {
      const token = localStorage.getItem('civicguardToken');

      if (!token) {
        setError('Please login to view your complaints.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/complaints/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load complaints');
        }

        setComplaints(result.data);

      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadComplaints();
  }, []);

  if (loading) return <p>Loading complaints...</p>;

  return (
    <div className="citizen-form-page">
      <h1>My Complaints</h1>
      <p>View your submitted complaints and their latest status.</p>

      {error && <p>{error}</p>}

      {!error && complaints.length === 0 ? (
        <p>No complaints found.</p>
      ) : (
        complaints.map((complaint) => (
          <div className="complaint-result" key={complaint._id}>
            <h2>{complaint.title}</h2>
            <p>Category: {complaint.category}</p>
            <p>District: {complaint.district}</p>
            <p>Priority: {complaint.priority}</p>
            <p>Status: {complaint.status}</p>
            <small>Complaint ID: {complaint._id}</small>
          </div>
        ))
      )}
    </div>
  );
}
