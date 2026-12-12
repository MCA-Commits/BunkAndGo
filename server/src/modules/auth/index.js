export { default as authRouter } from './auth.routes.js';
export { authenticateJWT, optionalAuth, requireAdmin } from './auth.middleware.js';
export {
  authenticateUser,
  findUserByEmail,
  findUserById,
  registerStudent,
  signAuthToken,
  toPublicUser,
  verifyAuthToken,
} from './auth.service.js';
