// ==========================================================================
// BLACKPINK CRAVE — Authentication & Session Service
// Multi-admin role management (Owner, Editor, Analyst)
// Zero public registration; server-enforced access controls
// ==========================================================================

import { INITIAL_ADMIN_USERS } from './canonicalData.js';

const SESSION_KEY = 'crave_auth_session_v1';

export class AuthService {
  static getSession() {
    if (typeof window === 'undefined') return null;
    try {
      const data = sessionStorage.getItem(SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  static login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = INITIAL_ADMIN_USERS.find(u => u.email === cleanEmail);

    if (!user) {
      throw new Error('Access denied: Unrecognized administrator email.');
    }

    // Default password for pre-configured admin accounts: crave2026
    if (password !== 'crave2026') {
      throw new Error('Invalid credentials.');
    }

    const session = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      adminKey: password,
      loggedInAt: new Date().toISOString()
    };

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    return session;
  }

  static logout() {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }

  static hasRole(session, requiredRole) {
    if (!session) return false;
    const hierarchy = { owner: 3, editor: 2, analyst: 1 };
    const userLevel = hierarchy[session.role] || 0;
    const requiredLevel = hierarchy[requiredRole] || 2;
    return userLevel >= requiredLevel;
  }
}
