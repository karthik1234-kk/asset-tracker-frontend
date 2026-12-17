import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { Notice } from '../components.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    try { await login(f); nav('/'); } catch (err) { setMsg({ t: 'err', m: err.message }); }
  };
  return (
    <div className="card auth">
      <h2>Asset Tracking - Login</h2>
      <Notice msg={msg} />
      <form onSubmit={submit}>
        <input type="email" placeholder="Email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input type="password" placeholder="Password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <button>Login</button>
      </form>
      <p>New here? <Link to="/register">Register</Link></p>
    </div>
  );
}
