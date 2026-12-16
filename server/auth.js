import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, save } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const JWT_SECRET = process.env.JWT_SECRET || 'nova-institute-dev-secret-change-me';
export const COOKIE_NAME = 'nova_token';

export function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain, hashed) {
  return bcrypt.compareSync(plain, hashed);
}

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME);
}

function userFromRequest(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = getDb().users.find((u) => u.id === payload.id);
    if (!user || user.active === false) return null;
    return user;
  } catch {
    return null;
  }
}

export function attachUser(req, _res, next) {
  req.user = userFromRequest(req);
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in to continue.' });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Admin login required.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access only.' });
  next();
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
}

/**
 * Email is written to a log file and to the database instead of being sent.
 * Add SMTP credentials later and replace the body of this function.
 */
export function sendMail({ to, subject, body, template = 'general' }) {
  const db = getDb();
  const mail = { id: `mail_${Date.now()}`, to, subject, body, template, at: new Date().toISOString() };
  db.mails.unshift(mail);
  db.mails = db.mails.slice(0, 100);
  save();
  try {
    fs.appendFileSync(
      path.join(__dirname, 'data', 'mail.log'),
      `\n[${mail.at}] TO: ${to}\nSUBJECT: ${subject}\n${body}\n${'-'.repeat(60)}\n`
    );
  } catch {
    /* logging must never break a request */
  }
  return mail;
}
