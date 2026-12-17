import { useAuth } from './AuthContext.jsx';

export function Header({ title }) {
  const { user, logout } = useAuth();
  return (
    <header className="bar">
      <h1>{title}</h1>
      <div>
        <span className="who">{user.name} <b>({user.role})</b></span>
        <button className="ghost" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}

export const Notice = ({ msg }) => (msg ? <div className={`notice ${msg.t}`}>{msg.m}</div> : null);
export const Badge = ({ s }) => <span className={`badge ${s}`}>{s}</span>;
export const fmt = (d) => (d ? new Date(d).toLocaleString() : '-');
