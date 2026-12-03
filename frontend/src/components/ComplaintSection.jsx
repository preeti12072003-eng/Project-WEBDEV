import { useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = { type: 'feedback', subject: '', message: '' };

// Feedback / complaint box used by both donors and receivers.
// Shows a submit form and the user's own previous submissions.
export default function ComplaintSection() {
  const [form, setForm] = useState(empty);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api('/complaints/mine').then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setBusy(true);
    try {
      await api('/complaints', { method: 'POST', body: form });
      setForm(empty);
      setSuccess('Thank you! Your message has been sent to the admin.');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <h2>Feedback &amp; Complaints</h2>
      <p className="muted small">Tell us what went well, or report a problem.</p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={onSubmit}>
        <label>Type</label>
        <select name="type" value={form.type} onChange={onChange}>
          <option value="feedback">Feedback</option>
          <option value="complaint">Complaint</option>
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
                <tr><th>Type</th><th>Subject</th><th>Status</th><th>Admin Reply</th></tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id}>
                    <td><span className={`badge type-${c.type}`}>{c.type}</span></td>
                    <td>{c.subject}</td>
                    <td><span className={`badge ${c.status}`}>{c.status}</span></td>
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