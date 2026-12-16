import { Router } from 'express';
import { getDb, save, uid, nowIso } from '../store.js';
import { requireAuth, requireAdmin, sendMail } from '../auth.js';
import { computeLeaderboard, courseTitle, withSeats } from '../utils.js';
import { upload } from '../upload.js';

const router = Router();
const required = ['fullName', 'dob', 'gender', 'phone', 'email', 'address', 'eduQualification', 'institution', 'courseId', 'batch', 'mode'];

function validateApplication(body) {
  const errors = {};
  if (String(body.fullName || '').trim().length < 3) errors.fullName = 'Enter your full name.';
  if (!body.dob) errors.dob = 'Select your date of birth.';
  else {
    const age = (Date.now() - new Date(body.dob).getTime()) / (365.25 * 24 * 3600 * 1000);
    if (Number.isNaN(age) || age < 15) errors.dob = 'You must be at least 15 years old.';
    if (age > 100) errors.dob = 'Check the date of birth.';
  }
  if (!['Male', 'Female', 'Other'].includes(body.gender)) errors.gender = 'Select a gender.';
  if (String(body.phone || '').replace(/\D/g, '').length < 7) errors.phone = 'Enter a valid phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(body.email || ''))) errors.email = 'Enter a valid email address.';
  if (String(body.address || '').trim().length < 10) errors.address = 'Enter your full address.';
  if (String(body.eduQualification || '').trim().length < 2) errors.eduQualification = 'Select your highest qualification.';
  if (String(body.institution || '').trim().length < 2) errors.institution = 'Enter the name of your institution.';
  if (!body.courseId) errors.courseId = 'Choose a course.';
  if (!body.batch) errors.batch = 'Choose a preferred batch.';
  if (!['Online', 'Offline', 'Hybrid'].includes(body.mode)) errors.mode = 'Choose a study mode.';
  if (!(body.declaration === true || body.declaration === 'true')) errors.declaration = 'Please accept the declaration.';
  for (const key of required) if (!body[key] && !errors[key]) errors[key] = 'This field is required.';
  return errors;
}

router.get('/dashboard', requireAuth, (req, res) => {
  const db = getDb();
  const user = req.user;
  const courseMap = new Map(db.courses.map((c) => [c.id, c]));
  const enrolled = (user.enrolledCourses || []).map((e) => {
    const course = courseMap.get(e.courseId);
    return {
      courseId: e.courseId,
      title: course?.title || 'Course removed',
      slug: course?.slug || '',
      category: course?.category || '',
      instructor: course?.instructor || '',
      image: course?.image || '',
      duration: course?.duration || '',
      mode: course?.mode || '',
      progress: e.progress || 0,
      attendance: e.attendance || 0,
      enrolledAt: e.enrolledAt,
    };
  });
  const applications = db.applications
    .filter((a) => a.userId === user.id)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map((a) => ({ ...a, course: courseTitle(db, a.courseId) }));
  const notifications = [
    ...db.notifications.filter((n) => n.userId === user.id),
    ...db.notifications.filter((n) => n.userId === 'all'),
  ]
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 12);
  const marks = (user.marks || []).map((m) => ({ ...m, course: courseTitle(db, m.courseId) }));
  const certificates = (user.certificates || []).map((c) => ({ ...c, course: courseTitle(db, c.courseId) }));
  const attendanceAverage = enrolled.length
    ? Math.round(enrolled.reduce((sum, e) => sum + Number(e.attendance || 0), 0) / enrolled.length)
    : 0;
  const leaderboard = computeLeaderboard(db);
  const me = leaderboard.find((r) => r.id === user.id);
  const unreadCount = notifications.filter((n) => !n.read).length;

  res.json({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      photo: user.photo,
      registerNumber: user.registerNumber,
      dob: user.dob,
      gender: user.gender,
      address: user.address,
      eduQualification: user.eduQualification,
      institution: user.institution,
      bio: user.bio,
      createdAt: user.createdAt,
    },
    enrolled,
    applications,
    notifications,
    unreadCount,
    marks,
    certificates,
    attendanceAverage,
    badges: user.badges || [],
    rank: me?.rank || null,
    totalScore: me?.total || 0,
    topStudents: leaderboard.slice(0, 5),
    availableCourses: db.courses.filter((c) => c.published !== false).map((c) => ({ id: c.id, title: c.title, fees: c.fees, duration: c.duration })),
    stats: {
      enrolled: enrolled.length,
      certificates: certificates.length,
      applications: applications.length,
      avgProgress: enrolled.length ? Math.round(enrolled.reduce((s, e) => s + e.progress, 0) / enrolled.length) : 0,
    },
  });
});

router.put('/profile', requireAuth, (req, res) => {
  const db = getDb();
  const user = db.users.find((u) => u.id === req.user.id);
  const allowed = ['name', 'phone', 'photo', 'dob', 'gender', 'address', 'eduQualification', 'institution', 'bio'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) user[key] = String(req.body[key]).slice(0, 500);
  }
  if (req.body.name !== undefined && String(req.body.name).trim().length < 3) {
    return res.status(400).json({ error: 'Name must be at least 3 characters.' });
  }
  save();
  res.json({ ok: true, user: { ...user, passwordHash: undefined } });
});

router.get('/applications', requireAuth, (req, res) => {
  const db = getDb();
  const list = db.applications
    .filter((a) => a.userId === req.user.id)
    .map((a) => ({ ...a, course: courseTitle(db, a.courseId), courseData: withSeats(db.courses.find((c) => c.id === a.courseId) || {}) }));
  res.json({ applications: list });
});

router.post('/applications', requireAuth, upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'document', maxCount: 1 }]), (req, res) => {
  const db = getDb();
  const body = req.body || {};
  const errors = validateApplication(body);
  if (Object.keys(errors).length) return res.status(400).json({ errors, error: 'Some details need attention. Check the highlighted fields.' });

  const course = db.courses.find((c) => c.id === body.courseId && c.published !== false);
  if (!course) return res.status(400).json({ errors: { courseId: 'This course is not available.' }, error: 'This course is not available.' });
  if (course.seats - course.seatsFilled <= 0) {
    return res.status(400).json({ errors: { courseId: 'No seats are left in this course. Please choose another course.' }, error: 'No seats are left in this course.' });
  }
  const duplicate = db.applications.find(
    (a) => a.userId === req.user.id && a.courseId === body.courseId && ['Pending', 'Approved'].includes(a.status)
  );
  if (duplicate) {
    return res.status(400).json({
      errors: { courseId: `You already have an application (${duplicate.applicationId}) for this course.` },
      error: `You already have an application (${duplicate.applicationId}) for this course. Choose another course.`,
    });
  }

  const seq = 1040 + db.applications.length + 1;
  const applicationId = `NVA-${new Date().getFullYear()}-${seq}`;
  const photo = req.files?.photo?.[0] ? `/uploads/${req.files.photo[0].filename}` : '';
  const document = req.files?.document?.[0] ? `/uploads/${req.files.document[0].filename}` : '';

  const application = {
    id: uid('app'),
    applicationId,
    userId: req.user.id,
    courseId: body.courseId,
    fullName: String(body.fullName).trim(),
    dob: body.dob,
    gender: body.gender,
    phone: String(body.phone).trim(),
    email: String(body.email).trim(),
    address: String(body.address).trim(),
    eduQualification: String(body.eduQualification).trim(),
    institution: String(body.institution).trim(),
    batch: body.batch,
    mode: body.mode,
    photo,
    document,
    declaration: true,
    status: 'Pending',
    remarks: '',
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  db.applications.unshift(application);
  db.notifications.unshift({
    id: uid('ntf'),
    userId: req.user.id,
    title: 'Application received',
    body: `We received your application ${applicationId} for ${course.title}. You can track it in your dashboard.`,
    createdAt: nowIso(),
    read: false,
  });
  db.activities.unshift({
    id: uid('act'),
    actor: req.user.name,
    action: 'Submitted application',
    target: applicationId,
    at: nowIso(),
  });
  save();
  sendMail({
    to: application.email,
    subject: `Application received — ${applicationId}`,
    template: 'application',
    body: `Hello ${application.fullName},\n\nThank you for applying to ${course.title}.\n\nApplication ID: ${applicationId}\nCourse: ${course.title}\nBatch: ${application.batch}\nMode: ${application.mode}\nStatus: Pending review\n\nYou can track the status in your student dashboard.\n\n— Nova Admissions`,
  });
  res.status(201).json({ ok: true, application, message: 'Application submitted. A confirmation email has been sent.' });
});

router.post('/notifications/read-all', requireAuth, (req, res) => {
  const db = getDb();
  db.notifications.forEach((n) => {
    if (n.userId === req.user.id || n.userId === 'all') n.read = true;
  });
  save();
  res.json({ ok: true });
});

router.get('/certificates/:id', requireAuth, (req, res) => {
  const db = getDb();
  const cert = (req.user.certificates || []).find((c) => c.id === req.params.id);
  if (!cert) return res.status(404).send('Certificate not found.');
  const course = db.courses.find((c) => c.id === cert.courseId);
  const issued = new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  res.type('html').send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${cert.title}</title>
<style>
 body{font-family:Georgia,serif;background:#f4f6fb;margin:0;padding:32px;color:#111a42}
 .sheet{max-width:900px;margin:0 auto;background:#fff;border:12px solid #1b2a6b;padding:56px;position:relative}
 .eyebrow{letter-spacing:.35em;text-transform:uppercase;font-size:12px;color:#b45309;text-align:center}
 h1{font-size:40px;text-align:center;margin:12px 0 4px}
 h2{font-size:26px;text-align:center;color:#1b2a6b;margin:24px 0 8px}
 p{text-align:center;line-height:1.7;font-size:16px}
 .name{font-size:30px;font-family:Georgia,serif;text-align:center;border-bottom:2px solid #ffb703;display:inline-block;padding:0 24px 6px;margin:8px auto 20px}
 .grid{display:flex;justify-content:space-between;margin-top:48px;font-size:13px;color:#64748b}
 .seal{width:96px;height:96px;border-radius:50%;border:3px solid #ffb703;display:grid;place-items:center;margin:28px auto 0;font-weight:bold;color:#b45309;font-size:12px;text-align:center}
 @media print{body{background:#fff;padding:0}.sheet{border-width:8px}}
</style></head>
<body><div class="sheet">
 <div class="eyebrow">Nova Institute of Technology</div>
 <h1>Certificate</h1>
 <p>This certifies that</p>
 <div style="text-align:center"><div class="name">${req.user.name}</div></div>
 <p>Register number ${req.user.registerNumber || '—'}<br/>has successfully completed the programme</p>
 <h2>${course?.title || cert.title}</h2>
 <p>with grade <strong>${cert.grade}</strong>, awarded on ${issued}.</p>
 <div class="seal">NOVA<br/>VERIFIED</div>
 <div class="grid"><span>Certificate ID: ${cert.id}</span><span>Registrar: Dr. Vikram Rao</span></div>
</div>
<script>if(location.search.includes('print'))window.print()</script>
</body></html>`);
});

export default router;
