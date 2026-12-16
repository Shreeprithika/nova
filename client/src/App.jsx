import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { RequireAuth } from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import About from './pages/About.jsx';
import Faculty from './pages/Faculty.jsx';
import Gallery from './pages/Gallery.jsx';
import Contact from './pages/Contact.jsx';
import SearchResults from './pages/SearchResults.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import { ForgotPassword, ResetPassword } from './pages/PasswordPages.jsx';
import NotFound from './pages/NotFound.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import ApplyCourse from './pages/student/Apply.jsx';

import AdminLayout from './components/admin/AdminLayout.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import { AdminHome, AdminAbout } from './pages/admin/AdminContent.jsx';
import { AdminCourses, AdminFaculty, AdminGallery } from './pages/admin/AdminCatalog.jsx';
import AdminApplications from './pages/admin/AdminApplications.jsx';
import AdminStudents from './pages/admin/AdminStudents.jsx';
import AdminLeaderboard from './pages/admin/AdminLeaderboard.jsx';
import { AdminMessages, AdminNotifications } from './pages/admin/AdminComms.jsx';
import { AdminUsers, AdminActivity } from './pages/admin/AdminUsers.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:slug" element={<CourseDetail />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="about" element={<About />} />
        <Route path="faculty" element={<Faculty />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="contact" element={<Contact />} />
        <Route path="search" element={<SearchResults />} />
        <Route
          path="apply"
          element={
            <RequireAuth>
              <ApplyCourse />
            </RequireAuth>
          }
        />
        <Route
          path="dashboard"
          element={
            <RequireAuth>
              <StudentDashboard />
            </RequireAuth>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="admin/login" element={<AdminLogin />} />
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="home" element={<AdminHome />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="leaderboard" element={<AdminLeaderboard />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="faculty" element={<AdminFaculty />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="about" element={<AdminAbout />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="*" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}
