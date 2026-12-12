import { authenticateUser, registerStudent } from './auth.service.js';
import { validateLoginInput, validateSignupInput } from './auth.validation.js';

export async function signup(req, res, next) {
  try {
    const validation = validateSignupInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await registerStudent(validation.data);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const validation = validateLoginInput(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await authenticateUser(validation.data);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export function getMe(req, res) {
  return res.status(200).json({ user: req.user });
}

export function logout(_req, res) {
  return res.status(200).json({ message: 'Logged out successfully.' });
}
