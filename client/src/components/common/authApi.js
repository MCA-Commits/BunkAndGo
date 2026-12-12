import axios from 'axios';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const TOKEN_STORAGE_KEY = 'bunkandgo_jwt_token';
const MOCK_USER_STORAGE_KEY = 'bunkandgo_mock_user';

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
    }
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(MOCK_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function buildMockSession(user) {
  const token = `mock-jwt.${btoa(JSON.stringify({ sub: user.id, role: user.role }))}`;
  try {
    localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors.
  }
  return { token, user };
}

export async function loginRequest({ email, password }) {
  if (USE_MOCK) {
    const normalized = String(email || '').trim().toLowerCase();
    if (normalized === 'admin@bunkandgo.edu' && password === 'Admin@123') {
      return buildMockSession({
        id: 'usr-admin-1',
        name: 'Bunk & Go Admin',
        email: 'admin@bunkandgo.edu',
        collegeName: 'Bunk & Go Campus Ops',
        role: 'ADMIN',
      });
    }
    if (password.length >= 6) {
      return buildMockSession({
        id: 'usr-student-1',
        name: normalized === 'student@annauniv.edu' ? 'Aarav Kumar' : normalized.split('@')[0],
        email: normalized,
        collegeName: 'Anna University, Chennai',
        role: 'STUDENT',
      });
    }
    throw new Error('Invalid email or password.');
  }

  const response = await authHttpClient.post('/api/auth/login', { email, password });
  return response.data;
}

export async function signupRequest({ name, email, password, collegeName }) {
  if (USE_MOCK) {
    return buildMockSession({
      id: `usr-${Date.now().toString(36)}`,
      name,
      email: String(email || '').trim().toLowerCase(),
      collegeName,
      role: 'STUDENT',
    });
  }

  const response = await authHttpClient.post('/api/auth/signup', {
    name,
    email,
    password,
    collegeName,
    college_name: collegeName,
  });
  return response.data;
}

export async function fetchMeRequest() {
  if (USE_MOCK) {
    const raw = localStorage.getItem(MOCK_USER_STORAGE_KEY);
    if (!raw) throw new Error('No active session');
    return { user: JSON.parse(raw) };
  }

  const response = await authHttpClient.get('/api/auth/me');
  return response.data;
}

export async function logoutRequest() {
  if (USE_MOCK) return { message: 'Logged out' };
  const response = await authHttpClient.post('/api/auth/logout');
  return response.data;
}
