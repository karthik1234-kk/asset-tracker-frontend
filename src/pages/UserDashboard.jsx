import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Header, Notice, Badge, fmt } from '../components.jsx';

export default function UserDashboard() {
  const [assets, setAssets] = useState([]);
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = async () => {
    try {
      const [a, m] = await Promise.all([api('/assets'), api('/assignments/my')]);
      setAssets(a); setMine(m);
    } catch (e) { setMsg({ t: 'err', m: e.message }); }
  };
  useEffect(() => { load(); }, []);

  const act = async (fn, ok) => {
    try { await fn(); setMsg({ t: 'ok', m: ok }); } catch (e) { setMsg({ t: 'err', m: e.message }); }
    load();
  };
  const request = (id) => act(() => api('/assignments/request', { method: 'POST', body: { assetId: id } }), 'Asset requested - waiting for admin approval');
  const giveBack = (id) => act(() => api(`/assignments/${id}/return`, { method: 'PATCH' }), 'Asset marked as returned');

  const assigned = mine.filter((a) => a.status === 'ASSIGNED');
  const pending = mine.filter((a) => a.status === 'REQUESTED');
  const history = mine.filter((a) => !['ASSIGNED', 'REQUESTED'].includes(a.status));

  return (
    <>
      <Header title="User Dashboard" />
      <main>
        <Notice msg={msg} />
        <section className="card">
          <h3>My assigned assets</h3>
          <table>
            <thead><tr><th>Asset</th><th>Type</th><th>Assigned at</th><th></th></tr></thead>
            <tbody>
              {assigned.map((a) => (
                <tr key={a._id}>
                  <td>{a.asset?.name}</td><td>{a.asset?.type}</td><td>{fmt(a.assignedAt)}</td>
                  <td><button onClick={() => giveBack(a._id)}>Mark returned</button></td>
                </tr>
              ))}
              {!assigned.length && <tr><td colSpan="4" className="empty">No assets assigned to you</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h3>All assets (live availability)</h3>
          <table>
            <thead><tr><th>Asset</th><th>Type</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td><td>{a.type}</td>
                  <td><Badge s={a.status} />{a.mine && ' (you)'}</td>
                  <td>{a.status === 'AVAILABLE' && <button onClick={() => request(a._id)}>Request</button>}</td>
                </tr>
              ))}
              {!assets.length && <tr><td colSpan="4" className="empty">No assets found</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h3>My pending requests</h3>
          <table>
            <thead><tr><th>Asset</th><th>Requested at</th><th>Status</th></tr></thead>
            <tbody>
              {pending.map((a) => <tr key={a._id}><td>{a.asset?.name}</td><td>{fmt(a.createdAt)}</td><td><Badge s={a.status} /></td></tr>)}
              {!pending.length && <tr><td colSpan="3" className="empty">No pending requests</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h3>History</h3>
          <table>
            <thead><tr><th>Asset</th><th>Status</th><th>Closed at</th></tr></thead>
            <tbody>
              {history.map((a) => <tr key={a._id}><td>{a.asset?.name}</td><td><Badge s={a.status} /></td><td>{fmt(a.returnedAt || a.updatedAt)}</td></tr>)}
              {!history.length && <tr><td colSpan="3" className="empty">Nothing yet</td></tr>}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
