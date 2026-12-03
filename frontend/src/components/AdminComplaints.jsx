import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Admin view: all complaints/feedback with an optional reply + Resolve button.
export default function AdminComplaints() {
  const [items, setItems] = useState([]);
  const [replies, setReplies] = useState({}); // draft reply text per complaint id
  const [error, setError] = useState('');

  const load = () =>
    api('/complaints').then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const resolve = async (id) => {
    setError('');
    try {
      await api(`/complaints/${id}/resolve`, {
        method: 'PATCH',
        body: { adminReply: replies[id] || '' },
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card">
      <h2>Feedback &amp; Complaints</h2>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? (
        <p className="muted">Nothing received yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>From</th><th>Type</th><th>Subject / Message</th><th>Status</th><th>Reply</th></tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id}>
                  <td>
                    {c.userId?.name || 'Deleted user'}
                    <br />
                    <span className="muted small">{c.userId?.role}</span>
                  </td>
                  <td><span className={`badge type-${c.type}`}>{c.type}</span></td>
                  <td>
                    <strong>{c.subject}</strong>
                    <br />
                    <span className="small">{c.message}</span>
                  </td>
                  <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                  <td>
                    {c.status === 'resolved' ? (
                      c.adminReply || '—'
                    ) : (
                      <>
                        <input
                          placeholder="Reply (optional)"
                          maxLength={1000}
                          value={replies[c._id] || ''}
                          onChange={(e) => setReplies({ ...replies, [c._id]: e.target.value })}
                        />
                        <button
                          className="btn btn-primary"
                          style={{ marginTop: '.4rem' }}
                          onClick={() => resolve(c._id)}
                        >
                          Resolve
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}