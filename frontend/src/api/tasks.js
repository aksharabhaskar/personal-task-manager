const jsonHeaders = {
  'Content-Type': 'application/json'
};

async function request(path, options = {}) {
  try {
    const response = await fetch(path, options);

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;
      try {
        const body = await response.json();
        message = body.error || message;
      } catch {
        // Ignore parse errors and keep fallback message.
      }
      throw new Error(message);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error('API error:', error);
    throw error;
  }
}

const tasksApi = {
  list(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/api/tasks${query}`);
  },
  get(id) {
    return request(`/api/tasks/${id}`);
  },
  create(data) {
    return request('/api/tasks', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(data)
    });
  },
  update(id, data) {
    return request(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify(data)
    });
  },
  remove(id) {
    return request(`/api/tasks/${id}`, {
      method: 'DELETE'
    });
  },
  stats() {
    return request('/api/tasks/stats/summary');
  }
};

export default tasksApi;
