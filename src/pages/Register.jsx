import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { Notice } from '../components.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'USER', adminCode: '' });
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { await register(f); nav('/'); } catch (err) { setMsg({ t: 'err', m: err.message }); }
  };
  return (
    <div className="card auth">
      <h2>Create account</h2>
      <Notice msg={msg} />
      <form onSubmit={submit}>
        <input placeholder="Full name" required value={f.name} onChange={set('name')} />
        <input type="email" placeholder="Email" required value={f.email} onChange={set('email')} />
        <input type="password" placeholder="Password (min 6)" required minLength={6} value={f.password} onChange={set('password')} />
        <select value={f.role} onChange={set('role')}>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        {f.role === 'ADMIN' && <input placeholder="Admin registration code" required value={f.adminCode} onChange={set('adminCode')} />}
        <button>Register</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}
