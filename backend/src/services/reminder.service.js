import crypto from 'node:crypto';
import { readStore, updateStore } from '../utils/store.js';

export async function listReminders(userId = 'demo') {
  const db = await readStore();
  return db.reminders.filter((r) => r.userId === userId).sort((a,b) => new Date(a.whenAt) - new Date(b.whenAt));
}

export async function createReminder(userId, input = {}) {
  const title = String(input.title || '').trim();
  const whenAt = new Date(input.whenAt || '');
  if (!title || Number.isNaN(whenAt.getTime())) {
    throw Object.assign(new Error('Reminder title and valid date/time are required.'), { status: 400 });
  }
  const reminder = {
    id: crypto.randomUUID(), userId, title, notes: String(input.notes || ''),
    whenAt: whenAt.toISOString(), done: false, createdAt: new Date().toISOString(),
  };
  await updateStore((db) => ({ ...db, reminders: [reminder, ...db.reminders] }));
  return reminder;
}

export async function deleteReminder(userId, id) {
  await updateStore((db) => ({ ...db, reminders: db.reminders.filter((r) => !(r.userId === userId && r.id === id)) }));
}
