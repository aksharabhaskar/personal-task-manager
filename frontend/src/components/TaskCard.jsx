import './TaskCard.css';

const PRIORITY_CLASS = {
  low: 'priority-low',
  medium: 'priority-medium',
  high: 'priority-high'
};

function isOverdue(task) {
  if (!task.due_date || task.status === 'done') {
    return false;
  }

  const dueDate = new Date(`${task.due_date}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return dueDate < now;
}

function TaskCard({ task, onEdit, onDelete, onAdvance }) {
  const overdue = isOverdue(task);

  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className={`priority-dot ${PRIORITY_CLASS[task.priority] || 'priority-medium'}`} />
        <span className={`status-badge status-${task.status}`}>{task.status.replace('_', ' ')}</span>
        <div className="task-actions">
          <button className="icon-btn" onClick={onEdit} title="Edit task" aria-label="Edit task">
            ✎
          </button>
          <button className="icon-btn danger" onClick={onDelete} title="Delete task" aria-label="Delete task">
            🗑
          </button>
        </div>
      </div>

      <h3 className={`task-title ${task.status === 'done' ? 'done' : ''}`}>{task.title}</h3>
      <p className="task-notes">{task.notes || 'No additional notes.'}</p>

      <div className="task-card-bottom">
        <span className={`due-date ${overdue ? 'overdue' : ''}`}>
          {task.due_date ? `Due: ${task.due_date}` : 'No due date'}
          {overdue ? ' ⚠' : ''}
        </span>
        <button className="btn btn-ghost" onClick={onAdvance}>
          → advance
        </button>
      </div>
    </article>
  );
}

export default TaskCard;
