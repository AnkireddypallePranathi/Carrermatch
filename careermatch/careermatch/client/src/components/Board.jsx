import Tilt from './Tilt';

export default function Board({ items, statuses, onMove, onEdit }) {
  function drop(e, status) {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    const item = items.find((i) => i._id === id);
    if (item && item.status !== status) onMove(id, status);
  }

  return (
    <>
      <p className="muted">Drag a card to another column, or use its menu on a phone.</p>
      <div className="board">
        {statuses.map((status) => {
          const column = items.filter((i) => i.status === status);
          return (
            <section key={status} onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, status)}>
              <h3 className={status}>{status} ({column.length})</h3>
              {column.map((i) => (
                <Tilt className="card drag" key={i._id} draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', i._id)}>
                  <button className="title" onClick={() => onEdit(i)}>
                    <b>{i.company}</b><span className="muted">{i.role}</span>
                  </button>
                  <select aria-label="Status" value={i.status} onChange={(e) => onMove(i._id, e.target.value)}>
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Tilt>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
