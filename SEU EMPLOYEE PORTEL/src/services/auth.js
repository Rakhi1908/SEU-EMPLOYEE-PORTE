import api from './api.js';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.loadUser();
  }

  loadUser() {
    const saved = api.getUser();
    if (saved) this.currentUser = saved;
  }

  saveUser(user, token) {
    this.currentUser = user;
    api.setToken(token, user);
  }

  async login(email, password) {
    try {
      const result = await api.login({ email, password });
      const user = result?.user;
      const token = result?.token;
      if (!user || !token) return { error: 'Login failed' };
      this.saveUser(user, token);
      return { user };
    } catch (e) {
      return { error: e.message || 'Login failed' };
    }
  }

  async logout() {
    try { await api.logout(); } catch (_) {}
    this.currentUser = null;
    api.clearToken();
  }

  getCurrentUser() {
    return this.currentUser;
  }

  isAuthenticated() {
    return !!this.currentUser;
  }

  isAdmin() {
    return this.currentUser?.role === 'admin';
  }
}

const authService = new AuthService();
export default authService;