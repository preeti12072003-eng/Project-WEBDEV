import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const emptyForm = { name: '', email: '', password: '', phone: '', address: '', role: 'donor' };

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setBusy(true);
    try {
      const res = await register(form);
      setSuccess(res.message); // "wait for admin verification"
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card auth-card">
      <h2>Join FoodRescue</h2>
      <p className="muted">Help turn surplus food into meals. New accounts are verified by the admin first.</p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && (
        <div className="alert alert-success">
          {success} <Link to="/login">Go to Login</Link>
        </div>
      )}
      <form onSubmit={onSubmit}>
        <label>I am a</label>
        <select name="role" value={form.role} onChange={onChange}>
          <option value="donor">Donor (Canteen, Mess, Restaurant, Event Lawn)</option>
          <option value="receiver">Receiver (NGO, Shelter, Volunteer)</option>
        </select>
        <label>Name / Organisation</label>
        <input name="name" value={form.name} onChange={onChange} required />
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={onChange} required />
        <label>Password (min 6 characters)</label>
        <input name="password" type="password" minLength={6} value={form.password} onChange={onChange} required />
        <label>Phone Number</label>
        <input name="phone" value={form.phone} onChange={onChange} required />
        <label>Address</label>
        <textarea name="address" rows={2} value={form.address} onChange={onChange} required />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
      </form>
      <p className="muted small">Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}