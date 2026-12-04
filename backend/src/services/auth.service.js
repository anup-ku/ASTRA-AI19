import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { readStore, updateStore } from '../utils/store.js';
import { signUser } from '../middleware/auth.js';

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

export async function register({ name, email, password }) {
  const cleanName = String(name ?? '').trim();
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = String(password ?? '');

  if (!cleanName || !cleanEmail || !cleanPassword) {
    throw Object.assign(new Error('Name, email and password are required'), { status: 400 });
  }

  if (cleanPassword.length < 6) {
    throw Object.assign(new Error('Password must be at least 6 characters'), { status: 400 });
  }

  const db = await readStore();
  const exists = db.users.some((user) => normalizeEmail(user.email) === cleanEmail);

  if (exists) {
    throw Object.assign(new Error('Email already registered'), { status: 409 });
  }

  const user = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: cleanEmail,
    passwordHash: await bcrypt.hash(cleanPassword, 12),
    createdAt: new Date().toISOString(),
  };

  await updateStore((data) => ({
    ...data,
    users: [...data.users, user],
  }));

  return {
    token: signUser(user),
    user: { id: user.id, name: user.name, email: user.email },
  };
}

export async function login({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = String(password ?? '');
  const db = await readStore();
  const user = db.users.find((item) => normalizeEmail(item.email) === cleanEmail);

  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }

  if (!user.passwordHash) {
    throw Object.assign(new Error('Account has no password hash. Create the account again.'), { status: 401 });
  }

  const matches = await bcrypt.compare(cleanPassword, user.passwordHash);
  if (!matches) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }

  return {
    token: signUser(user),
    user: { id: user.id, name: user.name, email: user.email },
  };
}
