import { Router } from 'express';
import { getDb, save, uid, nowIso, logActivity } from '../store.js';
import { requireAdmin, hashPassword, publicUser, sendMail } from '../auth.js';
import { buildStats, computeLeaderboard, leaderboardFilters, courseTitle, withSeats, toCsv } from '../utils.js';
import { upload } from '../upload.js';

const router = Router();
router.use(requireAdmin);

function find(collection, id) {
  return getDb()[collection].find((row) => row.id === id);
}

function stamp(row, isNew = false) {
  const now = nowIso();
  return { ...row, ...(isNew ? { createdAt: now } : {}), updatedAt: now };
}

/* ----------------------------- dashboard ----------------------------- */
router.get('/stats', (req, res) => {
  res.json(buildStats(getDb()));
});

router.get('/activity', (req, res) => {
  res.json({ activities: getDb().activities });
});

/* ------------------------------- CRUD -------------------------------- */
const simpleCollections = {
  courses: '/admin/courses',
  faculty: '/admin/faculty',
  gallery: '/admin/gallery',
  slides: '/admin/slides',
  testimonials: '/admin/testimonials',
  announcements: '/admin/announcements',
};

function registerCrud(name) {
  const label = name.slice(0, -1);

  router.get(`/${name}`, (req, res) => {
    const rows = getDb()[name];
    res.json({ [name]: name === 'courses' ? rows.map(withSeats) : rows });
  });

  router.post(`/${name}`, (req, res) => {
    const db = getDb();
    if (name === 'courses') {
      const slug = String(req.body.slug || req.body.title || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      if (!slug) return res.status(400).json({ error: 'A title is required.' });
      if (db.courses.some((c) => c.slug === slug)) return res.status(400).json({ error: 'A course with this slug already exists.' });
      req.body.slug = slug;
    }
    const row = stamp({ id: uid(label.slice(0, 3)), ...req.body }, true);
    db[name].unshift(row);
    save();
    logActivity(req.user.name, `Created ${label}`, row.title || row.name || row.id);
    res.status(201).json({ [label]: row });
  });

  router.put(`/${name}/:id`, (req, res) => {
    const db = getDb();
    const index = db[name].findIndex((row) => row.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Record not found.' });
    const current = db[name][index];
    const updated = stamp({ ...current, ...req.body, id: current.id });
    if (name === 'courses' && req.body.title) {
      updated.slug = String(req.body.slug || req.body.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    db[name][index] = updated;
    save();
    logActivity(req.user.name, `Updated ${label}`, updated.title || updated.name || updated.id);
    res.json({ [label]: name === 'courses' ? withSeats(updated) : updated });
  });

  router.delete(`/${name}/:id`, (req, res) => {
    const db = getDb();
    const row = db[name].find((item) => item.id === req.params.id);
    if (!row) return res.status(404).json({ error: 'Record not found.' });
    db[name] = db[name].filter((item) => item.id !== req.params.id);
    save();
    logActivity(req.user.name, `Deleted ${label}`, row.title || row.name || row.id);
    res.json({ ok: true });
  });
}

Object.keys(simpleCollections).forEach(registerCrud);

/* --------------------------- applications ---------------------------- */
router.get('/applications', (req, res) => {
  const db = getDb();
  const { status, courseId, q } = req.query;
  let list = [...db.applications].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  if (status && status !== 'All') list = list.filter((a) => a.status === status);
  if (courseId && courseId !== 'All') list = list.filter((a) => a.courseId === courseId);
  if (q) {
    const needle = String(q).toLowerCase();
    list = list.filter((a) => `${a.fullName} ${a.email} ${a.applicationId}`.toLowerCase().includes(needle));
  }
  res.json({
    applications: list.map((a) => ({ ...a, course: courseTitle(db, a.courseId) })),
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
  });
});

router.put('/applications/:id/status', (req, res) => {
  const db = getDb();
  const app = db.applications.find((a) => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found.' });
  const { status, remarks = '' } = req.body || {};
  if (!['Pending', 'Approved', 'Rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const previous = app.status;
  const course = db.courses.find((c) => c.id === app.courseId);
  if (status === 'Approved' && previous !== 'Approved') {
    if (course && course.seats - course.seatsFilled <= 0) return res.status(400).json({ error: 'No seats are left in this course.' });
    if (course) course.seatsFilled += 1;
    const student = db.users.find((u) => u.id === app.userId);
    if (student) {
      student.enrolledCourses = student.enrolledCourses || [];
      if (!student.enrolledCourses.some((e) => e.courseId === app.courseId)) {
        student.enrolledCourses.push({ courseId: app.courseId, enrolledAt: nowIso().slice(0, 10), progress: 0, attendance: 100 });
      }
    }
  }
  if (previous === 'Approved' && status !== 'Approved' && course) {
    course.seatsFilled = Math.max(0, course.seatsFilled - 1);
    const student = db.users.find((u) => u.id === app.userId);
    if (student) student.enrolledCourses = (student.enrolledCourses || []).filter((e) => e.courseId !== app.courseId);
  }
  app.status = status;
  app.remarks = String(remarks).slice(0, 500);
  app.updatedAt = nowIso();

  db.notifications.unshift({
    id: uid('ntf'),
    userId: app.userId,
    title: `Application ${status.toLowerCase()}`,
    body: `Your application ${app.applicationId} for ${course?.title || 'your course'} is now ${status}.${app.remarks ? ` Remark: ${app.remarks}` : ''}`,
    createdAt: nowIso(),
    read: false,
  });
  save();
  logActivity(req.user.name, `Set application ${status}`, app.applicationId);
  sendMail({
    to: app.email,
    subject: `Application ${status} — ${app.applicationId}`,
    template: 'application-status',
    body: `Hello ${app.fullName},\n\nYour application ${app.applicationId} for ${course?.title || 'your course'} is now ${status}.${app.remarks ? `\n\nRemark: ${app.remarks}` : ''}\n\n— Nova Admissions`,
  });
  res.json({ ok: true, application: { ...app, course: course?.title } });
});

router.get('/applications/export', (req, res) => {
  const db = getDb();
  const rows = [
    ['Application ID', 'Student', 'Email', 'Phone', 'Course', 'Batch', 'Mode', 'Qualification', 'Status', 'Remarks', 'Created'],
    ...db.applications.map((a) => [
      a.applicationId,
      a.fullName,
      a.email,
      a.phone,
      courseTitle(db, a.courseId),
      a.batch,
      a.mode,
      a.eduQualification,
      a.status,
      a.remarks,
      String(a.createdAt).slice(0, 10),
    ]),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="nova-applications.csv"');
  res.send(toCsv(rows));
});

/* ----------------------------- students ------------------------------ */
router.get('/students', (req, res) => {
  const db = getDb();
  const { q, status } = req.query;
  let list = db.users.filter((u) => u.role === 'student');
  if (status === 'active') list = list.filter((s) => s.active !== false);
  if (status === 'inactive') list = list.filter((s) => s.active === false);
  if (q) {
    const needle = String(q).toLowerCase();
    list = list.filter((s) => `${s.name} ${s.email} ${s.registerNumber}`.toLowerCase().includes(needle));
  }
  res.json({
    students: list.map((s) => ({
      ...publicUser(s),
      courseCount: (s.enrolledCourses || []).length,
      applications: db.applications.filter((a) => a.userId === s.id).length,
      courses: (s.enrolledCourses || []).map((e) => ({ ...e, title: courseTitle(db, e.courseId) })),
      scoreTotal: (s.scores || []).reduce((sum, x) => sum + Number(x.score || 0), 0),
    })),
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
  });
});

router.get('/students/:id', (req, res) => {
  const db = getDb();
  const student = db.users.find((u) => u.id === req.params.id && u.role === 'student');
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json({
    student: publicUser(student),
    applications: db.applications.filter((a) => a.userId === student.id).map((a) => ({ ...a, course: courseTitle(db, a.courseId) })),
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
  });
});

router.put('/students/:id', (req, res) => {
  const db = getDb();
  const student = db.users.find((u) => u.id === req.params.id && u.role === 'student');
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  const allowed = ['name', 'email', 'phone', 'registerNumber', 'address', 'eduQualification', 'institution', 'active', 'featured', 'badges'];
  for (const key of allowed) if (req.body[key] !== undefined) student[key] = req.body[key];
  save();
  logActivity(req.user.name, 'Updated student', student.name);
  res.json({ student: publicUser(student) });
});

router.put('/students/:id/academics', (req, res) => {
  const db = getDb();
  const student = db.users.find((u) => u.id === req.params.id && u.role === 'student');
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  if (Array.isArray(req.body.marks)) {
    student.marks = req.body.marks
      .filter((m) => m.exam && m.courseId)
      .map((m) => ({
        id: m.id || uid('mrk'),
        courseId: m.courseId,
        exam: m.exam,
        score: Math.max(0, Math.min(Number(m.score) || 0, Number(m.total) || 100)),
        total: Number(m.total) || 100,
        month: m.month || nowIso().slice(0, 7),
      }));
  }
  if (Array.isArray(req.body.attendance)) {
    req.body.attendance.forEach((a) => {
      const enrolled = (student.enrolledCourses || []).find((e) => e.courseId === a.courseId);
      if (enrolled) enrolled.attendance = Math.max(0, Math.min(100, Number(a.value) || 0));
    });
  }
  if (Array.isArray(req.body.progress)) {
    req.body.progress.forEach((p) => {
      const enrolled = (student.enrolledCourses || []).find((e) => e.courseId === p.courseId);
      if (enrolled) enrolled.progress = Math.max(0, Math.min(100, Number(p.value) || 0));
    });
  }
  if (Array.isArray(req.body.scores)) {
    student.scores = req.body.scores
      .filter((s) => s.courseId)
      .map((s) => ({ courseId: s.courseId, score: Math.max(0, Math.min(100, Number(s.score) || 0)), month: s.month || nowIso().slice(0, 7), assignment: s.assignment || 'Assessment' }));
  }
  save();
  logActivity(req.user.name, 'Updated academics', student.name);
  res.json({ ok: true, student: publicUser(student) });
});

router.post('/students/:id/certificates', (req, res) => {
  const db = getDb();
  const student = db.users.find((u) => u.id === req.params.id && u.role === 'student');
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  const { courseId, title = 'Certificate of Completion', grade = 'Merit' } = req.body || {};
  if (!courseId) return res.status(400).json({ error: 'Choose a course.' });
  const cert = { id: uid('cert'), courseId, title, grade, issuedAt: nowIso().slice(0, 10) };
  student.certificates = [...(student.certificates || []), cert];
  db.notifications.unshift({
    id: uid('ntf'),
    userId: student.id,
    title: 'New certificate issued',
    body: `Your certificate for ${courseTitle(db, courseId)} is ready to download.`,
    createdAt: nowIso(),
    read: false,
  });
  save();
  logActivity(req.user.name, 'Issued certificate', `${student.name} · ${courseTitle(db, courseId)}`);
  sendMail({
    to: student.email,
    subject: 'Your Nova certificate is ready',
    template: 'certificate',
    body: `Hello ${student.name},\n\nYour certificate for ${courseTitle(db, courseId)} (${grade}) is available in your dashboard.\n\n— Nova Registry`,
  });
  res.status(201).json({ certificate: cert });
});

router.delete('/students/:id/certificates/:certId', (req, res) => {
  const student = getDb().users.find((u) => u.id === req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  student.certificates = (student.certificates || []).filter((c) => c.id !== req.params.certId);
  save();
  logActivity(req.user.name, 'Revoked certificate', student.name);
  res.json({ ok: true });
});

/* ---------------------------- leaderboard ---------------------------- */
router.get('/leaderboard', (req, res) => {
  const db = getDb();
  res.json({
    leaderboard: computeLeaderboard(db),
    filters: leaderboardFilters(db),
    featured: db.leaderboard.featuredIds,
    updatedAt: db.leaderboard.lastRecalculatedAt,
  });
});

router.put('/leaderboard/:userId/score', (req, res) => {
  const db = getDb();
  const student = db.users.find((u) => u.id === req.params.userId && u.role === 'student');
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  const { courseId, score, month = nowIso().slice(0, 7), assignment = 'Assessment' } = req.body || {};
  if (!courseId) return res.status(400).json({ error: 'Choose a course.' });
  student.scores = (student.scores || []).filter((s) => !(s.courseId === courseId && s.month === month && s.assignment === assignment));
  student.scores.push({ courseId, score: Math.max(0, Math.min(100, Number(score) || 0)), month, assignment });
  save();
  logActivity(req.user.name, 'Updated score', `${student.name} · ${score}`);
  res.json({ ok: true, scores: student.scores });
});

router.put('/leaderboard/:userId/badges', (req, res) => {
  const db = getDb();
  const student = db.users.find((u) => u.id === req.params.userId && u.role === 'student');
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  student.badges = Array.isArray(req.body.badges) ? req.body.badges.filter(Boolean).slice(0, 6) : [];
  save();
  logActivity(req.user.name, 'Updated badges', student.name);
  res.json({ ok: true, badges: student.badges });
});

router.post('/leaderboard/recalculate', (req, res) => {
  const db = getDb();
  const ranked = computeLeaderboard(db);
  db.leaderboard.lastRecalculatedAt = nowIso();
  save();
  logActivity(req.user.name, 'Recalculated leaderboard', `${ranked.length} students`);
  res.json({ ok: true, leaderboard: ranked, updatedAt: db.leaderboard.lastRecalculatedAt });
});

router.put('/leaderboard/featured', (req, res) => {
  const db = getDb();
  const ids = Array.isArray(req.body.ids) ? req.body.ids.slice(0, 3) : [];
  db.leaderboard.featuredIds = ids;
  db.users.forEach((u) => {
    if (u.role === 'student') u.featured = ids.includes(u.id);
  });
  save();
  logActivity(req.user.name, 'Updated featured students', `${ids.length} selected`);
  res.json({ ok: true, featured: ids });
});

/* ----------------------------- messages ------------------------------ */
router.get('/messages', (req, res) => {
  const db = getDb();
  const list = [...db.messages].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  res.json({ messages: list, unread: list.filter((m) => !m.read).length });
});

router.put('/messages/:id/read', (req, res) => {
  const db = getDb();
  const message = db.messages.find((m) => m.id === req.params.id);
  if (!message) return res.status(404).json({ error: 'Message not found.' });
  message.read = req.body?.read !== undefined ? Boolean(req.body.read) : true;
  save();
  res.json({ ok: true, message });
});

router.post('/messages/:id/reply', (req, res) => {
  const db = getDb();
  const message = db.messages.find((m) => m.id === req.params.id);
  if (!message) return res.status(404).json({ error: 'Message not found.' });
  const reply = String(req.body?.reply || '').trim();
  if (reply.length < 5) return res.status(400).json({ error: 'Write a reply first.' });
  message.reply = reply;
  message.replied = true;
  message.read = true;
  save();
  sendMail({
    to: message.email,
    subject: `Re: ${message.subject}`,
    template: 'contact-reply',
    body: `Hello ${message.name},\n\n${reply}\n\n— Nova Institute Admissions`,
  });
  logActivity(req.user.name, 'Replied to message', message.name);
  res.json({ ok: true, message });
});

router.delete('/messages/:id', (req, res) => {
  const db = getDb();
  const message = db.messages.find((m) => m.id === req.params.id);
  if (!message) return res.status(404).json({ error: 'Message not found.' });
  db.messages = db.messages.filter((m) => m.id !== req.params.id);
  save();
  logActivity(req.user.name, 'Deleted message', message.name);
  res.json({ ok: true });
});

/* --------------------------- notifications --------------------------- */
router.get('/notifications', (req, res) => {
  const db = getDb();
  res.json({
    notifications: [...db.notifications].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
  });
});

router.post('/notifications', (req, res) => {
  const db = getDb();
  const { title = '', body = '', audience = 'all' } = req.body || {};
  if (String(title).trim().length < 3) return res.status(400).json({ error: 'Add a title.' });
  if (String(body).trim().length < 5) return res.status(400).json({ error: 'Add a message.' });
  const targets = audience === 'all'
    ? ['all']
    : db.users.filter((u) => u.role === 'student' && (u.enrolledCourses || []).some((e) => e.courseId === audience)).map((u) => u.id);
  if (!targets.length) return res.status(400).json({ error: 'No students are enrolled in this course.' });
  const created = targets.map((userId) => ({
    id: uid('ntf'),
    userId,
    title: String(title).trim(),
    body: String(body).trim(),
    createdAt: nowIso(),
    read: false,
    audience,
  }));
  db.notifications.unshift(...created);
  save();
  logActivity(req.user.name, 'Sent notification', audience === 'all' ? 'All students' : courseTitle(db, audience));
  res.status(201).json({ ok: true, sent: created.length });
});

/* ------------------------------- users ------------------------------- */
router.get('/users', (req, res) => {
  const db = getDb();
  res.json({
    users: db.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      title: u.title || '',
      active: u.active !== false,
      createdAt: u.createdAt,
    })),
  });
});

router.post('/users', (req, res) => {
  const db = getDb();
  const { name = '', email = '', password = '', title = '' } = req.body || {};
  if (String(name).trim().length < 3) return res.status(400).json({ error: 'Enter a name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  if (String(password).length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  if (db.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) return res.status(400).json({ error: 'This email is already used.' });
  const user = {
    id: uid('usr'),
    role: 'admin',
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    title: String(title).trim(),
    passwordHash: hashPassword(password),
    active: true,
    photo: '',
    createdAt: nowIso().slice(0, 10),
  };
  db.users.push(user);
  save();
  logActivity(req.user.name, 'Created admin user', user.email);
  res.status(201).json({ user: publicUser(user) });
});

router.put('/users/:id', (req, res) => {
  const db = getDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  if (user.id === req.user.id && req.body.active === false) return res.status(400).json({ error: 'You cannot deactivate your own account.' });
  if (req.body.name !== undefined) user.name = String(req.body.name);
  if (req.body.title !== undefined) user.title = String(req.body.title);
  if (req.body.active !== undefined) user.active = Boolean(req.body.active);
  save();
  logActivity(req.user.name, 'Updated user', user.email);
  res.json({ user: publicUser(user) });
});

router.put('/users/:id/password', (req, res) => {
  const db = getDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const password = String(req.body?.password || '');
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  user.passwordHash = hashPassword(password);
  save();
  logActivity(req.user.name, 'Reset password', user.email);
  res.json({ ok: true });
});

/* ----------------------------- settings ------------------------------ */
router.get('/settings', (req, res) => {
  res.json({ settings: getDb().settings, intro: getDb().intro, about: getDb().about });
});

router.put('/settings', (req, res) => {
  const db = getDb();
  db.settings = { ...db.settings, ...req.body, social: { ...db.settings.social, ...(req.body.social || {}) } };
  save();
  logActivity(req.user.name, 'Updated site settings', '');
  res.json({ settings: db.settings });
});

router.put('/intro', (req, res) => {
  const db = getDb();
  db.intro = { ...db.intro, ...req.body };
  save();
  logActivity(req.user.name, 'Updated home intro', '');
  res.json({ intro: db.intro });
});

router.put('/about', (req, res) => {
  const db = getDb();
  db.about = { ...db.about, ...req.body };
  save();
  logActivity(req.user.name, 'Updated About page', '');
  res.json({ about: db.about });
});

/* ------------------------------ upload ------------------------------- */
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file received.' });
  res.status(201).json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname });
});

export default router;
