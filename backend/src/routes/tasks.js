import express from 'express';
import pool from '../db/pool.js';

const router = express.Router();
const ALLOWED_STATUS = ['todo', 'in_progress', 'done'];
const ALLOWED_PRIORITY = ['low', 'medium', 'high'];

router.get('/stats/summary', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `
      SELECT
        COUNT(*) FILTER (WHERE status = 'todo')::INT AS todo,
        COUNT(*) FILTER (WHERE status = 'in_progress')::INT AS in_progress,
        COUNT(*) FILTER (WHERE status = 'done')::INT AS done,
        COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status <> 'done')::INT AS overdue
      FROM tasks
      `
    );

    res.json(rows[0] || { todo: 0, in_progress: 0, done: 0, overdue: 0 });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;

    if (status && !ALLOWED_STATUS.includes(status)) {
      return res.status(400).json({ error: 'Invalid status filter' });
    }

    const values = [];
    let sql = 'SELECT * FROM tasks';

    if (status) {
      values.push(status);
      sql += ' WHERE status = $1';
    }

    sql += ' ORDER BY created_at DESC';

    const { rows } = await pool.query(sql, values);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);

    if (!rows[0]) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, notes, status = 'todo', priority = 'medium', due_date = null } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    if (!ALLOWED_STATUS.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    if (!ALLOWED_PRIORITY.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    const { rows } = await pool.query(
      `
      INSERT INTO tasks (title, notes, status, priority, due_date)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [title.trim(), notes ?? null, status, priority, due_date || null]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowedFields = ['title', 'notes', 'status', 'priority', 'due_date'];
    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        let value = req.body[field];

        if (field === 'title') {
          if (!value || !String(value).trim()) {
            return res.status(400).json({ error: 'Title cannot be empty' });
          }
          value = String(value).trim();
        }

        if (field === 'status' && !ALLOWED_STATUS.includes(value)) {
          return res.status(400).json({ error: 'Invalid status' });
        }

        if (field === 'priority' && !ALLOWED_PRIORITY.includes(value)) {
          return res.status(400).json({ error: 'Invalid priority' });
        }

        updates.push(`${field} = $${updates.length + 1}`);
        values.push(value === '' ? null : value);
      }
    }

    if (!updates.length) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    values.push(id);

    const { rows } = await pool.query(
      `
      UPDATE tasks
      SET ${updates.join(', ')}
      WHERE id = $${values.length}
      RETURNING *
      `,
      values
    );

    if (!rows[0]) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);

    if (!result.rowCount) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
