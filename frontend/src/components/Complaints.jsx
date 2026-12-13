import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';

const COMPLAINTS_URL = `${API_URL}/complaints`;

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const getHeaders = () => {
    const token = localStorage.getItem('civicguardToken');

    if (!token) {
      throw new Error('Admin login required.');
    }

    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  // GET all complaints
  const fetchComplaints = async () => {
    try {
      const response = await fetch(COMPLAINTS_URL, {
        headers: getHeaders()
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch complaints');
      }

      setComplaints(result.data || []);
      setError('');

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // PUT update complaint status
  const handleUpdate = async (id) => {
    const newStatus = selectedStatuses[id];

    if (!newStatus) {
      setError('Please select a status first.');
      return;
    }

    try {
      setError('');
      setMessage('');

      const response = await fetch(`${COMPLAINTS_URL}/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          status: newStatus
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Status update failed');
      }

      setComplaints((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status: result.data.status }
            : item
        )
      );

      setSelectedStatuses((previous) => {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      });

      setMessage('Complaint status updated successfully!');

    } catch (error) {
      setError(error.message);
    }
  };

  // DELETE complaint
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this complaint?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setMessage('');

      const response = await fetch(`${COMPLAINTS_URL}/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Delete failed');
      }

      setComplaints((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setMessage('Complaint deleted successfully!');

    } catch (error) {
      setError(error.message);
    }
  };

  // Search and filter
  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch =
      `${item._id} ${item.title} ${item.district}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      status === 'All' || item.status === status;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <main className="dashboard-content">
        <h2>Loading complaints...</h2>
      </main>
    );
  }

  return (
    <main className="dashboard-content">

      <div className="page-heading">
        <div>
          <h1>Complaints</h1>
          <p>
            Manage and monitor citizen complaints across Jharkhand.
          </p>
        </div>
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}

      <section className="panel complaints-panel">

        <div className="panel-heading">
          <div>
            <h2>All Complaints</h2>
            <p>{filteredComplaints.length} complaints found</p>
          </div>
        </div>

        <input
          type="text"
          placeholder="Search by ID, title or district..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div>
          {['All', 'Pending', 'In progress', 'Resolved'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>COMPLAINT</th>
                <th>CATEGORY</th>
                <th>DISTRICT</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>AI ANALYSIS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredComplaints.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item._id}</strong>
                    <br />
                    {item.title}
                  </td>

                  <td>{item.category}</td>
                  <td>{item.district}</td>
                  <td>{item.priority}</td>
                  <td>{item.status}</td>

                  <td>
                    <details>
                      <summary>View AI Details</summary>

                      <div>
                        <p>
                          <strong>Risk Level:</strong>{' '}
                          {item.riskLevel || 'Not analyzed'}
                        </p>

                        <p>
                          <strong>Urgency:</strong>{' '}
                          {item.urgency || 'Not analyzed'}
                        </p>

                        <p>
                          <strong>Public Impact:</strong>{' '}
                          {item.publicImpact || 'Not analyzed'}
                        </p>

                        <p>
                          <strong>Recommended Action:</strong>{' '}
                          {item.recommendedAction || 'Not analyzed'}
                        </p>

                        <p>
                          <strong>Responsible Department:</strong>{' '}
                          {item.responsibleDepartment || 'Not identified'}
                        </p>
                      </div>
                    </details>
                  </td>

                  <td>
                    <select
                      value={selectedStatuses[item._id] || item.status}
                      onChange={(event) =>
                        setSelectedStatuses((previous) => ({
                          ...previous,
                          [item._id]: event.target.value
                        }))
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In progress">In progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleUpdate(item._id)}
                    >
                      Update
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredComplaints.length === 0 && (
                <tr>
                  <td colSpan="7">
                    No complaints found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

    </main>
  );
}
