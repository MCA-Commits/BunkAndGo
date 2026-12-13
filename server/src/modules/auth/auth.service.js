import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { addUser, getUsers } from '../../data/store.js';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'bunkandgo-dev-jwt-secret-change-in-production';
}

function getJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN || '7d';
}

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    collegeName: user.collegeName,
    college_name: user.collegeName,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      collegeName: user.collegeName,
    },
    getJwtSecret(),
    { expiresIn: getJwtExpiresIn() }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

export function findUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return getUsers().find((u) => u.email.toLowerCase() === normalized) || null;
}

export function findUserById(id) {
  return getUsers().find((u) => u.id === id) || null;
}

export async function registerStudent({ name, email, password, collegeName }) {
  const existing = findUserByEmail(email);
  if (existing) {
    const error = new Error('An account with this email already exists.');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    email,
    collegeName,
    role: 'STUDENT',
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  addUser(newUser);
  const token = signAuthToken(newUser);

  return {
    token,
    user: toPublicUser(newUser),
  };
}

export async function authenticateUser({ email, password }) {
  const user = findUserByEmail(email);
  if (!user) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  const token = signAuthToken(user);

  return {
    token,
    user: toPublicUser(user),
  };
}
