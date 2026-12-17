import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Header, Notice, Badge, fmt } from '../components.jsx';

export default function AdminDashboard() {
  const [assets, setAssets] = useState([]);
  const [users, setUsers] = useState([]);
  const [records, setRecords] = useState([]);
  const [pick, setPick] = useState({}); // assetId -> userId
  const [form, setForm] = useState({ name: '', type: '', status: 'AVAILABLE' });
  const [msg, setMsg] = useState(null);

  const load = async () => {
    try {
      const [a, u, r] = await Promise.all([api('/assets'), api('/users'), api('/assignments')]);
      setAssets(a); setUsers(u); setRecords(r);
    } catch (e) { setMsg({ t: 'err', m: e.message }); }
  };
  useEffect(() => { load(); }, []);

  const act = async (fn, ok) => {
    try { await fn(); setMsg({ t: 'ok', m: ok }); } catch (e) { setMsg({ t: 'err', m: e.message }); }
    load();
  };
  const createAsset = (e) => {
    e.preventDefault();
    act(async () => { await api('/assets', { method: 'POST', body: form }); setForm({ name: '', type: '', status: 'AVAILABLE' }); }, 'Asset created');
  };
  const assign = (assetId) =>
    act(() => api('/assignments/assign', { method: 'POST', body: { assetId, userId: pick[assetId] } }), 'Asset assigned');
  const patch = (id, action, ok) => act(() => api(`/assignments/${id}/${action}`, { method: 'PATCH' }), ok);
  const remove = (id) => act(() => api(`/assets/${id}`, { method: 'DELETE' }), 'Asset deleted');

  const requests = records.filter((r) => r.status === 'REQUESTED');

  return (
    <>
      <Header title="Admin Dashboard" />
      <main>
        <Notice msg={msg} />

        <section className="card">
          <h3>Create asset</h3>
          <form className="row" onSubmit={createAsset}>
            <input placeholder="Asset name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Type (Laptop, Mouse...)" required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option>AVAILABLE</option><option>MAINTENANCE</option>
            </select>
            <button>Add asset</button>
          </form>
        </section>

        <section className="card">
          <h3>Pending requests</h3>
          <table>
            <thead><tr><th>Asset</th><th>User</th><th>Requested at</th><th></th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id}>
                  <td>{r.asset?.name}</td><td>{r.user?.name} ({r.user?.email})</td><td>{fmt(r.createdAt)}</td>
                  <td className="acts">
                    <button onClick={() => patch(r._id, 'approve', 'Request approved and asset assigned')}>Approve</button>
                    <button className="danger" onClick={() => patch(r._id, 'reject', 'Request rejected')}>Reject</button>
                  </td>
                </tr>
              ))}
              {!requests.length && <tr><td colSpan="4" className="empty">No pending requests</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h3>Assets &amp; assignments</h3>
          <table>
            <thead><tr><th>Asset</th><th>Type</th><th>Status</th><th>Held by</th><th>Assign to user</th><th></th></tr></thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td><td>{a.type}</td><td><Badge s={a.status} /></td>
                  <td>{a.holder ? `${a.holder.name} (${a.holder.state})` : '-'}</td>
                  <td className="acts">
                    {a.status !== 'MAINTENANCE' && (
                      <>
                        <select value={pick[a._id] || ''} onChange={(e) => setPick({ ...pick, [a._id]: e.target.value })}>
                          <option value="">Select user</option>
                          {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                        </select>
                        <button disabled={!pick[a._id]} onClick={() => assign(a._id)}>Assign</button>
                      </>
                    )}
                  </td>
                  <td className="acts">
                    {a.status === 'ASSIGNED' && <button className="danger" onClick={() => patch(a.assignmentId, 'unassign', 'Asset unassigned')}>Unassign</button>}
                    {['AVAILABLE', 'MAINTENANCE'].includes(a.status) && <button className="ghost" onClick={() => remove(a._id)}>Delete</button>}
                  </td>
                </tr>
              ))}
              {!assets.length && <tr><td colSpan="6" className="empty">No assets yet</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h3>All requests &amp; assignments</h3>
          <table>
            <thead><tr><th>Asset</th><th>User</th><th>Status</th><th>Requested</th><th>Assigned</th><th>Returned</th></tr></thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id}>
                  <td>{r.asset?.name}</td><td>{r.user?.name}</td><td><Badge s={r.status} /></td>
                  <td>{fmt(r.createdAt)}</td><td>{fmt(r.assignedAt)}</td><td>{fmt(r.returnedAt)}</td>
                </tr>
              ))}
              {!records.length && <tr><td colSpan="6" className="empty">No records yet</td></tr>}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
