
import { Member, Expense, AppSettings, User } from '../types';
import { STORAGE_KEY, EXPENSES_STORAGE_KEY, SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS } from '../constants';

const USERS_KEY = 'assogestion_app_users';
const CURRENT_USER_KEY = 'assogestion_active_session';

// Auth Storage
export const saveUserSession = (user: User | null): void => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const loadUserSession = (): User | null => {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const getRegisteredUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const registerUser = (user: User): void => {
  const users = getRegisteredUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const updateUserPassword = (email: string, newPassword: string): boolean => {
  const users = getRegisteredUsers();
  const userIndex = users.findIndex(u => u.email === email);
  if (userIndex !== -1) {
    users[userIndex].password = newPassword;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  }
  return false;
};

// Scoped Data Storage
const getScopedKey = (key: string, userId: string) => `${key}_${userId}`;

export const saveMembers = (members: Member[], userId: string): void => {
  localStorage.setItem(getScopedKey(STORAGE_KEY, userId), JSON.stringify(members));
};

export const loadMembers = (userId: string): Member[] => {
  const data = localStorage.getItem(getScopedKey(STORAGE_KEY, userId));
  return data ? JSON.parse(data) : [];
};

export const saveExpenses = (expenses: Expense[], userId: string): void => {
  localStorage.setItem(getScopedKey(EXPENSES_STORAGE_KEY, userId), JSON.stringify(expenses));
};

export const loadExpenses = (userId: string): Expense[] => {
  const data = localStorage.getItem(getScopedKey(EXPENSES_STORAGE_KEY, userId));
  return data ? JSON.parse(data) : [];
};

export const saveSettings = (settings: AppSettings, userId: string): void => {
  localStorage.setItem(getScopedKey(SETTINGS_STORAGE_KEY, userId), JSON.stringify(settings));
};

export const loadSettings = (userId: string): AppSettings => {
  const data = localStorage.getItem(getScopedKey(SETTINGS_STORAGE_KEY, userId));
  return data ? JSON.parse(data) : DEFAULT_SETTINGS;
};

export const formatCurrency = (amount: number, currencyCode: string): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};
