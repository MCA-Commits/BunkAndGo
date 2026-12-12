import { findUserById, toPublicUser, verifyAuthToken } from './auth.service.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export function authenticateJWT(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please sign in.' });
  }

  try {
    const decoded = verifyAuthToken(token);
    const user = findUserById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: 'User session is no longer valid.' });
    }
    req.user = toPublicUser(user);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();

  try {
    const decoded = verifyAuthToken(token);
    const user = findUserById(decoded.sub);
    if (user) {
      req.user = toPublicUser(user);
    }
  } catch {
    // Ignore invalid optional tokens so public endpoints remain accessible.
  }

  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin privileges required for this action.' });
  }
  return next();
}
