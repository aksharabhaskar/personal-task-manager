import './StatsBar.css';

function StatsBar({ stats, total }) {
  const donePct = total ? Math.round((stats.done / total) * 100) : 0;

  return (
    <section className="stats-wrap">
      <div className="stat-item">
        <span className="stat-label">Total</span>
        <strong>{total}</strong>
      </div>
      <div className="stat-item">
        <span className="stat-label">Todo</span>
        <strong>{stats.todo}</strong>
      </div>
      <div className="stat-item">
        <span className="stat-label">In Progress</span>
        <strong>{stats.in_progress}</strong>
      </div>
      <div className="stat-item">
        <span className="stat-label">Done</span>
        <strong>{stats.done}</strong>
      </div>
      <div className="stat-item warning">
        <span className="stat-label">Overdue</span>
        <strong>{stats.overdue}</strong>
      </div>
      <div className="progress-cluster">
        <span className="progress-label">Completion {donePct}%</span>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${donePct}%` }} />
        </div>
      </div>
    </section>
  );
}

export default StatsBar;
