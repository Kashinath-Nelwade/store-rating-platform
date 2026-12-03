import * as authService from '../services/authService.js';

export async function signup(req, res, next) {
  try {
    const result = await authService.signupNormalUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.json({ user: req.user });
}

export async function updatePassword(req, res, next) {
  try {
    await authService.updateUserPassword(req.user.id, req.body);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  res.json({ message: 'Logged out successfully' });
}
