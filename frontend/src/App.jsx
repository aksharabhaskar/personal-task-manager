import { useEffect, useMemo, useState } from 'react';
import tasksApi from './api/tasks';
import StatsBar from './components/StatsBar.jsx';
import TaskCard from './components/TaskCard.jsx';
import TaskModal from './components/TaskModal.jsx';
import './App.css';

const FILTERS = ['all', 'todo', 'in_progress', 'done'];

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ todo: 0, in_progress: 0, done: 0, overdue: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');

  const total = useMemo(() => stats.todo + stats.in_progress + stats.done, [stats]);

  async function fetchData(activeFilter) {
    setLoading(true);
    setError('');

    try {
      const [tasksData, statsData] = await Promise.all([
        tasksApi.list(activeFilter === 'all' ? undefined : activeFilter),
        tasksApi.stats()
      ]);

      setTasks(tasksData);
      setStats(statsData);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData(filter);
  }, [filter]);

  async function handleDelete(taskId) {
    try {
      await tasksApi.remove(taskId);
      await fetchData(filter);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to delete task');
    }
  }

  async function handleAdvance(task) {
    const nextStatus =
      task.status === 'todo'
        ? 'in_progress'
        : task.status === 'in_progress'
          ? 'done'
          : 'todo';

    try {
      await tasksApi.update(task.id, { status: nextStatus });
      await fetchData(filter);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to update task');
    }
  }

  async function handleSave(payload) {
    try {
      if (modal === 'new') {
        await tasksApi.create(payload);
      } else if (modal && modal.id) {
        await tasksApi.update(modal.id, payload);
      }

      setModal(null);
      await fetchData(filter);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to save task');
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="kicker">TaskFlow Console</p>
          <h1>Personal Task Tracking</h1>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('new')}>
          + New Task
        </button>
      </header>

      <StatsBar stats={stats} total={total} />

      <section className="toolbar">
        {FILTERS.map((name) => (
          <button
            key={name}
            className={`filter-chip ${filter === name ? 'active' : ''}`}
            onClick={() => setFilter(name)}
          >
            {name.replace('_', ' ')}
          </button>
        ))}
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <main className="task-grid">
        {loading ? <p className="loading-text">Loading tasks...</p> : null}
        {!loading && tasks.length === 0 ? <p className="loading-text">No tasks in this lane.</p> : null}
        {!loading
          ? tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={() => setModal(task)}
              onDelete={() => handleDelete(task.id)}
              onAdvance={() => handleAdvance(task)}
            />
          ))
          : null}
      </main>

      {modal ? (
        <TaskModal task={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      ) : null}
    </div>
  );
}

export default App;
