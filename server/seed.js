import bcrypt from 'bcryptjs';

const IMG = '/img';

const hash = (pw) => bcrypt.hashSync(pw, 10);

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */
const courses = [
  {
    id: 'crs_01',
    slug: 'full-stack-web-development',
    title: 'Full-Stack Web Development',
    category: 'Technology',
    duration: '24 weeks',
    durationWeeks: 24,
    fees: 4800,
    mode: 'Hybrid',
    seats: 60,
    seatsFilled: 47,
    instructor: 'Dr. Meera Krishnan',
    instructorId: 'fac_01',
    rating: 4.9,
    reviews: 312,
    level: 'Beginner to Advanced',
    image: `${IMG}/classroom.jpg`,
    popular: true,
    published: true,
    createdAt: '2026-08-12',
    summary:
      'Build production-ready web applications end to end. Learn JavaScript, React, Node.js, databases and deployment through studio projects reviewed by working engineers.',
    eligibility:
      'Grade 12 completion or equivalent. Basic computer literacy. No prior coding experience required — the first module starts from zero.',
    schedule: 'Mon, Wed, Fri · 9:30 AM – 12:30 PM (campus) + self-paced labs online',
    syllabus: [
      { module: 'Foundations of the Web', weeks: 4, topics: ['HTML semantics and accessibility', 'Modern CSS and responsive layout', 'Git and collaborative workflows'] },
      { module: 'JavaScript & the Browser', weeks: 5, topics: ['Language fundamentals', 'DOM and events', 'Fetch, async/await and APIs'] },
      { module: 'React Interfaces', weeks: 6, topics: ['Components and state', 'Routing and forms', 'Design systems with Tailwind CSS'] },
      { module: 'Backend with Node & Express', weeks: 5, topics: ['REST API design', 'Authentication and sessions', 'Testing and error handling'] },
      { module: 'Databases & Deployment', weeks: 4, topics: ['Relational modelling', 'Query performance', 'CI/CD and cloud hosting'] },
    ],
    faqs: [
      { q: 'Do I need my own laptop?', a: 'Yes. Any laptop with 8 GB RAM works. Loaner devices are available from the student support desk for the duration of the course.' },
      { q: 'Is there a placement guarantee?', a: 'We do not guarantee a job. Our placement cell runs mock interviews, portfolio reviews and connects graduates with 140+ hiring partners.' },
      { q: 'Can I switch from online to campus mode?', a: 'Yes, you can change mode once per term at no cost, subject to seat availability.' },
    ],
  },
  {
    id: 'crs_02',
    slug: 'data-science-machine-learning',
    title: 'Data Science & Machine Learning',
    category: 'Data & AI',
    duration: '36 weeks',
    durationWeeks: 36,
    fees: 6200,
    mode: 'Offline',
    seats: 40,
    seatsFilled: 38,
    instructor: 'Prof. Rohan Iyer',
    instructorId: 'fac_04',
    rating: 4.8,
    reviews: 264,
    level: 'Intermediate',
    image: `${IMG}/lab.jpg`,
    popular: true,
    published: true,
    createdAt: '2026-07-20',
    summary:
      'Go from spreadsheets to deployed models. Statistics, Python, feature engineering, deep learning and MLOps taught with real industry datasets.',
    eligibility: 'Grade 12 with mathematics, or a completed diploma. Comfort with basic algebra is expected.',
    schedule: 'Tue & Thu · 10:00 AM – 1:00 PM · plus Saturday lab (optional)',
    syllabus: [
      { module: 'Python for Data', weeks: 5, topics: ['NumPy and pandas', 'Data cleaning', 'Exploratory analysis'] },
      { module: 'Statistics & Probability', weeks: 6, topics: ['Descriptive statistics', 'Hypothesis testing', 'A/B experiment design'] },
      { module: 'Classical Machine Learning', weeks: 8, topics: ['Regression and trees', 'Model evaluation', 'Feature engineering'] },
      { module: 'Deep Learning', weeks: 8, topics: ['Neural networks', 'CNNs and sequence models', 'Transfer learning'] },
      { module: 'MLOps & Capstone', weeks: 9, topics: ['Model serving', 'Monitoring', 'Portfolio capstone project'] },
    ],
    faqs: [
      { q: 'Which tools will I use?', a: 'Python, pandas, scikit-learn, PyTorch, SQL and Docker. All tools are free and open source.' },
      { q: 'Is mathematics a barrier?', a: 'We run a two-week maths bridge before term starts. It is free for enrolled students.' },
    ],
  },
  {
    id: 'crs_03',
    slug: 'ui-ux-product-design',
    title: 'UI/UX Product Design',
    category: 'Design',
    duration: '16 weeks',
    durationWeeks: 16,
    fees: 3400,
    mode: 'Hybrid',
    seats: 45,
    seatsFilled: 31,
    instructor: 'Asst. Prof. Arjun Patel',
    instructorId: 'fac_02',
    rating: 4.9,
    reviews: 198,
    level: 'Beginner',
    image: `${IMG}/workshop.jpg`,
    popular: true,
    published: true,
    createdAt: '2026-09-02',
    summary:
      'Research, wireframe and test digital products people actually enjoy using. Build a portfolio of three end-to-end case studies with critique from practising designers.',
    eligibility: 'Open to all. A short design aptitude conversation is part of admission.',
    schedule: 'Mon & Wed · 2:00 PM – 5:00 PM · online studio on Fridays',
    syllabus: [
      { module: 'Design Thinking', weeks: 3, topics: ['User interviews', 'Journey mapping', 'Problem framing'] },
      { module: 'Interaction & Visual Design', weeks: 5, topics: ['Typography and colour', 'Layout systems', 'Figma prototyping'] },
      { module: 'Usability Testing', weeks: 4, topics: ['Moderated tests', 'Accessibility audit', 'Iteration'] },
      { module: 'Portfolio Studio', weeks: 4, topics: ['Case study writing', 'Presentation craft', 'Portfolio review'] },
    ],
    faqs: [
      { q: 'Do I need drawing skills?', a: 'No. We teach visual craft from the basics. Sketching is useful but not required.' },
      { q: 'Do I need a paid Figma plan?', a: 'No. The free education plan covers everything in the course.' },
    ],
  },
  {
    id: 'crs_04',
    slug: 'cybersecurity-essentials',
    title: 'Cybersecurity Essentials',
    category: 'Cybersecurity',
    duration: '20 weeks',
    durationWeeks: 20,
    fees: 4100,
    mode: 'Online',
    seats: 80,
    seatsFilled: 52,
    instructor: 'Dr. Kenji Tanaka',
    instructorId: 'fac_07',
    rating: 4.7,
    reviews: 176,
    level: 'Intermediate',
    image: `${IMG}/lab.jpg`,
    popular: false,
    published: true,
    createdAt: '2026-06-15',
    summary:
      'Defend networks, applications and people. Hands-on labs cover threat modelling, penetration testing, incident response and secure architecture.',
    eligibility: 'Basic networking knowledge or one year of IT work experience.',
    schedule: 'Tue & Thu · 6:00 PM – 9:00 PM · live online',
    syllabus: [
      { module: 'Security Foundations', weeks: 4, topics: ['CIA triad', 'Risk and threat modelling', 'Cryptography basics'] },
      { module: 'Network Defence', weeks: 5, topics: ['Firewalls and segmentation', 'Traffic analysis', 'Zero-trust design'] },
      { module: 'Offensive Testing', weeks: 6, topics: ['Reconnaissance', 'Web exploitation', 'Reporting'] },
      { module: 'Incident Response', weeks: 5, topics: ['Detection engineering', 'Forensics', 'Recovery playbooks'] },
    ],
    faqs: [
      { q: 'Can I take the certification exam online?', a: 'Yes. The course prepares you for the CompTIA Security+ exam, which can be taken at home.' },
    ],
  },
  {
    id: 'crs_05',
    slug: 'digital-marketing-growth',
    title: 'Digital Marketing & Growth',
    category: 'Business',
    duration: '12 weeks',
    durationWeeks: 12,
    fees: 2600,
    mode: 'Online',
    seats: 100,
    seatsFilled: 64,
    instructor: 'Dr. Sarah Bennett',
    instructorId: 'fac_03',
    rating: 4.6,
    reviews: 221,
    level: 'Beginner',
    image: `${IMG}/graduation.jpg`,
    popular: true,
    published: true,
    createdAt: '2026-10-01',
    summary:
      'Plan campaigns that pay for themselves. SEO, paid media, content, email and analytics, taught through live client briefs.',
    eligibility: 'Open to all. Useful for founders, freelancers and career switchers.',
    schedule: 'Sat & Sun · 10:00 AM – 1:00 PM · live online with recordings',
    syllabus: [
      { module: 'Strategy & Positioning', weeks: 3, topics: ['Audience research', 'Offer design', 'Channel planning'] },
      { module: 'Content & Search', weeks: 3, topics: ['SEO fundamentals', 'Editorial calendars', 'Landing pages'] },
      { module: 'Paid Acquisition', weeks: 3, topics: ['Search ads', 'Social ads', 'Budget control'] },
      { module: 'Analytics & Email', weeks: 3, topics: ['GA4 events', 'Email automation', 'Dashboard reporting'] },
    ],
    faqs: [
      { q: 'Is ad spend included?', a: 'No, but we give a $150 practice credit for hands-on campaign exercises.' },
    ],
  },
  {
    id: 'crs_06',
    slug: 'cloud-devops-engineering',
    title: 'Cloud & DevOps Engineering',
    category: 'Technology',
    duration: '28 weeks',
    durationWeeks: 28,
    fees: 5400,
    mode: 'Hybrid',
    seats: 50,
    seatsFilled: 36,
    instructor: 'Dr. Daniel Okoro',
    instructorId: 'fac_05',
    rating: 4.8,
    reviews: 143,
    level: 'Advanced',
    image: `${IMG}/hero-campus.jpg`,
    popular: false,
    published: true,
    createdAt: '2026-05-10',
    summary:
      'Design, ship and operate reliable cloud systems. Containers, Kubernetes, infrastructure as code, observability and on-call practice.',
    eligibility: 'One year of software or systems experience, or completion of Full-Stack Web Development.',
    schedule: 'Mon, Tue, Thu · 6:30 PM – 9:00 PM · online with monthly campus labs',
    syllabus: [
      { module: 'Linux & Networking', weeks: 5, topics: ['Shell skills', 'DNS and load balancing', 'Performance tuning'] },
      { module: 'Containers', weeks: 5, topics: ['Docker builds', 'Compose stacks', 'Registry strategy'] },
      { module: 'Kubernetes & IaC', weeks: 7, topics: ['Deployments and services', 'Terraform modules', 'GitOps'] },
      { module: 'Reliability Engineering', weeks: 6, topics: ['Metrics and traces', 'SLOs', 'Incident command'] },
      { module: 'Capstone', weeks: 5, topics: ['Production simulation', 'Cost optimisation', 'Handover'] },
    ],
    faqs: [
      { q: 'Which cloud provider is used?', a: 'Labs run on AWS. The concepts carry over to Azure and Google Cloud.' },
    ],
  },
  {
    id: 'crs_07',
    slug: 'business-analytics',
    title: 'Business Analytics',
    category: 'Business',
    duration: '18 weeks',
    durationWeeks: 18,
    fees: 3900,
    mode: 'Offline',
    seats: 40,
    seatsFilled: 22,
    instructor: 'Dr. Sarah Bennett',
    instructorId: 'fac_03',
    rating: 4.7,
    reviews: 132,
    level: 'Intermediate',
    image: `${IMG}/library.jpg`,
    popular: false,
    published: true,
    createdAt: '2026-09-18',
    summary:
      'Turn business questions into measurable answers. Excel, SQL, dashboarding and forecasting with case studies from retail and finance.',
    eligibility: 'Grade 12 completion. Spreadsheet familiarity recommended.',
    schedule: 'Wed & Fri · 10:00 AM – 1:00 PM · campus',
    syllabus: [
      { module: 'Data Literacy', weeks: 3, topics: ['Data types', 'Cleaning in Excel', 'Descriptive metrics'] },
      { module: 'SQL for Analysts', weeks: 4, topics: ['Joins', 'Aggregations', 'Window functions'] },
      { module: 'Dashboards', weeks: 4, topics: ['KPI design', 'Power BI basics', 'Storytelling'] },
      { module: 'Forecasting', weeks: 4, topics: ['Trend and seasonality', 'Scenario models', 'Decision memos'] },
      { module: 'Consulting Project', weeks: 3, topics: ['Client brief', 'Analysis', 'Board presentation'] },
    ],
    faqs: [
      { q: 'Do I get a Microsoft certification?', a: 'The course maps to the Power BI Data Analyst exam. The exam fee is separate.' },
    ],
  },
  {
    id: 'crs_08',
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    category: 'Technology',
    duration: '22 weeks',
    durationWeeks: 22,
    fees: 4600,
    mode: 'Hybrid',
    seats: 50,
    seatsFilled: 29,
    instructor: 'Dr. Meera Krishnan',
    instructorId: 'fac_01',
    rating: 4.6,
    reviews: 118,
    level: 'Intermediate',
    image: `${IMG}/classroom.jpg`,
    popular: false,
    published: true,
    createdAt: '2026-11-05',
    summary:
      'Ship polished iOS and Android apps from one codebase. React Native, native modules, offline storage, app store release and performance.',
    eligibility: 'Basic JavaScript knowledge. Full-Stack Web Development graduates are automatically eligible.',
    schedule: 'Tue & Thu · 2:00 PM – 5:00 PM · hybrid',
    syllabus: [
      { module: 'Mobile Foundations', weeks: 4, topics: ['React Native setup', 'Layout for small screens', 'Navigation'] },
      { module: 'Data & Offline', weeks: 5, topics: ['Local storage', 'Sync strategies', 'Push notifications'] },
      { module: 'Native Features', weeks: 6, topics: ['Camera and files', 'Gestures and animation', 'Performance profiling'] },
      { module: 'Release', weeks: 4, topics: ['Testing', 'Store guidelines', 'Analytics'] },
      { module: 'Capstone App', weeks: 3, topics: ['Team sprint', 'Beta testing', 'Launch'] },
    ],
    faqs: [
      { q: 'Will I need a Mac?', a: 'Only to publish an iOS build. Campus lab machines are available for that step.' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Faculty                                                             */
/* ------------------------------------------------------------------ */
const faculty = [
  {
    id: 'fac_01',
    name: 'Dr. Meera Krishnan',
    designation: 'Professor & Head of Computer Science',
    department: 'Computer Science',
    qualification: 'PhD, Computer Science — IIT Madras',
    experience: '18 years',
    subjects: ['Full-Stack Development', 'Mobile Systems', 'Software Architecture'],
    email: 'meera.krishnan@nova.edu',
    phone: '+1 (415) 555-0142',
    photo: `${IMG}/faculty-1.jpg`,
    bio: 'Meera leads the software engineering group at Nova. She spent nine years building payment platforms before moving to teaching. Her studio courses pair every student with a working engineer.',
    published: true,
  },
  {
    id: 'fac_02',
    name: 'Asst. Prof. Arjun Patel',
    designation: 'Assistant Professor, Product Design',
    department: 'Design',
    qualification: 'MDes, Interaction Design — NID Ahmedabad',
    experience: '9 years',
    subjects: ['UI/UX Design', 'Design Systems', 'Accessibility'],
    email: 'arjun.patel@nova.edu',
    phone: '+1 (415) 555-0188',
    photo: `${IMG}/faculty-2.jpg`,
    bio: 'Arjun designs public-service products and teaches studio critique. He cares about accessible interfaces and honest portfolios.',
    published: true,
  },
  {
    id: 'fac_03',
    name: 'Dr. Sarah Bennett',
    designation: 'Associate Dean, School of Business',
    department: 'Business',
    qualification: 'PhD, Marketing Analytics — University of Manchester',
    experience: '21 years',
    subjects: ['Digital Marketing', 'Business Analytics', 'Consumer Research'],
    email: 'sarah.bennett@nova.edu',
    phone: '+1 (415) 555-0110',
    photo: `${IMG}/faculty-3.jpg`,
    bio: 'Sarah advises growth teams across retail and finance. She built the analytics curriculum around live client briefs.',
    published: true,
  },
  {
    id: 'fac_04',
    name: 'Prof. Rohan Iyer',
    designation: 'Assistant Professor, Data Science',
    department: 'Data & AI',
    qualification: 'MSc, Machine Learning — ETH Zurich',
    experience: '8 years',
    subjects: ['Machine Learning', 'Statistics', 'MLOps'],
    email: 'rohan.iyer@nova.edu',
    phone: '+1 (415) 555-0155',
    photo: `${IMG}/faculty-4.jpg`,
    bio: 'Rohan works on forecasting systems for logistics. His classes focus on careful evaluation and clear communication of results.',
    published: true,
  },
  {
    id: 'fac_05',
    name: 'Dr. Daniel Okoro',
    designation: 'Professor, Electrical & Cloud Engineering',
    department: 'Engineering',
    qualification: 'PhD, Computer Engineering — University of Cape Town',
    experience: '24 years',
    subjects: ['Cloud Infrastructure', 'DevOps', 'Reliability Engineering'],
    email: 'daniel.okoro@nova.edu',
    phone: '+1 (415) 555-0173',
    photo: '',
    bio: 'Daniel has run platform teams for two telecom operators. He teaches operations with a strong safety-first mindset.',
    published: true,
  },
  {
    id: 'fac_06',
    name: 'Assoc. Prof. Priya Nair',
    designation: 'Associate Professor, Mathematics',
    department: 'Science',
    qualification: 'PhD, Applied Mathematics — University of Delhi',
    experience: '15 years',
    subjects: ['Discrete Mathematics', 'Probability', 'Research Methods'],
    email: 'priya.nair@nova.edu',
    phone: '+1 (415) 555-0199',
    photo: '',
    bio: 'Priya runs the free maths bridge programme that opens technical courses to students without a science background.',
    published: true,
  },
  {
    id: 'fac_07',
    name: 'Dr. Kenji Tanaka',
    designation: 'Assistant Professor, Cybersecurity',
    department: 'Computer Science',
    qualification: 'PhD, Information Security — Tokyo Institute of Technology',
    experience: '12 years',
    subjects: ['Network Security', 'Penetration Testing', 'Digital Forensics'],
    email: 'kenji.tanaka@nova.edu',
    phone: '+1 (415) 555-0164',
    photo: '',
    bio: 'Kenji leads the campus security lab and coaches the national cyber defence team.',
    published: true,
  },
  {
    id: 'fac_08',
    name: 'Asst. Prof. Fatima Al-Sayed',
    designation: 'Assistant Professor, Architecture',
    department: 'Design',
    qualification: 'MArch, Sustainable Architecture — American University of Beirut',
    experience: '10 years',
    subjects: ['Design Studio', 'Sustainable Buildings', 'Spatial Planning'],
    email: 'fatima.alsayed@nova.edu',
    phone: '+1 (415) 555-0127',
    photo: '',
    bio: 'Fatima teaches the first-year design studio and coordinates the campus sustainability audit.',
    published: true,
  },
];

/* ------------------------------------------------------------------ */
/* Students                                                            */
/* ------------------------------------------------------------------ */
const studentRows = [
  ['Kabir Menon', 'kabir.menon@nova.edu', 'NIT2026CS013', 'crs_01', 89, 'Peer Mentor', 91, '2026-11', 1],
  ['Sofia Martinez', 'sofia.martinez@nova.edu', 'NIT2026DS002', 'crs_02', 94, 'Gold Scholar', 92, '2026-11', 1],
  ['Chen Wei', 'chen.wei@nova.edu', 'NIT2026UX003', 'crs_03', 92, 'Studio Lead', 98, '2026-11', 1],
  ['Amara Okafor', 'amara.okafor@nova.edu', 'NIT2026CS004', 'crs_04', 90, 'Rising Star', 88, '2026-11', 1],
  ['Liam O’Connor', 'liam.oconnor@nova.edu', 'NIT2026BA005', 'crs_07', 88, 'Peer Mentor', 84, '2026-11', 1],
  ['Riya Verma', 'riya.verma@nova.edu', 'NIT2026DM006', 'crs_05', 87, 'Growth Award', 90, '2026-11', 1],
  ['Noah Kim', 'noah.kim@nova.edu', 'NIT2026CL007', 'crs_06', 85, 'Perfect Attendance', 95, '2026-11', 1],
  ['Isabelle Dubois', 'isabelle.dubois@nova.edu', 'NIT2026DS008', 'crs_02', 84, 'Rising Star', 80, '2026-11', 1],
  ['Yusuf Ali', 'yusuf.ali@nova.edu', 'NIT2026CS009', 'crs_01', 82, 'Hackathon Winner', 86, '2026-10', 0],
  ['Ana Costa', 'ana.costa@nova.edu', 'NIT2026MB010', 'crs_08', 80, 'Peer Mentor', 92, '2026-09', 0],
  ['Daniel Mensah', 'daniel.mensah@nova.edu', 'NIT2026CY011', 'crs_04', 78, 'Security Champion', 78, '2026-11', 1],
  ['Grace Thompson', 'grace.thompson@nova.edu', 'NIT2026BA012', 'crs_07', 76, 'Rising Star', 82, '2026-10', 0],
];

const students = studentRows.map((row, index) => {
  const [name, email, registerNumber, courseId, score, badge, attendance, month, featured] = row;
  return {
    id: `usr_st_${String(index + 1).padStart(2, '0')}`,
    role: 'student',
    name,
    email,
    phone: `+1 (415) 555-${String(1200 + index)}`,
    passwordHash: hash('Student@123'),
    photo: '',
    registerNumber,
    dob: `200${4 + (index % 4)}-0${(index % 9) + 1}-1${index % 9}`,
    gender: index % 3 === 0 ? 'Male' : index % 3 === 1 ? 'Female' : 'Other',
    address: `${12 + index} Maple Avenue, San Francisco, CA 94110`,
    eduQualification: 'Grade 12 — Science',
    institution: 'Riverside Public School',
    bio: 'Curious learner focused on building useful products.',
    active: true,
    enrolledCourses: [
      {
        courseId,
        enrolledAt: '2026-09-01',
        progress: Math.min(98, 30 + score),
        attendance,
      },
    ],
    applications: [],
    scores: [
      { courseId, score, month, assignment: 'Capstone review' },
      ...(index % 3 === 0 ? [{ courseId, score: score - 4, month: '2026-10', assignment: 'Mid-term' }] : []),
    ],
    badges: [badge],
    marks: [
      { id: `mrk_${index}_1`, courseId, exam: 'Mid-term', score: Math.round(score * 0.92), total: 100, month: '2026-10' },
      { id: `mrk_${index}_2`, courseId, exam: 'Studio project', score, total: 100, month: '2026-11' },
    ],
    certificates: index % 2 === 0
      ? [{ id: `cert_${index + 1}`, courseId, title: 'Certificate of Completion', grade: score > 90 ? 'Distinction' : 'Merit', issuedAt: '2026-11-20' }]
      : [],
    featured: Boolean(featured),
    createdAt: '2026-08-20',
  };
});

/* ------------------------------------------------------------------ */
/* Users (demo accounts)                                               */
/* ------------------------------------------------------------------ */
const demoStudent = {
  id: 'usr_student_demo',
  role: 'student',
  name: 'Aarav Sharma',
  email: 'student@nova.edu',
  phone: '+1 (415) 555-1200',
  passwordHash: hash('Student@123'),
  photo: '',
  registerNumber: 'NIT2026CS001',
  dob: '2005-04-12',
  gender: 'Male',
  address: '18 Maple Avenue, San Francisco, CA 94110',
  eduQualification: 'Grade 12 — Science',
  institution: 'Riverside Public School',
  bio: 'Full-stack student, campus hackathon lead.',
  active: true,
  enrolledCourses: [
    { courseId: 'crs_01', enrolledAt: '2026-09-01', progress: 72, attendance: 94 },
    { courseId: 'crs_08', enrolledAt: '2026-10-05', progress: 38, attendance: 88 },
  ],
  scores: [
    { courseId: 'crs_01', score: 96, month: '2026-11', assignment: 'Capstone review' },
    { courseId: 'crs_01', score: 92, month: '2026-10', assignment: 'Mid-term' },
    { courseId: 'crs_08', score: 88, month: '2026-11', assignment: 'Prototype demo' },
  ],
  badges: ['Gold Scholar', 'Hackathon Winner'],
  marks: [
    { id: 'mrk_1', courseId: 'crs_01', exam: 'Mid-term', score: 92, total: 100, month: '2026-10' },
    { id: 'mrk_2', courseId: 'crs_01', exam: 'Capstone review', score: 96, total: 100, month: '2026-11' },
    { id: 'mrk_3', courseId: 'crs_08', exam: 'Prototype demo', score: 88, total: 100, month: '2026-11' },
  ],
  certificates: [
    { id: 'cert_demo_1', courseId: 'crs_01', title: 'Certificate of Completion — Full-Stack Web Development', grade: 'Distinction', issuedAt: '2026-11-20' },
  ],
  featured: true,
  createdAt: '2026-08-20',
};

const admin = {
  id: 'usr_admin',
  role: 'admin',
  name: 'Dr. Vikram Rao',
  email: 'admin@nova.edu',
  phone: '+1 (415) 555-0100',
  passwordHash: hash('Admin@123'),
  photo: '',
  title: 'Registrar & Site Administrator',
  active: true,
  createdAt: '2025-01-10',
};

const secondAdmin = {
  id: 'usr_admin_2',
  role: 'admin',
  name: 'Nadia Haddad',
  email: 'nadia@nova.edu',
  phone: '+1 (415) 555-0101',
  passwordHash: hash('Admin@123'),
  photo: '',
  title: 'Admissions Officer',
  active: true,
  createdAt: '2026-02-14',
};

/* ------------------------------------------------------------------ */
/* Applications                                                        */
/* ------------------------------------------------------------------ */
const applications = [
  {
    id: 'app_01', applicationId: 'NVA-2026-1041', userId: 'usr_student_demo', courseId: 'crs_01',
    fullName: 'Aarav Sharma', dob: '2005-04-12', gender: 'Male', phone: '+1 (415) 555-1200',
    email: 'aarav.sharma@nova.edu', address: '18 Maple Avenue, San Francisco, CA 94110',
    eduQualification: 'Grade 12 — Science', institution: 'Riverside Public School',
    batch: '2026 Morning', mode: 'Hybrid', photo: '', document: '', declaration: true,
    status: 'Approved', remarks: 'Strong aptitude test score.', createdAt: '2026-08-22', updatedAt: '2026-08-28',
  },
  {
    id: 'app_02', applicationId: 'NVA-2026-1042', userId: 'usr_st_02', courseId: 'crs_02',
    fullName: 'Sofia Martinez', dob: '2004-11-03', gender: 'Female', phone: '+1 (415) 555-1201',
    email: 'sofia.martinez@nova.edu', address: '22 Cedar Lane, San Francisco, CA 94112',
    eduQualification: 'Grade 12 — Science', institution: 'Bay High School',
    batch: '2026 Morning', mode: 'Offline', photo: '', document: '', declaration: true,
    status: 'Approved', remarks: 'Welcome to the programme.', createdAt: '2026-08-24', updatedAt: '2026-08-30',
  },
  {
    id: 'app_03', applicationId: 'NVA-2026-1043', userId: 'usr_st_03', courseId: 'crs_03',
    fullName: 'Chen Wei', dob: '2003-06-18', gender: 'Other', phone: '+1 (415) 555-1202',
    email: 'chen.wei@nova.edu', address: '5 Birch Court, San Francisco, CA 94114',
    eduQualification: 'Diploma — Multimedia', institution: 'City Design College',
    batch: '2026 Afternoon', mode: 'Hybrid', photo: '', document: '', declaration: true,
    status: 'Approved', remarks: 'Portfolio reviewed.', createdAt: '2026-09-01', updatedAt: '2026-09-04',
  },
  {
    id: 'app_04', applicationId: 'NVA-2026-1044', userId: 'usr_st_06', courseId: 'crs_05',
    fullName: 'Riya Verma', dob: '2005-02-09', gender: 'Female', phone: '+1 (415) 555-1205',
    email: 'riya.verma@nova.edu', address: '31 Willow Street, San Francisco, CA 94117',
    eduQualification: 'Grade 12 — Commerce', institution: 'Hillview School',
    batch: '2027 Weekend', mode: 'Online', photo: '', document: '', declaration: true,
    status: 'Pending', remarks: '', createdAt: '2026-11-28', updatedAt: '2026-11-28',
  },
  {
    id: 'app_05', applicationId: 'NVA-2026-1045', userId: 'usr_st_09', courseId: 'crs_01',
    fullName: 'Yusuf Ali', dob: '2004-09-27', gender: 'Male', phone: '+1 (415) 555-1208',
    email: 'yusuf.ali@nova.edu', address: '9 Aspen Road, San Francisco, CA 94116',
    eduQualification: 'Grade 12 — Science', institution: 'Northgate School',
    batch: '2027 Morning', mode: 'Hybrid', photo: '', document: '/sample-transcript.pdf',
    declaration: true, status: 'Pending', remarks: '', createdAt: '2026-12-02', updatedAt: '2026-12-02',
  },
  {
    id: 'app_06', applicationId: 'NVA-2026-1046', userId: 'usr_st_10', courseId: 'crs_08',
    fullName: 'Ana Costa', dob: '2002-12-05', gender: 'Female', phone: '+1 (415) 555-1209',
    email: 'ana.costa@nova.edu', address: '44 Pine Hollow, San Francisco, CA 94115',
    eduQualification: 'Bachelor of Science — IT', institution: 'Pacific University',
    batch: '2026 Evening', mode: 'Hybrid', photo: '', document: '', declaration: true,
    status: 'Rejected', remarks: 'Document could not be verified. Please re-apply with a clear scan.', createdAt: '2026-10-14', updatedAt: '2026-10-19',
  },
  {
    id: 'app_07', applicationId: 'NVA-2026-1047', userId: 'usr_st_12', courseId: 'crs_07',
    fullName: 'Grace Thompson', dob: '2005-07-21', gender: 'Female', phone: '+1 (415) 555-1211',
    email: 'grace.thompson@nova.edu', address: '12 Lakeview Drive, San Francisco, CA 94118',
    eduQualification: 'Grade 12 — Science', institution: 'Riverside Public School',
    batch: '2027 Afternoon', mode: 'Offline', photo: '', document: '', declaration: true,
    status: 'Pending', remarks: '', createdAt: '2026-12-05', updatedAt: '2026-12-05',
  },
];

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */
const gallery = [
  { id: 'gal_01', type: 'image', category: 'Campus', title: 'Main campus at golden hour', url: `${IMG}/hero-campus.jpg`, createdAt: '2026-11-02' },
  { id: 'gal_02', type: 'image', category: 'Campus', title: 'The Kesavan Library reading hall', url: `${IMG}/library.jpg`, createdAt: '2026-10-18' },
  { id: 'gal_03', type: 'image', category: 'Workshops', title: 'React studio sprint, week 6', url: `${IMG}/classroom.jpg`, createdAt: '2026-11-12' },
  { id: 'gal_04', type: 'image', category: 'Workshops', title: 'Hardware lab open day', url: `${IMG}/lab.jpg`, createdAt: '2026-09-27' },
  { id: 'gal_05', type: 'image', category: 'Events', title: 'Nova Innovation Sprint 2026', url: `${IMG}/workshop.jpg`, createdAt: '2026-11-22' },
  { id: 'gal_06', type: 'image', category: 'Achievements', title: 'Class of 2026 convocation', url: `${IMG}/graduation.jpg`, createdAt: '2026-06-30' },
  {
    id: 'gal_07', type: 'video', category: 'Events', title: 'Campus tour in 90 seconds',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnail: `${IMG}/hero-campus.jpg`, createdAt: '2026-10-05',
  },
  {
    id: 'gal_08', type: 'video', category: 'Workshops', title: 'Inside the cyber defence lab',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: `${IMG}/lab.jpg`, createdAt: '2026-09-15',
  },
  { id: 'gal_09', type: 'image', category: 'Achievements', title: 'National hackathon winners', url: `${IMG}/workshop.jpg`, createdAt: '2026-08-21' },
  { id: 'gal_10', type: 'image', category: 'Campus', title: 'Design studio critique wall', url: `${IMG}/faculty-2.jpg`, createdAt: '2026-10-30' },
  { id: 'gal_11', type: 'image', category: 'Events', title: 'Faculty research showcase', url: `${IMG}/faculty-3.jpg`, createdAt: '2026-07-19' },
  { id: 'gal_12', type: 'image', category: 'Workshops', title: 'Data science demo day', url: `${IMG}/faculty-4.jpg`, createdAt: '2026-11-08' },
];

/* ------------------------------------------------------------------ */
/* Site content                                                        */
/* ------------------------------------------------------------------ */
const slides = [
  {
    id: 'sld_01',
    eyebrow: 'Admissions open for 2027',
    title: 'Learn the skills that get you hired.',
    tagline: 'Industry-led degrees, diplomas and certificates in technology, design and business. Small cohorts. Real projects.',
    image: `${IMG}/hero-campus.jpg`,
    primaryLabel: 'Explore Courses',
    primaryLink: '/courses',
    secondaryLabel: 'Apply Now',
    secondaryLink: '/apply',
    active: true,
    order: 1,
  },
  {
    id: 'sld_02',
    eyebrow: '96% placement rate',
    title: 'Your career starts in the studio.',
    tagline: 'Every programme ends with a portfolio project reviewed by engineers, designers and hiring managers from our partner network.',
    image: `${IMG}/classroom.jpg`,
    primaryLabel: 'Explore Courses',
    primaryLink: '/courses',
    secondaryLabel: 'Apply Now',
    secondaryLink: '/apply',
    active: true,
    order: 2,
  },
  {
    id: 'sld_03',
    eyebrow: 'New: Data Science cohort',
    title: 'Study with faculty who build things.',
    tagline: 'Learn from professors and practitioners who ship real systems. Scholarships available for the January intake.',
    image: `${IMG}/lab.jpg`,
    primaryLabel: 'Explore Courses',
    primaryLink: '/courses',
    secondaryLabel: 'Apply Now',
    secondaryLink: '/apply',
    active: true,
    order: 3,
  },
];

const intro = {
  eyebrow: 'About Nova',
  title: 'An institute built around the work, not the exam.',
  welcome:
    'Nova Institute of Technology opened in 2009 with 40 students and one lab. Today more than 4,200 learners study with us across campus and online. We keep classes small, projects real and feedback frequent.',
  mission:
    'To give every learner a fair path into meaningful technical and creative work, through teaching that is practical, honest and kind.',
  vision:
    'A world where a student’s postcode and background do not limit the quality of the education they can reach.',
  points: [
    'Studio-based teaching with 1:18 faculty ratio',
    'Industry mentors in every programme',
    'Free maths and English bridge courses',
    'Scholarships for first-generation students',
  ],
  highlights: [
    { label: 'Students enrolled', value: 4200, suffix: '+' },
    { label: 'Courses offered', value: 32, suffix: '' },
    { label: 'Faculty & mentors', value: 86, suffix: '' },
    { label: 'Placement success', value: 96, suffix: '%' },
  ],
  whyChoose: [
    { title: 'Learn by building', text: 'Every course is at least 60% project work. You leave with a portfolio, not just a transcript.', icon: 'Hammer' },
    { title: 'Mentors who work', text: 'Practising engineers and designers join every studio. They review your work the way a client would.', icon: 'Users' },
    { title: 'Small cohorts', text: 'We cap batch sizes so that faculty know your name and your goals.', icon: 'UsersRound' },
    { title: 'Career support', text: 'Mock interviews, portfolio clinics and introductions to 140+ hiring partners.', icon: 'Briefcase' },
  ],
};

const about = {
  history:
    'Nova Institute of Technology began in 2009 as a weekend coding school in a borrowed classroom in San Francisco. The first cohort had 40 students and three volunteer teachers. By 2013 we had opened our first permanent campus and added design and business programmes. In 2019 we launched online learning, and in 2024 we became a recognised degree-awarding institute. We still keep the original promise: small classes, working teachers and projects that matter.',
  mission:
    'To give every learner a fair path into meaningful technical and creative work, through teaching that is practical, honest and kind.',
  vision:
    'A world where a student’s postcode and background do not limit the quality of the education they can reach.',
  values: [
    { title: 'Practical first', text: 'We teach what the work needs, then explain the theory that makes it stick.' },
    { title: 'Honest feedback', text: 'Kind and direct critique is the fastest way to improve.' },
    { title: 'Open doors', text: 'Bridge courses and scholarships keep our programmes reachable.' },
    { title: 'Care for people', text: 'Support is part of the curriculum, not an afterthought.' },
  ],
  achievements: [
    'Ranked among the top 10 applied technology institutes in the region (2025)',
    '96% of graduates placed within six months',
    '38 national student innovation awards since 2018',
    '1,200 first-generation students supported through scholarships',
    'Carbon-neutral campus operations since 2023',
  ],
  accreditations: [
    { name: 'National Board of Higher Education', detail: 'Institutional accreditation, valid to 2030' },
    { name: 'Computing Accreditation Council', detail: 'Accredited programmes: Computer Science, Data & AI' },
    { name: 'Design Education Alliance', detail: 'Member institute since 2015' },
    { name: 'ISO 21001:2018', detail: 'Educational organisations management systems' },
  ],
  timeline: [
    { year: '2009', title: 'The first classroom', text: 'Forty students, three teachers and a weekend coding club in a borrowed room.' },
    { year: '2013', title: 'Permanent campus', text: 'The Maple Street campus opens with two labs and a library.' },
    { year: '2016', title: 'Design and business schools', text: 'Product design and business analytics join the programme catalogue.' },
    { year: '2019', title: 'Online learning', text: 'Live online classes bring students from 14 countries.' },
    { year: '2023', title: 'Carbon neutral', text: 'Solar rooftops and a green commuting programme cut campus emissions to net zero.' },
    { year: '2026', title: '4,200 learners', text: 'A new data science wing opens and the alumni network passes 9,000.' },
  ],
  stats: [
    { label: 'Years of teaching', value: 17 },
    { label: 'Alumni worldwide', value: 9000 },
    { label: 'Hiring partners', value: 140 },
    { label: 'Scholarships awarded', value: 1200 },
  ],
};

const testimonials = [
  { id: 'tst_01', name: 'Aarav Sharma', role: 'Full-Stack Graduate, 2026', quote: 'I came in knowing nothing about code. The studio format meant I shipped a real product before I graduated, and that project got me my first offer.', rating: 5, avatar: '' },
  { id: 'tst_02', name: 'Sofia Martinez', role: 'Data Science Student', quote: 'The faculty do not just lecture. They sit with you and debug your model. That changed how I learn.', rating: 5, avatar: '' },
  { id: 'tst_03', name: 'Chen Wei', role: 'Product Design Graduate', quote: 'The critique culture is direct but kind. My portfolio went from student work to client-ready in one term.', rating: 5, avatar: '' },
  { id: 'tst_04', name: 'Noah Kim', role: 'Cloud Engineering Student', quote: 'Classes run in the evening, so I kept my job while I studied. The labs mirror what I do at work every day.', rating: 4, avatar: '' },
];

const announcements = [
  { id: 'ann_01', title: 'January 2027 intake applications are open', body: 'Applications for the January intake close on 20 December 2026. Apply early — data science and design cohorts fill fast.', date: '2026-12-08', level: 'info', courseId: null, published: true },
  { id: 'ann_02', title: 'Scholarship test on 18 December', body: 'The merit scholarship test runs online at 10:00 AM. Registered applicants will receive a link by email.', date: '2026-12-05', level: 'important', courseId: null, published: true },
  { id: 'ann_03', title: 'Capstone demo day — all welcome', body: 'Join us on 15 December in the Kesavan Hall to see final projects from the full-stack and design cohorts.', date: '2026-12-01', level: 'event', courseId: null, published: true },
  { id: 'ann_04', title: 'Library extended hours during exams', body: 'The library stays open until 11:00 PM from 10 to 22 December. Quiet-study rooms can be booked at the front desk.', date: '2026-11-28', level: 'info', courseId: null, published: true },
];

const messages = [
  { id: 'msg_01', name: 'Helena Cruz', email: 'helena.cruz@example.com', phone: '+1 (415) 555-0177', subject: 'Part-time study options', message: 'Hello, I work full time and would like to know if the data science course has an evening batch. Thank you.', read: false, replied: false, reply: '', createdAt: '2026-12-09' },
  { id: 'msg_02', name: 'Marcus Lee', email: 'marcus.lee@example.com', phone: '+1 (415) 555-0133', subject: 'Campus visit', message: 'Can I visit the campus with my daughter next week? She is interested in the design programme.', read: false, replied: false, reply: '', createdAt: '2026-12-07' },
  { id: 'msg_03', name: 'Pooja Raman', email: 'pooja.raman@example.com', phone: '+1 (415) 555-0188', subject: 'Document verification', message: 'I uploaded my transcript but it shows as pending. Do I need to send a hard copy as well?', read: true, replied: true, reply: 'A clear scan is enough. Our team will verify it within two working days.', createdAt: '2026-12-03' },
  { id: 'msg_04', name: 'Tom Becker', email: 'tom.becker@example.com', phone: '+1 (415) 555-0155', subject: 'Corporate training', message: 'We are looking for a 6-week cloud training programme for 15 engineers. Could you share a proposal?', read: true, replied: false, reply: '', createdAt: '2026-11-29' },
];

const notifications = [
  { id: 'ntf_01', userId: 'usr_student_demo', title: 'Your application was approved', body: 'Application NVA-2026-1041 for Full-Stack Web Development is approved. Fees are due by 5 January.', createdAt: '2026-12-04', read: false },
  { id: 'ntf_02', userId: 'usr_student_demo', title: 'Capstone review scheduled', body: 'Your capstone review is on 15 December at 2:00 PM in Lab 3. Bring a working demo.', createdAt: '2026-12-01', read: false },
  { id: 'ntf_03', userId: 'usr_student_demo', title: 'Certificate ready', body: 'Your certificate for Full-Stack Web Development is available in your dashboard.', createdAt: '2026-11-20', read: true },
  { id: 'ntf_04', userId: 'all', title: 'Library hours extended', body: 'The library stays open until 11:00 PM from 10 to 22 December.', createdAt: '2026-11-28', read: false },
];

const settings = {
  siteName: 'Nova Institute of Technology',
  shortName: 'Nova Institute',
  tagline: 'Practical education for the work that comes next.',
  email: 'hello@nova.edu',
  admissionsEmail: 'admissions@nova.edu',
  phone: '+1 (415) 555-0100',
  address: '1200 Maple Street, San Francisco, CA 94110',
  hours: 'Mon – Fri: 8:30 AM – 6:00 PM · Sat: 9:00 AM – 1:00 PM',
  mapQuery: '1200 Maple Street, San Francisco, CA',
  social: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    youtube: 'https://youtube.com',
    x: 'https://x.com',
  },
  admissionsOpen: true,
  footerNote: 'Nova Institute of Technology is a registered non-profit educational trust.',
};

const activities = [
  { id: 'act_01', actor: 'Dr. Vikram Rao', action: 'Approved application', target: 'NVA-2026-1043', at: '2026-12-09T09:12:00.000Z' },
  { id: 'act_02', actor: 'Nadia Haddad', action: 'Published course', target: 'Mobile App Development', at: '2026-12-08T14:30:00.000Z' },
  { id: 'act_03', actor: 'Dr. Vikram Rao', action: 'Updated marks', target: 'Chen Wei', at: '2026-12-07T11:05:00.000Z' },
  { id: 'act_04', actor: 'Dr. Vikram Rao', action: 'Sent notification', target: 'All students', at: '2026-12-06T16:40:00.000Z' },
  { id: 'act_05', actor: 'Nadia Haddad', action: 'Replied to message', target: 'Pooja Raman', at: '2026-12-05T10:20:00.000Z' },
];

export function buildSeed() {
  // The demo account is the same person as the first seeded student row.
  const allStudents = [demoStudent, ...students.filter((s) => s.email.toLowerCase() !== demoStudent.email.toLowerCase())];
  return {
    version: 1,
    seededAt: new Date().toISOString(),
    users: [admin, secondAdmin, ...allStudents],
    courses,
    faculty,
    gallery,
    applications,
    messages,
    announcements,
    testimonials,
    slides,
    notifications,
    activities,
    intro,
    about,
    settings,
    leaderboard: { featuredIds: ['usr_st_01', 'usr_st_02', 'usr_st_03'], lastRecalculatedAt: '2026-12-01T08:00:00.000Z' },
    passwordResets: [],
    mails: [],
  };
}

// Allow `node server/seed.js --force` to rebuild the data file.
if (process.argv[1] && process.argv[1].endsWith('seed.js') && process.argv.includes('--force')) {
  const { default: fs } = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const dir = path.dirname(fileURLToPath(import.meta.url));
  fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'data', 'db.json'), JSON.stringify(buildSeed(), null, 2));
  console.log('Database reseeded:', path.join(dir, 'data', 'db.json'));
}
