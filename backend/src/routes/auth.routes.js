import { Router } from 'express';
import { login, register } from '../services/auth.service.js';

const r = Router();

r.get('/register', (_req, res) => {
  res.json({
    success: true,
    message: 'Registration endpoint is available.',
    method: 'POST',
    endpoint: '/api/auth/register',
    required: ['name', 'email', 'password'],
  });
});

r.get('/login', (_req, res) => {
  res.json({
    success: true,
    message: 'Login endpoint is available.',
    method: 'POST',
    endpoint: '/api/auth/login',
    required: ['email', 'password'],
  });
});

r.post('/register', async (req, res, next) => {
  try {
    const result = await register(req.body || {});
    res.status(201).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
});

r.post('/login', async (req, res, next) => {
  try {
    const result = await login(req.body || {});
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
});

export default r;
