async function request(path, options = {}, token = null) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const err = new Error(data?.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.needsActivation = Boolean(data?.needsActivation);
    throw err;
  }
  return data;
}

export const api = {
  getBootstrap: (token) => request('/api/bootstrap', {}, token),
  getAdminStatus: () => request('/api/auth/admin-status'),
  adminClaim: (passcode) =>
    request('/api/auth/admin-claim', { method: 'POST', body: JSON.stringify({ passcode }) }),
  adminLogin: (passcode) =>
    request('/api/auth/admin-login', { method: 'POST', body: JSON.stringify({ passcode }) }),
  signup: (payload) =>
    request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  activateStudent: (payload) =>
    request('/api/auth/activate-student', { method: 'POST', body: JSON.stringify(payload) }),
  createActivity: (payload, token) =>
    request('/api/activities', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateActivity: (id, payload, token) =>
    request(`/api/activities/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  createEvent: (payload, token) =>
    request('/api/events', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateEvent: (id, payload, token) =>
    request(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  registerActivity: (activityId, token) =>
    request('/api/activity-registrations', {
      method: 'POST',
      body: JSON.stringify({ activityId }),
    }, token),
  withdrawActivity: (studentId, activityId, token) =>
    request(`/api/activity-registrations/${activityId}/student/${studentId}`, {
      method: 'DELETE',
    }, token),
  registerEvent: (eventId, token) =>
    request('/api/event-registrations', {
      method: 'POST',
      body: JSON.stringify({ eventId }),
    }, token),
  cancelEventRegistration: (studentId, eventId, token) =>
    request(`/api/event-registrations/${eventId}/student/${studentId}`, {
      method: 'DELETE',
    }, token),
  upsertParticipation: (payload, token) =>
    request('/api/participation', { method: 'PUT', body: JSON.stringify(payload) }, token),
  markNotificationRead: (id, token) =>
    request(`/api/notifications/${id}/read`, { method: 'PATCH' }, token),
  markAllNotificationsRead: (token) =>
    request('/api/notifications/read-all', { method: 'PATCH' }, token),
};
