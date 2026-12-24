import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import Board from '../components/Board';
import Stats from '../components/Stats';
import ResumePanel from '../components/ResumePanel';
import FindJobs from '../components/FindJobs';
import JobForm from '../components/JobForm';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const PAGES = ['Dashboard', 'Job matches', 'Board', 'Applications'];
const day = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState('Dashboard');
  const [editing, setEditing] = useState(null); // null = closed, {} = new job
  const [suggestions, setSuggestions] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const navigate = useNavigate();
  const name = localStorage.getItem('name');

  const fail = (err) => setNotice({ text: err.message, bad: true });
  const done = (text) => setNotice({ text });
  const load = () => api('/applications').then(setItems).catch(fail).finally(() => setLoading(false));
  useEffect(() => {
    load();
    api('/recommend').then(setSuggestions).catch(fail);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  async function save(body) {
    const id = editing._id;
    await api(id ? `/applications/${id}` : '/applications', id ? 'PUT' : 'POST', body);
    setEditing(null);
    done(id ? 'Changes saved' : 'Job added');
    load();
  }

  async function move(id, status) {
    const before = items;
    setItems(items.map((i) => (i._id === id ? { ...i, status } : i)));
    try {
      await api(`/applications/${id}`, 'PUT', { status });
      done(`Moved to ${status}`);
      load();
    } catch (err) {
      setItems(before);
      fail(err);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete ${item.role} at ${item.company}?`)) return;
    try {
      await api(`/applications/${item._id}`, 'DELETE');
      done('Job deleted');
      load();
    } catch (err) {
      fail(err);
    }
  }

  function logout() {
    localStorage.clear();
    navigate('/');
  }

  const shown = items.filter((i) =>
    (filter === 'All' || i.status === filter) &&
    `${i.company} ${i.role}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="shell">
      <aside>
        <div className="brand"><span className="logo" />CareerMatch</div>
        <nav>
          {PAGES.map((p) => (
            <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
          ))}
        </nav>
        <button className="ghost" onClick={logout}>Log out</button>
      </aside>

      <main>
        <header>
          <div>
            <h1>{page === 'Dashboard' ? `Hello, ${name}` : page}</h1>
            <p className="muted">{items.length} {items.length === 1 ? 'job' : 'jobs'} tracked</p>
          </div>
          <button onClick={() => setEditing({})}>+ Add job</button>
        </header>

        {loading && <p className="muted">Loading your jobs. The first visit can take a minute.</p>}

        {!loading && items.length === 0 && page === 'Board' || !loading && items.length === 0 && page === 'Applications' && (
          <div className="card empty">
            <h2>No jobs yet</h2>
            <p className="muted">Add the first company you applied to.</p>
            <button onClick={() => setEditing({})}>+ Add job</button>
          </div>
        )}

        {(page === 'Dashboard' || page === 'Job matches') && (
          <>
            <h2 className="step">{page === 'Dashboard' ? '1. Your resume and job opportunities' : 'Jobs that match your resume'}</h2>
            <FindJobs result={suggestions} setResult={setSuggestions} onTrack={(job) => setEditing(job)} />
          </>
        )}

        {page === 'Dashboard' && !loading && (
          <>
            <h2 className="step">2. Your application progress</h2>
            {items.length === 0
              ? <div className="card muted">Nothing tracked yet. After you apply, click “Applied? Track it” or “+ Add job”.</div>
              : <Stats items={items} statuses={STATUSES} onOpen={setEditing} day={day} />}
          </>
        )}

        {items.length > 0 && (page === 'Board' || page === 'Applications') && (
          <div className="toolbar">
            <input placeholder="Search company or role" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {['All', ...STATUSES].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        )}

        {items.length > 0 && page === 'Board' && (
          <Board items={shown} statuses={STATUSES} onMove={move} onEdit={setEditing} />
        )}

        {items.length > 0 && page === 'Applications' && (
          <div className="jobs">
            {shown.length === 0 && <p className="muted">No jobs match your search.</p>}
            {shown.map((i) => (
              <article className="card" key={i._id}>
                <div className="row">
                  <span className="avatar">{i.company[0].toUpperCase()}</span>
                  <div className="grow">
                    <h3>{i.role}</h3>
                    <p className="muted">{i.company} · {day(i.dateApplied)}</p>
                  </div>
                  <span className={`badge ${i.status}`}>{i.status}</span>
                </div>
                {i.notes && <p>{i.notes}</p>}
                {/^https?:\/\//i.test(i.jobLink) && <a href={i.jobLink} target="_blank" rel="noreferrer">Open job link</a>}
                <ResumePanel item={i} onChange={load} />
                <div className="actions">
                  <button className="soft" onClick={() => setEditing(i)}>Edit</button>
                  <button className="soft danger" onClick={() => remove(i)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {editing && <JobForm job={editing} statuses={STATUSES} onSave={save} onClose={() => setEditing(null)} />}
      {notice && <div role="status" className={`toast ${notice.bad ? 'bad' : ''}`}>{notice.text}</div>}
    </div>
  );
}
