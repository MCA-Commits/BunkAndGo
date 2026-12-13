import axios from 'axios';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const TOKEN_STORAGE_KEY = 'bunkandgo_jwt_token';
const LEGACY_TOKEN_KEY = 'token';
const MOCK_USER_STORAGE_KEY = 'bunkandgo_mock_user';
const MOCK_USERS_DB_KEY = 'bunkandgo_mock_users';

const SEED_DEMO_USERS = [
  {
    id: 'usr-admin-1',
    name: 'Bunk & Go Admin',
    email: 'admin@bunkandgo.edu',
    collegeName: 'Bunk & Go Campus Ops',
    role: 'ADMIN',
    password: 'Admin@123',
  },
  {
    id: 'usr-student-1',
    name: 'Aarav Kumar',
    email: 'student@annauniv.edu',
    collegeName: 'Anna University, Chennai',
    role: 'STUDENT',
    password: 'Student@123',
  },
];

export const authHttpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10000,
});

authHttpClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function isBackendUnavailable(error) {
  if (!error) return false;
  if (!error.response || error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
    return true;
  }
  if (error.response?.data?.code === 'API_OFFLINE') {
    return true;
  }
  return error.response.status >= 500 && !error.response?.data?.message;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(LEGACY_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    localStorage.removeItem(MOCK_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function readMockUsers() {
  try {
    const raw = localStorage.getItem(MOCK_USERS_DB_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    const merged = [...SEED_DEMO_USERS];
    for (const user of saved) {
      if (!merged.some((u) => u.email.toLowerCase() === String(user.email).toLowerCase())) {
        merged.push(user);
      }
    }
    return merged;
  } catch {
    return [...SEED_DEMO_USERS];
  }
}

function writeMockUsers(users) {
  try {
    localStorage.setItem(MOCK_USERS_DB_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors.
  }
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    collegeName: user.collegeName,
    college_name: user.collegeName,
    role: user.role,
  };
}

function buildMockSession(user) {
  const publicUser = sanitizeUser(user);
  const token = `mock-jwt.${btoa(JSON.stringify({ sub: publicUser.id, role: publicUser.role }))}`;
  try {
    localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(publicUser));
  } catch {
    // Ignore storage errors.
  }
  return { token, user: publicUser };
}

function mockLogin({ email, password }) {
  const normalized = String(email || '').trim().toLowerCase();
  const users = readMockUsers();
  const matched = users.find((u) => u.email.toLowerCase() === normalized);

  if (!matched || matched.password !== password) {
    throw new Error(
      'Invalid email or password. Sign up first or use Demo Student / Demo Admin.'
    );
  }

  return buildMockSession(matched);
}

function mockSignup({ name, email, password, collegeName }) {
  const normalized = String(email || '').trim().toLowerCase();
  const users = readMockUsers();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser = {
    id: `usr-${Date.now().toString(36)}`,
    name: String(name || '').trim(),
    email: normalized,
    collegeName: String(collegeName || '').trim(),
    role: 'STUDENT',
    password,
  };

  writeMockUsers([...users, newUser]);
  return buildMockSession(newUser);
}

export async function loginRequest({ email, password }) {
  if (USE_MOCK) {
    return mockLogin({ email, password });
  }

  try {
    const response = await authHttpClient.post('/api/auth/login', { email, password });
    return response.data;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return mockLogin({ email, password });
    }
    throw error;
  }
}

export async function signupRequest({ name, email, password, collegeName }) {
  if (USE_MOCK) {
    return mockSignup({ name, email, password, collegeName });
  }

  try {
    const response = await authHttpClient.post('/api/auth/signup', {
      name,
      email,
      password,
      collegeName,
      college_name: collegeName,
    });
    return response.data;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return mockSignup({ name, email, password, collegeName });
    }
    throw error;
  }
}

export async function fetchMeRequest() {
  if (USE_MOCK || getStoredToken().startsWith('mock-jwt.')) {
    const raw = localStorage.getItem(MOCK_USER_STORAGE_KEY);
    if (!raw) throw new Error('No active session');
    return { user: JSON.parse(raw) };
  }

  try {
    const response = await authHttpClient.get('/api/auth/me');
    return response.data;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      const raw = localStorage.getItem(MOCK_USER_STORAGE_KEY);
      if (raw) return { user: JSON.parse(raw) };
    }
    throw error;
  }
}

export async function logoutRequest() {
  if (USE_MOCK || getStoredToken().startsWith('mock-jwt.')) {
    return { message: 'Logged out' };
  }
  try {
    const response = await authHttpClient.post('/api/auth/logout');
    return response.data;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { message: 'Logged out' };
    }
    throw error;
  }
}
