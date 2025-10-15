// Lightweight API client for backend integration
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api';

function getAuthToken() {
  try {
    const raw = localStorage.getItem('seunits-auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
}

function buildHeaders(extra = {}) {
  const headers = { 'Accept': 'application/json', ...extra };
  const token = getAuthToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request(path, { method = 'GET', headers = {}, body, isForm = false } = {}) {
  const url = `${API_BASE_URL}${path}`;
  const finalHeaders = isForm ? buildHeaders(headers) : buildHeaders({ 'Content-Type': 'application/json', ...headers });
  const resp = await fetch(url, {
    method,
    headers: finalHeaders,
    body: isForm ? body : body != null ? JSON.stringify(body) : undefined,
    credentials: 'omit'
  });
  const contentType = resp.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await resp.json().catch(() => ({})) : await resp.text();
  if (!resp.ok) {
    const message = (data && data.message) || `Request failed (${resp.status})`;
    throw new Error(message);
  }
  return data;
}

const api = {
  setToken(token, user) {
    localStorage.setItem('seunits-auth', JSON.stringify({ token, user }));
  },
  clearToken() {
    localStorage.removeItem('seunits-auth');
  },
  getUser() {
    try {
      const raw = localStorage.getItem('seunits-auth');
      return raw ? JSON.parse(raw).user : null;
    } catch {
      return null;
    }
  },
  // Auth
  login(credentials) {
    return request('/auth/login', { method: 'POST', body: credentials });
  },
  logout() {
    return request('/auth/logout', { method: 'POST' }).catch(() => ({}));
  },
  // Employees (admin)
  getEmployees() { return request('/employees'); },
  createEmployee(payload) { return request('/employees', { method: 'POST', body: payload }); },
  updateEmployee(id, payload) { return request(`/employees/${id}`, { method: 'PUT', body: payload }); },
  deleteEmployee(id) { return request(`/employees/${id}`, { method: 'DELETE' }); },
  // Groups (admin)
  getGroups() { return request('/groups'); },
  createGroup(payload) { return request('/groups', { method: 'POST', body: payload }); },
  updateGroup(id, payload) { return request(`/groups/${id}`, { method: 'PUT', body: payload }); },
  deleteGroup(id) { return request(`/groups/${id}`, { method: 'DELETE' }); },
  assignGroupMembers(id, memberIds) { return request(`/groups/${id}/members`, { method: 'POST', body: { memberIds } }); },
  // Attendance
  markAttendance(payload) { return request('/attendance', { method: 'POST', body: payload }); },
  getAttendanceSummary(date) { return request(`/attendance/summary?date=${encodeURIComponent(date)}`); },
  getEmployeeAttendance(employeeId) { return request(`/attendance/employee?employeeId=${encodeURIComponent(employeeId)}`); },
  // Uploads
  uploadWork({ file, uploadedBy }) {
    const form = new FormData();
    form.append('file', file);
    form.append('uploadedBy', uploadedBy);
    return request('/uploads', { method: 'POST', isForm: true, body: form });
  },
  listUploads() { return request('/uploads'); }
};

export default api;


