import Tilt from './Tilt';

export default function Stats({ items, statuses, onOpen, day }) {
  const count = (s) => items.filter((i) => i.status === s).length;
  const interviewed = items.filter((i) => i.reachedInterview).length;
  const rate = Math.round((interviewed / items.length) * 100);
  const max = Math.max(1, ...statuses.map(count));
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
  const open = items.filter((i) => ['Applied', 'Interview'].includes(i.status));

  const nextStep = (i) => {
    const date = i.followUpDate?.slice(0, 10);
    if (i.status === 'Offer') return 'Read the offer and reply';
    if (i.status === 'Rejected') return 'Closed';
    if (date && date <= today) return 'Follow up now';
    if (date) return `Follow up on ${day(i.followUpDate)}`;
    return i.status === 'Interview' ? 'Prepare for the interview' : 'Set a follow-up date';
  };

  const tiles = [
    ['Total applications', items.length, 'Every job you have added', 'all'],
    ['Waiting for reply', count('Applied'), 'Status is Applied', 'Applied'],
    ['Interviews', count('Interview'), 'Currently at interview stage', 'Interview'],
    ['Offers', count('Offer'), 'Jobs offered to you', 'Offer'],
    ['Rejected', count('Rejected'), 'Closed applications', 'Rejected'],
    ['Interview rate', `${rate}%`, `${interviewed} of ${items.length} reached interview`, 'all'],
  ];

  return (
    <>
      <div className="tiles">
        {tiles.map(([label, value, help, tone]) => (
          <Tilt className={`tile ${tone}`} key={label}>
            <span>{label}</span><b>{value}</b><small>{help}</small>
          </Tilt>
        ))}
      </div>

      <div className="two">
        <div className="card">
          <h2>Applications by status</h2>
          <div className="chart">
            {statuses.map((s) => (
              <div className="column" key={s}>
                <b>{count(s)}</b>
                <div className="track">
                  {count(s) > 0 && <div className={`bar3d ${s}`} style={{ height: `${(count(s) / max) * 100}%` }}><i /><em /></div>}
                </div>
                <span>{s}</span>
                <p className="muted">{Math.round((count(s) / items.length) * 100)}%</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>What to do next</h2>
          {open.length === 0 && <p className="muted">No open applications. Pick a role from your job matches.</p>}
          {[...open]
            .sort((a, b) => (a.followUpDate || '9999').localeCompare(b.followUpDate || '9999'))
            .slice(0, 5)
            .map((i) => (
              <button className="line" key={i._id} onClick={() => onOpen(i)}>
                <span><b>{i.company}</b><br /><span className="muted">{i.role}</span></span>
                <span className="muted">{nextStep(i)}</span>
              </button>
            ))}
        </div>
      </div>

      <div className="card">
        <h2>All application details</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr>{['Company', 'Role', 'Status', 'Applied on', 'Next step', 'Resume', 'Job link', 'Notes', ''].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i._id}>
                  <td><b>{i.company}</b></td>
                  <td>{i.role}</td>
                  <td><span className={`badge ${i.status}`}>{i.status}</span></td>
                  <td>{day(i.dateApplied)}</td>
                  <td>{nextStep(i)}</td>
                  <td>{i.resumeName || '—'}</td>
                  <td>{/^https?:\/\//i.test(i.jobLink) ? <a href={i.jobLink} target="_blank" rel="noreferrer">Open</a> : '—'}</td>
                  <td>{i.notes || '—'}</td>
                  <td><button className="soft" onClick={() => onOpen(i)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
