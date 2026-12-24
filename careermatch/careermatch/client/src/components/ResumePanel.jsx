import { useState } from 'react';
import { api } from '../api';

export default function ResumePanel({ item, onChange }) {
  const [jd, setJd] = useState('');
  const [result, setResult] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const url = `/applications/${item._id}`;

  async function run(task) {
    setMessage('');
    setBusy(true);
    try { await task(); } catch (err) { setMessage(err.message); }
    setBusy(false);
  }

  const upload = (e) => run(async () => {
    const form = new FormData();
    form.append('resume', e.target.files[0]);
    await api(`${url}/resume`, 'POST', form);
    setResult('');
    onChange();
  });

  const download = () => run(async () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await api(`${url}/resume`));
    link.download = item.resumeName;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  const check = () => run(async () => {
    setResult((await api(`${url}/match`, 'POST', { jobDescription: jd })).result);
  });

  return (
    <details>
      <summary>Resume and AI check {item.resumeName && `(${item.resumeName})`}</summary>
      <label>Upload PDF (max 2 MB)<input type="file" accept="application/pdf" onChange={upload} disabled={busy} /></label>
      {item.resumeName && (
        <>
          <button type="button" className="secondary" onClick={download} disabled={busy}>Download resume</button>
          <textarea rows="5" placeholder="Paste the job description here" value={jd} onChange={(e) => setJd(e.target.value)} />
          <p><small>The check sends your resume text and this description to Google's Gemini AI.</small></p>
          <button type="button" onClick={check} disabled={busy}>{busy ? 'Please wait...' : 'Find missing skills'}</button>
        </>
      )}
      {message && <p className="error">{message}</p>}
      {result && <pre>{result}</pre>}
    </details>
  );
}
