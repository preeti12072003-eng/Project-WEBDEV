import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Donor dashboard: feedback that receivers (NGOs etc.) have given to this donor.
export default function FeedbackReceived() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/complaints/feedback-received').then(setItems).catch((e) => setError(e.message));
  }, []);

  return (
    <section className="card">
      <h2>Feedback Received</h2>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? (
        <p className="muted">No feedback yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>From</th><th>Subject</th><th>Message</th><th>Date</th></tr>
            </thead>
            <tbody>
              {items.map((f) => (
                <tr key={f._id}>
                  <td>{f.userId?.name || 'Deleted user'}</td>
                  <td>{f.subject}</td>
                  <td>{f.message}</td>
                  <td>{new Date(f.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}