import { useState } from 'react';

export default function JobForm({ job, statuses, onSave, onClose }) {
  const [form, setForm] = useState({
    company: job.company || '',
    role: job.role || '',
    status: job.status || 'Applied',
    dateApplied: job.dateApplied?.slice(0, 10) || '',
    followUpDate: job.followUpDate?.slice(0, 10) || '',
    jobLink: job.jobLink || '',
    notes: job.notes || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const field = (label, name, props) => (
    <label>{label}<input name={name} value={form[name]} onChange={change} {...props} /></label>
  );

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ ...form, dateApplied: form.dateApplied || new Date().toISOString() });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="overlay">
      <form className="modal" onSubmit={submit}>
        <h2>{job._id ? 'Edit job' : 'Add a job'}</h2>
        <div className="two">
          {field('Company', 'company', { required: true, autoFocus: true })}
          {field('Role', 'role', { required: true })}
          <label>Status
            <select name="status" value={form.status} onChange={change}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {field('Date applied', 'dateApplied', { type: 'date' })}
          {field('Follow-up date', 'followUpDate', { type: 'date' })}
          {field('Job link', 'jobLink', { type: 'url', placeholder: 'https://' })}
        </div>
        {field('Notes', 'notes')}
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
          <button type="button" className="soft" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
