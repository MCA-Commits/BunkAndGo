import { Router } from 'express';
import { getMe, login, logout, signup } from './auth.controller.js';
import { authenticateJWT } from './auth.middleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', authenticateJWT, getMe);
router.post('/logout', logout);

export default router;
