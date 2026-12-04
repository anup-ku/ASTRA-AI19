import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signUser(user) { return jwt.sign({ id: user.id, email: user.email, name: user.name }, env.jwtSecret, { expiresIn: '7d' }); }
export function authRequired(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ success:false, message:'Authentication required' });
  try { req.user = jwt.verify(token, env.jwtSecret); next(); } catch { return res.status(401).json({ success:false, message:'Invalid or expired token' }); }
}
