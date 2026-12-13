import { API_URL } from '../api.js';
import { useEffect, useState } from 'react';

export default function Notifications({ onTrackComplaint }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('civicguardToken');

  const fetchNotifications = async () => {
    try {
      const response = await fetch(
        `${API_URL}/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to load notifications');
      }

      setNotifications(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/notifications/${id}/read`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Could not mark as read');
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.complaint?._id) {
      alert('Complaint details are unavailable.');
      return;
    }

    if (!item.isRead) {
      const success = await markAsRead(item._id);
      if (!success) return;
    }

    onTrackComplaint(item.complaint._id);
  };

  if (loading) return <p>Loading notifications...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section className="citizen-notifications">
      <h2>Notifications 🔔</h2>

      {notifications.length === 0 ? (
        <p>No notifications yet.</p>
      ) : (
        notifications.map((item) => (
          <div key={item._id} className="notification-card">

            <button
              className="notification-open-btn"
              onClick={() => handleNotificationClick(item)}
            >
              {item.message}
              <br />
              <small>Click to track complaint →</small>
            </button>

            <small>
              {new Date(item.createdAt).toLocaleString()}
            </small>

            {item.isRead ? (
              <p>✓ Read</p>
            ) : (
              <button onClick={() => markAsRead(item._id)}>
                Mark as Read
              </button>
            )}

          </div>
        ))
      )}
    </section>
  );
}
