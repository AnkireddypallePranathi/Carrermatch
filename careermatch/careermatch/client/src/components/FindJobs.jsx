import { useState } from 'react';
import { api } from '../api';
import Tilt from './Tilt';

function links(role, type, city) {
  const words = type === 'Internship' ? `${role} intern` : role;
  const q = encodeURIComponent(words);
  const where = city.trim() ? `&location=${encodeURIComponent(city.trim())}` : '';
  return [
    ['LinkedIn', `https://www.linkedin.com/jobs/search/?keywords=${q}${where}`],
    ['Indeed', `https://in.indeed.com/jobs?q=${q}${city.trim() ? `&l=${encodeURIComponent(city.trim())}` : ''}`],
    ['Google', `https://www.google.com/search?q=${encodeURIComponent(`${words} jobs ${city.trim() || 'India'}`)}`],
  ];
}

export default function FindJobs({ result, setResult, onTrack }) {
  const [type, setType] = useState('Internship');
  const [city, setCity] = useState('Hyderabad');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [openings, setOpenings] = useState(null); // { role, jobs, message }

  async function show(role) {
    setOpenings({ role, message: 'Searching...' });
    try {
      const query = new URLSearchParams({ role: type === 'Internship' ? `${role} intern` : role, city });
      const jobs = await api(`/openings?${query}`);
      setOpenings({ role, jobs, message: jobs.length ? '' : 'No openings found. Try another city or the search links.' });
    } catch (err) {
      setOpenings({ role, message: err.message });
    }
  }

  async function analyse(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const form = new FormData();
      form.append('resume', file);
      setResult(await api('/recommend', 'POST', form));
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  }

  return (
    <>
      <div className="card">
        <h3>{result ? 'Update your resume' : 'Upload your resume to get job suggestions'}</h3>
        <p className="muted">Upload a PDF (max 2 MB). The file is not saved; only the skills found are kept.</p>
        <div className="two">
          <label>Looking for
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Internship</option><option>Full-time job</option>
            </select>
          </label>
          <label>City<input value={city} onChange={(e) => setCity(e.target.value)} /></label>
        </div>
        <label>Your resume<input type="file" accept="application/pdf" onChange={analyse} disabled={busy} /></label>
        {busy && <p className="muted">Reading your resume...</p>}
        {message && <p className="error">{message}</p>}
      </div>

      {result && (
        <>
          <div className="card">
            <h3>Skills found in your resume ({result.skills.length})</h3>
            <p className="muted">Match % is how many of a role's listed skills you have.</p>
            {result.skills.map((s) => <span className="chip" key={s}>{s}</span>)}
            {result.skills.length === 0 && <p className="muted">No known skills found. Add a Skills section to your resume.</p>}
          </div>
          {result.roles.length === 0 && <p className="muted">Not enough matching skills to suggest a role yet.</p>}
          <div className="jobs">
            {result.roles.map((r) => (
              <Tilt className="card" key={r.role}>
                <div className="row"><h3 className="grow">{r.role}</h3><b>{r.score}% match</b></div>
                <div className="meter"><i style={{ width: `${r.score}%` }} /></div>
                <p><b>You have:</b> {r.have.join(', ')}</p>
                <p className="muted"><b>To learn:</b> {r.missing.join(', ') || 'Nothing from this list'}</p>
                <button onClick={() => show(r.role)}>Show openings</button>
                {openings?.role === r.role && (
                  <div>
                    {openings.message && <p className="muted links-row">{openings.message}</p>}
                    {openings.jobs?.map((job) => (
                      <div className="opening" key={job.link}>
                        <a href={job.link} target="_blank" rel="noreferrer"><b>{job.title}</b></a>
                        <p className="muted">{job.company} · {job.location} · Posted {new Date(job.posted).toLocaleDateString('en-IN')}</p>
                        <p className="muted">{job.summary}</p>
                        <button className="soft" onClick={() => onTrack({ company: job.company, role: job.title.slice(0, 100), jobLink: job.link })}>Track this job</button>
                      </div>
                    ))}
                    {openings.jobs && <p><a className="muted" href="https://www.adzuna.in" target="_blank" rel="noreferrer">Jobs by Adzuna</a></p>}
                  </div>
                )}
                <p className="links-row">{links(r.role, type, city).map(([site, url]) => (
                  <a className="chip" key={site} href={url} target="_blank" rel="noreferrer">Search {site}</a>
                ))}</p>
                <button className="soft" onClick={() => onTrack({ role: type === 'Internship' ? `${r.role} Intern` : r.role })}>Applied? Track it</button>
              </Tilt>
            ))}
          </div>
        </>
      )}
    </>
  );
}
