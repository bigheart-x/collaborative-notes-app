// User storage - handles auth data in localStorage

import { User, StoredUser } from '../types';

const USERS_STORAGE_KEY = 'collaborative_notes_users';
const CURRENT_USER_KEY = 'collaborative_notes_current_user';

export const loadUsers = (): StoredUser[] => {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading users:', error);
    return [];
  }
};

export const saveUsers = (users: StoredUser[]): void => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users:', error);
  }
};

export const getCurrentUser = (): User | null => {
  try {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error loading current user:', error);
    return null;
  }
};

export const setCurrentUser = (user: User | null): void => {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (error) {
    console.error('Error saving current user:', error);
  }
};

export const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Create new user account
export const createUser = (username: string, password: string): StoredUser => {
  const users = loadUsers();
  
  if (users.some(u => u.username === username)) {
    throw new Error('Username already exists');
  }

  const newUser: StoredUser = {
    id: generateUserId(),
    username,
    password, // TODO: hash passwords in production
    createdAt: Date.now(),
  };

  users.push(newUser);
  saveUsers(users);
  return newUser;
};

// Login - verify credentials
export const authenticateUser = (username: string, password: string): User | null => {
  const users = loadUsers();
  const user = users.find(u => u.username === username);
  
  if (!user || user.password !== password) {
    return null;
  }
  
  // Don't return password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

