
import { AnalysisResponse, HistoryEntry, User } from '../types';

const USERS_KEY = 'smishguard_users';
const CURRENT_USER_KEY = 'smishguard_current_user';
const HISTORY_KEY_PREFIX = 'smishguard_history_';

export const authService = {
  login: (username: string): User => {
    // In a real app, we would verify password. For this demo, we just check existence.
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    if (!users[username]) {
      throw new Error('User not found. Please sign up.');
    }
    localStorage.setItem(CURRENT_USER_KEY, username);
    return { username };
  },

  signup: (username: string): User => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    if (users[username]) {
      throw new Error('Username already exists.');
    }
    users[username] = { created: new Date().toISOString() };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, username);
    return { username };
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const username = localStorage.getItem(CURRENT_USER_KEY);
    return username ? { username } : null;
  },

  saveReport: (username: string, text: string, data: AnalysisResponse) => {
    const key = HISTORY_KEY_PREFIX + username;
    const history: HistoryEntry[] = JSON.parse(localStorage.getItem(key) || '[]');
    
    const newEntry: HistoryEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      textSnippet: text.slice(0, 50) + (text.length > 50 ? '...' : ''),
      data
    };

    // Add to beginning
    history.unshift(newEntry);
    localStorage.setItem(key, JSON.stringify(history));
  },

  getHistory: (username: string): HistoryEntry[] => {
    const key = HISTORY_KEY_PREFIX + username;
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
};
