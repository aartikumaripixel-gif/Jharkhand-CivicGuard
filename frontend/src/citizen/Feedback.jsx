import { API_URL } from '../api.js';
import { useState } from 'react';

export default function Feedback({ complaintId }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rating) {
      setMessage('Please select a rating.');
      return;
    }

    const token = localStorage.getItem('civicguardToken');

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/feedback`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            complaintId,
            rating,
            comment
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setMessage('Thank you! Feedback submitted successfully.');
      setRating(0);
      setComment('');

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-box">
      <h3>Share Your Feedback</h3>

      <p>How was your complaint resolution experience?</p>

      <form onSubmit={handleSubmit}>
        <div className="feedback-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              style={{
                color: star <= rating ? '#e5a000' : '#aaa'
              }}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          placeholder="Write your experience..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}
