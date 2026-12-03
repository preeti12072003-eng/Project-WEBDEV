import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Feedback / complaint box for donors and receivers.
// - Receiver: can send Feedback to a donor, or a Complaint to the admin.
// - Donor   : can send a Complaint to the admin (about a receiver).
// The person it is about is picked from the list of verified users.
export default function ComplaintSection() {
  const { user } = useAuth();
  const isReceiver = user.role === 'receiver';

  const emptyForm = {
    type: isReceiver ? 'feedback' : 'complaint',
    targetId: '',
    subject: '',
    message: '',
  };

  const [form, setForm] = useState(emptyForm);
  const [people, setPeople] = useState([]); // verified users of the opposite role
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api('/complaints/mine').then(setItems).catch((e) => setError(e.message));

  useEffect(() => {
    load();
    api('/users/directory').then(setPeople).catch((e) => setError(e.message));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setBusy(true);
    try {
      await api('/complaints', { method: 'POST', body: form });
      setForm(emptyForm);
      setSuccess(
        form.type === 'feedback'
          ? 'Thank you! Your feedback has been sent to the donor.'
          : 'Your complaint has been sent to the admin.'
      );
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const whoLabel = isReceiver
    ? 'Which donor? (canteen / mess / restaurant / event)'
    : 'Which receiver? (NGO / shelter / volunteer)';

  return (
    <section className="card">
      <h2>{isReceiver ? 'Feedback & Complaints' : 'Complaints'}</h2>
      <p className="muted small">
        {isReceiver
          ? 'Feedback goes to the donor. Complaints go to the admin.'
          : 'Complaints go to the admin.'}
      </p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={onSubmit}>
        {isReceiver && (
          <>
            <label>Type</label>
            <select name="type" value={form.type} onChange={onChange}>
              <option value="feedback">Feedback (to donor)</option>
              <option value="complaint">Complaint (to admin)</option>
            </select>
          </>
        )}

        <label>{whoLabel}</label>
        <select name="targetId" value={form.targetId} onChange={onChange} required>
          <option value="">-- Select --</option>
          {people.map((p) => (
            <option key={p._id} value={p._id}>{p.name} — {p.address}</option>
          ))}
        </select>

        <label>Subject</label>
        <input name="subject" maxLength={100} value={form.subject} onChange={onChange} required />
        <label>Message</label>
        <textarea name="message" rows={3} maxLength={1000} value={form.message} onChange={onChange} required />
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={busy}>
          {busy ? 'Sending...' : 'Submit'}
        </button>
      </form>

      {items.length > 0 && (
        <>
          <h3 style={{ marginTop: '1.5rem' }}>My Submissions</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Type</th><th>About</th><th>Subject</th><th>Status</th><th>Admin Reply</th></tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id}>
                    <td><span className={`badge type-${c.type}`}>{c.type}</span></td>
                    <td>{c.targetId?.name || '—'}</td>
                    <td>{c.subject}</td>
                    <td>
                      {c.type === 'feedback' ? (
                        <span className="muted small">Sent</span>
                      ) : (
                        <span className={`badge ${c.status}`}>{c.status}</span>
                      )}
                    </td>
                    <td>{c.adminReply || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}