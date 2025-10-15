import api from './api.js';

// Helpers to normalize backend documents to the UI's expected shapes
function normalizeEmployee(doc) {
  if (!doc) return null;
  const id = String(doc._id || doc.id);
  const role = doc.role || 'employee';
  // Backend uses single group ref; UI expects array of group ids
  const groups = Array.isArray(doc.groups)
    ? doc.groups.map(g => String(g._id || g))
    : (doc.group ? [String(doc.group._id || doc.group)] : []);
  return {
    id,
    name: doc.name || doc.fullName || 'Unknown',
    email: doc.email || '',
    role,
    active: doc.active !== false,
    groups
  };
}

function normalizeGroup(doc) {
  if (!doc) return null;
  const id = String(doc._id || doc.id);
  const members = (doc.members || []).map(m => String(m._id || m));
  return {
    id,
    name: doc.name || 'Unnamed',
    members
  };
}

const backendData = {
  async getEmployeesSafe() {
    try {
      const docs = await api.getEmployees();
      return Array.isArray(docs) ? docs.map(normalizeEmployee) : [];
    } catch (_) {
      return null;
    }
  },
  async getGroupsSafe() {
    try {
      const docs = await api.getGroups();
      return Array.isArray(docs) ? docs.map(normalizeGroup) : [];
    } catch (_) {
      return null;
    }
  }
};

export default backendData;


