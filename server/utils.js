import { getDb } from './store.js';

export function courseTitle(db, courseId) {
  return db.courses.find((c) => c.id === courseId)?.title || 'Course removed';
}

export function withSeats(course) {
  return { ...course, seatsAvailable: Math.max(0, course.seats - course.seatsFilled) };
}

/**
 * Ranked student list. Filters: courseId, month period, name search.
 */
export function computeLeaderboard(db, { courseId, period, q } = {}) {
  const students = db.users.filter((u) => u.role === 'student' && u.active !== false);
  const rows = students
    .map((u) => {
      let scores = Array.isArray(u.scores) ? u.scores : [];
      if (courseId) scores = scores.filter((s) => s.courseId === courseId);
      if (period) scores = scores.filter((s) => s.month === period);
      const total = scores.reduce((sum, s) => sum + Number(s.score || 0), 0);
      const courseIds = [...new Set(scores.map((s) => s.courseId))];
      return {
        id: u.id,
        name: u.name,
        photo: u.photo || '',
        registerNumber: u.registerNumber || '',
        email: u.email,
        courseId: courseIds[0] || u.enrolledCourses?.[0]?.courseId || '',
        courseTitles: courseIds.map((id) => courseTitle(db, id)),
        course: courseIds.map((id) => courseTitle(db, id)).join(', ') || courseTitle(db, u.enrolledCourses?.[0]?.courseId) || '—',
        total,
        badges: u.badges || [],
        featured: Boolean(u.featured),
        months: [...new Set(scores.map((s) => s.month))].sort().reverse(),
      };
    })
    .filter((r) => r.total > 0 && (!courseId || r.courseId === courseId || r.courseTitles.length > 0))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const filtered = q ? rows.filter((r) => fuzzyIncludes(r.name, q) || fuzzyIncludes(r.registerNumber, q)) : rows;
  return filtered.map((r) => ({ ...r, rank: rows.indexOf(r) + 1 }));
}

export function leaderboardFilters(db) {
  const periods = [...new Set(db.users.flatMap((u) => (u.scores || []).map((s) => s.month)).filter(Boolean))]
    .sort()
    .reverse();
  return {
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
    periods,
  };
}

export function levenshtein(a = '', b = '') {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  const m = s.length;
  const n = t.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    const row = [i];
    for (let j = 1; j <= n; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = row;
  }
  return prev[n];
}

export function fuzzyIncludes(text = '', query = '') {
  const haystack = String(text).toLowerCase();
  const needle = String(query).toLowerCase().trim();
  if (!needle) return true;
  if (haystack.includes(needle)) return true;
  const words = haystack.split(/[^a-z0-9]+/).filter(Boolean);
  const terms = needle.split(/[^a-z0-9]+/).filter(Boolean);
  return terms.every((term) => {
    if (term.length < 3) return words.some((w) => w.startsWith(term));
    return words.some((w) => w.startsWith(term[0]) && levenshtein(w, term) <= 2) || haystack.includes(term);
  });
}

export function searchAll(db, query) {
  const q = (query || '').trim();
  if (!q) return { courses: [], faculty: [], gallery: [], announcements: [], total: 0 };
  const courses = db.courses
    .filter((c) => c.published !== false)
    .filter((c) => fuzzyIncludes(`${c.title} ${c.category} ${c.summary} ${c.instructor} ${c.level}`, q))
    .slice(0, 8)
    .map((c) => ({ id: c.id, slug: c.slug, title: c.title, subtitle: `${c.category} · ${c.duration}`, image: c.image, href: `/courses/${c.slug}` }));
  const faculty = db.faculty
    .filter((f) => f.published !== false)
    .filter((f) => fuzzyIncludes(`${f.name} ${f.department} ${f.designation} ${(f.subjects || []).join(' ')}`, q))
    .slice(0, 8)
    .map((f) => ({ id: f.id, title: f.name, subtitle: `${f.designation} · ${f.department}`, image: f.photo, href: `/faculty?profile=${f.id}` }));
  const gallery = db.gallery
    .filter((g) => fuzzyIncludes(`${g.title} ${g.category}`, q))
    .slice(0, 8)
    .map((g) => ({ id: g.id, title: g.title, subtitle: `${g.category} · ${g.type}`, image: g.type === 'video' ? g.thumbnail : g.url, href: `/gallery?item=${g.id}` }));
  const announcements = db.announcements
    .filter((a) => a.published !== false)
    .filter((a) => fuzzyIncludes(`${a.title} ${a.body}`, q))
    .slice(0, 8)
    .map((a) => ({ id: a.id, title: a.title, subtitle: a.date, href: `/#announcements` }));
  return {
    courses,
    faculty,
    gallery,
    announcements,
    total: courses.length + faculty.length + gallery.length + announcements.length,
  };
}

export function csvEscape(value) {
  const text = value == null ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows) {
  return rows.map((row) => row.map(csvEscape).join(',')).join('\n');
}

export function monthKey(dateLike) {
  return String(dateLike || '').slice(0, 7);
}

export function buildStats(db) {
  const students = db.users.filter((u) => u.role === 'student');
  const pending = db.applications.filter((a) => a.status === 'Pending');
  const unread = db.messages.filter((m) => !m.read);
  const months = [];
  const base = new Date('2026-12-01T00:00:00Z');
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setUTCMonth(base.getUTCMonth() - i);
    months.push(d.toISOString().slice(0, 7));
  }
  const enrollmentsByMonth = months.map((m) => ({
    month: m,
    applications: db.applications.filter((a) => monthKey(a.createdAt) === m).length,
    approved: db.applications.filter((a) => monthKey(a.createdAt) === m && a.status === 'Approved').length,
  }));
  const enrollmentsByCourse = db.courses
    .map((c) => ({
      id: c.id,
      title: c.title,
      students: db.users.filter((u) => (u.enrolledCourses || []).some((e) => e.courseId === c.id)).length,
      applications: db.applications.filter((a) => a.courseId === c.id).length,
    }))
    .sort((a, b) => b.applications - a.applications);
  return {
    totals: {
      students: students.length,
      activeStudents: students.filter((s) => s.active !== false).length,
      courses: db.courses.length,
      publishedCourses: db.courses.filter((c) => c.published !== false).length,
      faculty: db.faculty.length,
      pendingApplications: pending.length,
      applications: db.applications.length,
      unreadMessages: unread.length,
      messages: db.messages.length,
      approvedApplications: db.applications.filter((a) => a.status === 'Approved').length,
    },
    enrollmentsByMonth,
    enrollmentsByCourse,
    recentApplications: [...db.applications]
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 5)
      .map((a) => ({ ...a, course: courseTitle(db, a.courseId) })),
    recentMessages: [...db.messages].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 4),
    activities: db.activities.slice(0, 8),
  };
}
