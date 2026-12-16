import { Router } from 'express';
import { getDb, save, uid, nowIso, logActivity } from '../store.js';
import { sendMail } from '../auth.js';
import { withSeats, computeLeaderboard, leaderboardFilters, searchAll, courseTitle } from '../utils.js';

const router = Router();

router.get('/settings', (req, res) => {
  const { siteName, shortName, tagline, email, admissionsEmail, phone, address, hours, mapQuery, social, footerNote } = getDb().settings;
  res.json({ siteName, shortName, tagline, email, admissionsEmail, phone, address, hours, mapQuery, social, footerNote });
});

router.get('/home', (req, res) => {
  const db = getDb();
  const featured = db.courses
    .filter((c) => c.published !== false)
    .sort((a, b) => Number(b.popular) - Number(a.popular) || b.rating - a.rating)
    .slice(0, 6)
    .map(withSeats);
  const topStudents = computeLeaderboard(db).slice(0, 3);
  res.json({
    slides: db.slides.filter((s) => s.active !== false).sort((a, b) => a.order - b.order),
    intro: db.intro,
    featuredCourses: featured,
    topStudents,
    testimonials: db.testimonials,
    announcements: db.announcements.filter((a) => a.published !== false).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5),
    stats: {
      students: db.users.filter((u) => u.role === 'student').length + 4188,
      courses: db.courses.filter((c) => c.published !== false).length + 24,
      faculty: db.faculty.length + 78,
      placement: 96,
    },
    settings: db.settings,
  });
});

router.get('/courses', (req, res) => {
  const db = getDb();
  const { category, mode, minFee, maxFee, sort = 'popular', q, level } = req.query;
  let list = db.courses.filter((c) => c.published !== false);
  if (category && category !== 'All') list = list.filter((c) => c.category === category);
  if (mode && mode !== 'All') list = list.filter((c) => c.mode === mode);
  if (level && level !== 'All') list = list.filter((c) => c.level === level);
  if (minFee) list = list.filter((c) => c.fees >= Number(minFee));
  if (maxFee) list = list.filter((c) => c.fees <= Number(maxFee));
  if (q) {
    const needle = String(q).toLowerCase();
    list = list.filter((c) => `${c.title} ${c.category} ${c.summary} ${c.instructor}`.toLowerCase().includes(needle));
  }
  if (sort === 'newest') list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  else if (sort === 'fees-low') list.sort((a, b) => a.fees - b.fees);
  else if (sort === 'fees-high') list.sort((a, b) => b.fees - a.fees);
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => Number(b.popular) - Number(a.popular) || b.rating - a.rating);

  const categories = [...new Set(db.courses.map((c) => c.category))].sort();
  res.json({ courses: list.map(withSeats), categories, total: list.length });
});

router.get('/courses/:slug', (req, res) => {
  const db = getDb();
  const course = db.courses.find((c) => c.slug === req.params.slug || c.id === req.params.slug);
  if (!course || course.published === false) return res.status(404).json({ error: 'Course not found.' });
  const instructor = db.faculty.find((f) => f.id === course.instructorId) || null;
  const related = db.courses
    .filter((c) => c.id !== course.id && c.published !== false && (c.category === course.category || c.popular))
    .slice(0, 3)
    .map(withSeats);
  res.json({ course: withSeats(course), instructor, related });
});

router.get('/faculty', (req, res) => {
  const db = getDb();
  const { department } = req.query;
  let list = db.faculty.filter((f) => f.published !== false);
  if (department && department !== 'All') list = list.filter((f) => f.department === department);
  const departments = [...new Set(db.faculty.map((f) => f.department))].sort();
  res.json({ faculty: list, departments });
});

router.get('/faculty/:id', (req, res) => {
  const db = getDb();
  const member = db.faculty.find((f) => f.id === req.params.id);
  if (!member) return res.status(404).json({ error: 'Faculty member not found.' });
  const courses = db.courses.filter((c) => c.instructorId === member.id).map((c) => ({ id: c.id, slug: c.slug, title: c.title }));
  res.json({ member, courses });
});

router.get('/gallery', (req, res) => {
  const db = getDb();
  const { category } = req.query;
  let list = [...db.gallery].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  if (category && category !== 'All') list = list.filter((g) => g.category === category);
  const categories = [...new Set(db.gallery.map((g) => g.category))].sort();
  res.json({ gallery: list, categories });
});

router.get('/about', (req, res) => {
  const db = getDb();
  res.json({ about: db.about, settings: db.settings });
});

router.get('/leaderboard', (req, res) => {
  const db = getDb();
  const { courseId, period, q } = req.query;
  const rows = computeLeaderboard(db, { courseId, period, q });
  res.json({
    leaderboard: rows.slice(0, 50),
    featured: db.leaderboard.featuredIds,
    filters: leaderboardFilters(db),
    periods: leaderboardFilters(db).periods,
    updatedAt: db.leaderboard.lastRecalculatedAt,
  });
});

router.get('/search', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '');
  res.json({ query: q, ...searchAll(db, q) });
});

router.get('/announcements', (req, res) => {
  const db = getDb();
  const list = db.announcements
    .filter((a) => a.published !== false)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  res.json({ announcements: list });
});

router.post('/contact', (req, res) => {
  const db = getDb();
  const { name = '', email = '', phone = '', subject = '', message = '' } = req.body || {};
  const errors = {};
  if (String(name).trim().length < 3) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email))) errors.email = 'Enter a valid email address.';
  if (phone && String(phone).replace(/\D/g, '').length < 7) errors.phone = 'Enter a valid phone number.';
  if (String(subject).trim().length < 3) errors.subject = 'Add a short subject.';
  if (String(message).trim().length < 10) errors.message = 'Write at least 10 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const entry = {
    id: uid('msg'),
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone).trim(),
    subject: String(subject).trim(),
    message: String(message).trim(),
    read: false,
    replied: false,
    reply: '',
    createdAt: nowIso(),
  };
  db.messages.unshift(entry);
  save();
  sendMail({
    to: entry.email,
    subject: 'We received your message — Nova Institute',
    template: 'contact-ack',
    body: `Hello ${entry.name},\n\nThank you for contacting Nova Institute. Our team will reply within two working days.\n\nYour message:\n${entry.message}\n\n— Nova Institute`,
  });
  res.status(201).json({ ok: true, message: 'Your message has been sent. We will reply within two working days.', id: entry.id });
});

router.get('/courses/:id/status', (req, res) => {
  const db = getDb();
  const course = db.courses.find((c) => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found.' });
  res.json({ courseId: course.id, seatsAvailable: Math.max(0, course.seats - course.seatsFilled), title: courseTitle(db, course.id) });
});

export default router;
