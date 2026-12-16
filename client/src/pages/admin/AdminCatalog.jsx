import CrudPage from '../../components/admin/CrudPage.jsx';
import { AdminHeader } from '../../components/admin/AdminLayout.jsx';
import { Badge } from '../../components/ui.jsx';
import { money } from '../../lib/format.js';

const categories = ['Technology', 'Data & AI', 'Design', 'Business', 'Cybersecurity', 'Engineering'];
const modes = ['Online', 'Offline', 'Hybrid'];
const levels = ['Beginner', 'Beginner to Advanced', 'Intermediate', 'Advanced'];

export function AdminCourses() {
  return (
    <div>
      <AdminHeader title="Course management" description="Add, edit and publish programmes. Seats and fees update the public catalogue immediately." />
      <CrudPage
        title="Courses"
        hideHeader
        endpoint="/admin/courses"
        collection="courses"
        searchKeys={['title', 'category', 'instructor']}
        addLabel="Add course"
        columns={[
          {
            key: 'title',
            label: 'Course',
            render: (row) => (
              <div className="flex items-center gap-3">
                <img src={row.image} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
                <div className="min-w-0">
                  <p className="max-w-[190px] truncate font-semibold text-ink">{row.title}</p>
                  <p className="text-[11px] text-slate-400">{row.level}</p>
                </div>
              </div>
            ),
          },
          { key: 'category', label: 'Category', render: (row) => <Badge tone="brand">{row.category}</Badge> },
          { key: 'fees', label: 'Fee', render: (row) => money(row.fees) },
          { key: 'mode', label: 'Mode' },
          { key: 'seats', label: 'Seats', render: (row) => <span className="text-xs">{row.seats - row.seatsFilled} / {row.seats} free</span> },
          { key: 'published', label: 'Status', render: (row) => <Badge tone={row.published ? 'success' : 'neutral'}>{row.published ? 'Published' : 'Draft'}</Badge> },
        ]}
        fields={[
          { name: 'title', label: 'Course title', required: true, span: 2 },
          { name: 'slug', label: 'URL slug', help: 'Leave empty to create it from the title.' },
          { name: 'category', label: 'Category', type: 'select', options: categories, required: true },
          { name: 'duration', label: 'Duration label', placeholder: '24 weeks', required: true },
          { name: 'durationWeeks', label: 'Duration (weeks)', type: 'number', min: 1, required: true },
          { name: 'fees', label: 'Fee (USD)', type: 'number', min: 0, required: true },
          { name: 'mode', label: 'Study mode', type: 'select', options: modes, required: true },
          { name: 'level', label: 'Level', type: 'select', options: levels, required: true },
          { name: 'seats', label: 'Total seats', type: 'number', min: 1, required: true },
          { name: 'seatsFilled', label: 'Seats filled', type: 'number', min: 0, default: 0 },
          { name: 'instructor', label: 'Instructor name', required: true },
          { name: 'instructorId', label: 'Faculty profile', type: 'select', optionsUrl: '/admin/faculty', optionsKey: 'faculty', optionsMap: (f) => ({ value: f.id, label: f.name }), placeholder: 'Optional' },
          { name: 'rating', label: 'Rating (0–5)', type: 'number', step: '0.1', min: 0, default: 4.5 },
          { name: 'reviews', label: 'Number of reviews', type: 'number', min: 0, default: 0 },
          { name: 'image', label: 'Course image', type: 'image', span: 2, required: true },
          { name: 'summary', label: 'Short summary', type: 'textarea', rows: 3, span: 2, required: true },
          { name: 'eligibility', label: 'Eligibility', type: 'textarea', rows: 2, span: 2 },
          { name: 'schedule', label: 'Schedule', type: 'textarea', rows: 2, span: 2 },
          { name: 'syllabus', label: 'Syllabus (JSON)', type: 'json', span: 2, array: true, help: 'List of { "module": "…", "weeks": 4, "topics": ["…"] }' },
          { name: 'faqs', label: 'FAQs (JSON)', type: 'json', span: 2, array: true, help: 'List of { "q": "…", "a": "…" }' },
          { name: 'popular', label: 'Featured', type: 'checkbox', checkboxLabel: 'Show in featured carousel' },
          { name: 'published', label: 'Visibility', type: 'checkbox', default: true, checkboxLabel: 'Published' },
        ]}
        emptyText="No courses yet. Add your first programme."
      />
    </div>
  );
}

export function AdminFaculty() {
  return (
    <div>
      <AdminHeader title="Faculty management" description="Create and maintain faculty profiles. Profiles appear on the public faculty page." />
      <CrudPage
        title="Faculty"
        hideHeader
        endpoint="/admin/faculty"
        collection="faculty"
        searchKeys={['name', 'department', 'designation']}
        addLabel="Add faculty"
        columns={[
          {
            key: 'name',
            label: 'Faculty',
            render: (row) => (
              <div className="flex items-center gap-3">
                {row.photo ? <img src={row.photo} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{row.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>}
                <div>
                  <p className="font-semibold text-ink">{row.name}</p>
                  <p className="text-[11px] text-slate-400">{row.email}</p>
                </div>
              </div>
            ),
          },
          { key: 'department', label: 'Department', render: (row) => <Badge tone="brand">{row.department}</Badge> },
          { key: 'designation', label: 'Designation', render: (row) => <span className="block max-w-[200px] truncate text-xs">{row.designation}</span> },
          { key: 'experience', label: 'Experience' },
          { key: 'published', label: 'Status', render: (row) => <Badge tone={row.published ? 'success' : 'neutral'}>{row.published ? 'Visible' : 'Hidden'}</Badge> },
        ]}
        fields={[
          { name: 'name', label: 'Full name', required: true },
          { name: 'designation', label: 'Designation', required: true },
          { name: 'department', label: 'Department', type: 'select', options: ['Computer Science', 'Design', 'Business', 'Data & AI', 'Engineering', 'Science'], required: true },
          { name: 'qualification', label: 'Qualification', required: true },
          { name: 'experience', label: 'Experience', placeholder: '12 years', required: true },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'phone', label: 'Phone' },
          { name: 'subjects', label: 'Subjects', type: 'tags', required: true, help: 'Separate subjects with commas.' },
          { name: 'photo', label: 'Photo', type: 'image', span: 2 },
          { name: 'bio', label: 'Short biography', type: 'textarea', rows: 4, span: 2 },
          { name: 'published', label: 'Visibility', type: 'checkbox', default: true, checkboxLabel: 'Show on the website' },
        ]}
      />
    </div>
  );
}

export function AdminGallery() {
  return (
    <div>
      <AdminHeader title="Gallery management" description="Upload campus photos and add video links. Media appears in the public gallery." />
      <CrudPage
        title="Gallery"
        hideHeader
        endpoint="/admin/gallery"
        collection="gallery"
        searchKeys={['title', 'category']}
        addLabel="Add media"
        columns={[
          {
            key: 'title',
            label: 'Item',
            render: (row) => (
              <div className="flex items-center gap-3">
                <img src={row.type === 'video' ? row.thumbnail : row.url} alt="" className="h-10 w-14 rounded object-cover" />
                <span className="block max-w-[200px] truncate font-medium">{row.title}</span>
              </div>
            ),
          },
          { key: 'type', label: 'Type', render: (row) => <Badge tone={row.type === 'video' ? 'purple' : 'brand'}>{row.type}</Badge> },
          { key: 'category', label: 'Category' },
          { key: 'createdAt', label: 'Added' },
        ]}
        fields={[
          { name: 'title', label: 'Title', required: true, span: 2 },
          { name: 'type', label: 'Media type', type: 'select', options: ['image', 'video'], default: 'image' },
          { name: 'category', label: 'Category', type: 'select', options: ['Events', 'Campus', 'Workshops', 'Achievements'], required: true },
          { name: 'url', label: 'Image or video URL', type: 'image', span: 2, required: true, help: 'Upload an image, or paste a hosted MP4 link for a video.' },
          { name: 'thumbnail', label: 'Video thumbnail', type: 'image', span: 2, help: 'Only needed for videos.' },
          { name: 'createdAt', label: 'Date', type: 'date', default: new Date().toISOString().slice(0, 10) },
        ]}
      />
    </div>
  );
}
