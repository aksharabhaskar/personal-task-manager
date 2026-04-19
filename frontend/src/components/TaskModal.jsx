import { useEffect, useMemo, useState } from 'react';
import './TaskModal.css';

const defaults = {
  title: '',
  notes: '',
  status: 'todo',
  priority: 'medium',
  due_date: ''
};

function TaskModal({ task, onClose, onSave }) {
  const seed = useMemo(
    () => ({
      title: task?.title || defaults.title,
      notes: task?.notes || defaults.notes,
      status: task?.status || defaults.status,
      priority: task?.priority || defaults.priority,
      due_date: task?.due_date || defaults.due_date
    }),
    [task]
  );

  const [form, setForm] = useState(seed);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(seed);
  }, [seed]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      notes: form.notes.trim() ? form.notes.trim() : null,
      due_date: form.due_date || null
    };

    await onSave(payload);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-shell" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <h2>{task ? 'Edit Task' : 'New Task'}</h2>

        <form className="modal-form" onSubmit={submit}>
          <label>
            Title
            <input
              type="text"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              required
            />
          </label>

          <label>
            Notes
            <textarea
              rows="4"
              value={form.notes}
              onChange={(event) => updateField('notes', event.target.value)}
            />
          </label>

          <label>
            Status
            <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
              <option value="todo">todo</option>
              <option value="in_progress">in_progress</option>
              <option value="done">done</option>
            </select>
          </label>

          <label>
            Priority
            <select value={form.priority} onChange={(event) => updateField('priority', event.target.value)}>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </label>

          <label>
            Due Date
            <input
              type="date"
              value={form.due_date || ''}
              onChange={(event) => updateField('due_date', event.target.value)}
              onClick={(event) => event.target.showPicker && event.target.showPicker()}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <div className="modal-actions">
            <button type="button" className="btn btn-muted" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
