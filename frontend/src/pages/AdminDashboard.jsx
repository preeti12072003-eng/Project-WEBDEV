import { useEffect, useState } from 'react';
import { api } from '../api.js';
import AdminComplaints from '../components/AdminComplaints.jsx';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ activeDonors: 0, activeReceivers: 0, pendingUsers: 0 });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [s, u] = await Promise.all([api('/admin/stats'), api('/admin/users')]);
      setStats(s);
      setUsers(u);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => { load(); }, []);

  // Set a user's status: 'active' (approve / unblock) or 'blocked' (reject / block)
  const setStatus = async (id, status) => {
    setError('');
    try {
      await api(`/admin/users/${id}/status`, { method: 'PATCH', body: { status } });
      load(); // refresh tables and counts
    } catch (err) {
      setError(err.message);
    }
  };

  const pending = users.filter((u) => u.status === 'pending');
  const others = users.filter((u) => u.status !== 'pending');

  return (
    <>
      <h1>Admin Dashboard</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        <div className="card stat">
          <span className="muted">Total Active Donors</span>
          <strong>{stats.activeDonors}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Active Receivers</span>
          <strong>{stats.activeReceivers}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Waiting for Verification</span>
          <strong>{stats.pendingUsers}</strong>
        </div>
      </div>

      <section className="card">
        <h2>Pending Verification</h2>
        {pending.length === 0 ? (
          <p className="muted">No new registrations waiting.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Role</th><th>Email</th><th>Phone</th><th>Address</th><th>Action</th></tr>
              </thead>
              <tbody>
                {pending.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td><span className={`badge role-${u.role}`}>{u.role}</span></td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>{u.address}</td>
                    <td className="actions">
                      <button className="btn btn-primary" onClick={() => setStatus(u._id, 'active')}>Approve</button>
                      <button className="btn btn-danger" onClick={() => setStatus(u._id, 'blocked')}>Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>User Management</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {others.length === 0 && (
                <tr><td colSpan={5} className="muted">No verified users yet.</td></tr>
              )}
              {others.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge role-${u.role}`}>{u.role}</span></td>
                  <td><span className={`badge ${u.status}`}>{u.status}</span></td>
                  <td>
                    <button
                      className={`btn ${u.status === 'active' ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => setStatus(u._id, u.status === 'active' ? 'blocked' : 'active')}
                    >
                      {u.status === 'active' ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdminComplaints />
    </>
  );
}