import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { getDb, save, logActivity } from '../store.js';
import { hashPassword, verifyPassword, signToken, setAuthCookie, clearAuthCookie, publicUser, requireAuth, sendMail } from '../auth.js';

const router = Router();

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function makeRegisterNumber(db) {
  const year = new Date().getFullYear();
  const count = db.users.filter((u) => u.role === 'student').length + 1;
  return `NIT${year}ST${String(count).padStart(3, '0')}`;
}

router.post('/signup', (req, res) => {
  const db = getDb();
  const { name = '', email = '', password = '', phone = '' } = req.body || {};
  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const errors = {};
  if (cleanName.length < 3) errors.name = 'Enter your full name (at least 3 characters).';
  if (!emailRe.test(cleanEmail)) errors.email = 'Enter a valid email address.';
  if (String(password).length < 8) errors.password = 'Password must be at least 8 characters.';
  if (phone && String(phone).replace(/\D/g, '').length < 7) errors.phone = 'Enter a valid phone number.';
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) errors.email = 'This email is already registered. Try logging in.';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const user = {
    id: `usr_${Date.now().toString(36)}`,
    role: 'student',
    name: cleanName,
    email: cleanEmail,
    phone: String(phone).trim(),
    passwordHash: hashPassword(String(password)),
    photo: '',
    registerNumber: makeRegisterNumber(db),
    dob: '',
    gender: '',
    address: '',
    eduQualification: '',
    institution: '',
    bio: '',
    active: true,
    enrolledCourses: [],
    scores: [],
    badges: [],
    marks: [],
    certificates: [],
    featured: false,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  db.users.push(user);
  save();
  logActivity('System', 'New student signed up', user.email);
  sendMail({
    to: user.email,
    subject: 'Welcome to Nova Institute',
    template: 'welcome',
    body: `Hello ${user.name},\n\nYour Nova Institute student account is ready.\nRegister number: ${user.registerNumber}\n\nYou can now apply for a course and track your progress in your dashboard.\n\n— Nova Admissions`,
  });
  setAuthCookie(res, signToken(user));
  res.status(201).json({ user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const db = getDb();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Email or password is not correct.' });
  }
  if (user.active === false) return res.status(403).json({ error: 'This account is deactivated. Contact the institute office.' });
  setAuthCookie(res, signToken(user));
  res.json({ user: publicUser(user) });
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post('/forgot-password', (req, res) => {
  const db = getDb();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user) {
    return res.status(404).json({ error: 'No account uses this email address.' });
  }
  const token = randomBytes(24).toString('hex');
  db.passwordResets = (db.passwordResets || []).filter((r) => r.userId !== user.id);
  db.passwordResets.push({ token, userId: user.id, expiresAt: Date.now() + 30 * 60 * 1000 });
  save();
  const link = `/reset-password?token=${token}`;
  const mail = sendMail({
    to: user.email,
    subject: 'Reset your Nova password',
    template: 'password-reset',
    body: `Hello ${user.name},\n\nUse this link to choose a new password. It expires in 30 minutes.\n\n${link}\n\nIf you did not ask for this, ignore this email.`,
  });
  res.json({
    ok: true,
    message: `A reset link was created for ${user.email}.`,
    // No SMTP server is configured in this demo, so the link is returned for testing.
    previewLink: link,
    mailId: mail.id,
  });
});

router.post('/reset-password', (req, res) => {
  const db = getDb();
  const token = String(req.body?.token || '');
  const password = String(req.body?.password || '');
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  const reset = (db.passwordResets || []).find((r) => r.token === token);
  if (!reset || reset.expiresAt < Date.now()) {
    return res.status(400).json({ error: 'This reset link is not valid or has expired.' });
  }
  const user = db.users.find((u) => u.id === reset.userId);
  if (!user) return res.status(400).json({ error: 'Account not found.' });
  user.passwordHash = hashPassword(password);
  db.passwordResets = db.passwordResets.filter((r) => r.token !== token);
  save();
  logActivity(user.name, 'Reset password', user.email);
  res.json({ ok: true, message: 'Password updated. You can log in now.' });
});

export default router;
