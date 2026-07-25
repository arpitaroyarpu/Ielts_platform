import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import TestList from './pages/TestList';
import TestDetail from './pages/TestDetail';
import TestTaker from './pages/TestTaker';
import StudentResult from './pages/StudentResult';
import StudentResults from './pages/StudentResults';
import Home from './pages/Home';
import Help from './pages/Help';
import BandCalculator from './pages/BandCalculator';
import Pricing from './pages/Pricing';
import Vocabulary from './pages/Vocabulary';
import BlogList from './pages/BlogList';
import BlogDetail from './pages/BlogDetail';
import Resources from './pages/Resources';
import PlaceholderPage from './pages/PlaceholderPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminLayout from './layouts/AdminLayout';
import IELTSTests from './pages/admin/IELTSTests';
import TestBuilder from './pages/admin/TestBuilder';
import SectionsManagement from './pages/admin/SectionsManagement';
import QuestionBank from './pages/admin/QuestionBank';
import StudentManagement from './pages/admin/StudentManagement';
import TeacherManagement from './pages/admin/TeacherManagement';
import BatchManagement from './pages/admin/BatchManagement';
import AiRubricSettings from './pages/admin/AiRubricSettings';
import EvaluationQueue from './pages/admin/EvaluationQueue';
import StudyMaterials from './pages/admin/StudyMaterials';
import VocabularyManagement from './pages/admin/VocabularyManagement';
import BlogManagement from './pages/admin/BlogManagement';
import Messages from './pages/admin/Messages';
import Announcements from './pages/admin/Announcements';
import Results from './pages/admin/Results';
import ResultDetails from './pages/admin/ResultDetails';
import Analytics from './pages/admin/Analytics';
import AdminUsers from './pages/admin/AdminUsers';
import RolesPermissions from './pages/admin/RolesPermissions';
import ActivityLogs from './pages/admin/ActivityLogs';
import SystemLogs from './pages/admin/SystemLogs';
import Settings from './pages/admin/Settings';
import Profile from './pages/Profile';
import AdminRoute from './components/AdminRoute';
import InstructorRoute from './components/InstructorRoute';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import ReloadOnBack from './components/ReloadOnBack';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherLayout from './layouts/TeacherLayout';
import ClientMaterials from './pages/ClientMaterials';
import ContactSupport from './pages/ContactSupport';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Allow admins to access student/teacher routes (requested feature)
  // if (user.role === 'admin') {
  //   return <Navigate to="/admin/dashboard" />;
  // }

  return <Layout>{children}</Layout>;
};

import StudentAnnouncements from './pages/StudentAnnouncements';
import StudentMessages from './pages/StudentMessages';

const PublicRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (user) {
    const role = String(user.role || '').toLowerCase();
    if (role === 'admin') {
      return <Navigate to="/admin/dashboard" />;
    } else if (role === 'instructor') {
      return <Navigate to="/instructor/dashboard" />;
    }
    return <Navigate to="/dashboard" />;
  }

  return children;
};

import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          <ScrollToTop />
          <ReloadOnBack />
          <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />
          <Route path="/test-page" element={<div className="p-10"><button className="bg-blue-500 p-4" onClick={() => alert('Clicked!')}>Click Me</button></div>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          <Route path="/tests" element={
            <ProtectedRoute>
              <TestList />
            </ProtectedRoute>
          } />

          <Route path="/tests/:id" element={
            <ProtectedRoute>
              <TestDetail />
            </ProtectedRoute>
          } />

          <Route path="/tests/:id/take" element={
            <ProtectedRoute>
              <TestTaker />
            </ProtectedRoute>
          } />

          <Route path="/announcements" element={
            <ProtectedRoute>
              <StudentAnnouncements />
            </ProtectedRoute>
          } />

          <Route path="/messages" element={
            <ProtectedRoute>
              <StudentMessages />
            </ProtectedRoute>
          } />

          {/* Instructor Routes */}
          <Route path="/instructor" element={
            <InstructorRoute>
              <TeacherLayout />
            </InstructorRoute>
          }>
             <Route index element={<Navigate to="/instructor/dashboard" replace />} />
             <Route path="dashboard" element={<TeacherDashboard />} />
             <Route path="evaluations" element={<EvaluationQueue />} />
             <Route path="speaking-evaluation" element={<EvaluationQueue />} />
             
             {/* Test Management */}
             <Route path="tests" element={<IELTSTests />} />
             <Route path="tests/builder/:testId" element={<TestBuilder />} />
             <Route path="sections" element={<SectionsManagement />} />
             <Route path="questions" element={<QuestionBank />} />
          </Route>

          <Route path="/results/:id" element={
            <ProtectedRoute>
              <StudentResult />
            </ProtectedRoute>
          } />

          <Route path="/results" element={
            <ProtectedRoute>
              <StudentResults />
            </ProtectedRoute>
          } />

          <Route path="/" element={
            <Layout>
              <Home />
            </Layout>
          } />

          <Route path="/help" element={<Layout><Help /></Layout>} />
          <Route path="/tools/band-calculator" element={<Layout><BandCalculator /></Layout>} />

          <Route path="/blogs" element={<Layout><BlogList /></Layout>} />
          <Route path="/blogs/:id" element={<Layout><BlogDetail /></Layout>} />

          <Route path="/vocabulary" element={
            <Layout>
              <Vocabulary />
            </Layout>
          } />

          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="teacher-panel" element={<TeacherDashboard />} />

            {/* Real routes replacing placeholders */}
            <Route path="tests" element={<IELTSTests />} />
            <Route path="tests/builder/:testId" element={<TestBuilder />} />
            <Route path="sections" element={<SectionsManagement />} />
            <Route path="questions" element={<QuestionBank />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="instructors" element={<TeacherManagement />} />
            <Route path="batches" element={<BatchManagement />} />

            {/* Evaluation & AI Routes */}
            <Route path="ai-settings" element={<AiRubricSettings />} />
            <Route path="evaluation-queue" element={<EvaluationQueue />} />
            <Route path="evaluation/writing" element={<EvaluationQueue />} /> {/* Reusing Queue for now */}
            <Route path="evaluation/speaking" element={<EvaluationQueue />} /> {/* Reusing Queue for now */}

            {/* Results & Reports Routes */}
            <Route path="results" element={<Results />} />
            <Route path="results/:id" element={<ResultDetails />} />
            <Route path="analytics" element={<Analytics />} />

            {/* Content & Resources Routes */}
            <Route path="materials" element={<StudyMaterials />} />
            <Route path="vocabulary" element={<VocabularyManagement />} />
            <Route path="blogs" element={<BlogManagement />} />
            <Route path="model-answers" element={<StudyMaterials initialCategory="model_answer" />} />
            <Route path="tips" element={<StudyMaterials initialCategory="tips" />} />
            <Route path="videos" element={<StudyMaterials initialType="video" />} />

            {/* Communication Routes */}
            <Route path="messages" element={<Messages />} />
            <Route path="announcements" element={<Announcements />} />

            {/* System & Security Routes */}
            <Route path="users" element={<AdminUsers />} />
            <Route path="roles" element={<RolesPermissions />} />
            <Route path="logs" element={<ActivityLogs />} />
            <Route path="system-logs" element={<SystemLogs />} />
            <Route path="settings" element={<Settings />} />

            <Route path="*" element={<div className="p-4">Page Under Construction</div>} />
          </Route>

          {/* Platform Pages */}
          <Route path="/features" element={<Layout><PlaceholderPage title="Features" description="Explore the powerful features that will help you ace the IELTS." /></Layout>} />
          <Route path="/pricing" element={<Layout><Pricing /></Layout>} />
          <Route path="/ai-tutor" element={<Layout><PlaceholderPage title="AI Tutor" description="Personalized AI feedback and practice features coming soon." /></Layout>} />
          <Route path="/mobile" element={<Layout><PlaceholderPage title="Mobile App" description="Study on the go with our upcoming mobile application." /></Layout>} />

          {/* Resource Pages */}
          <Route path="/resources" element={<Layout><Resources /></Layout>} />
          <Route path="/materials" element={<Layout><ClientMaterials /></Layout>} />
          <Route path="/blog" element={<Layout><PlaceholderPage title="Study Blog" description="Latest tips, strategies, and success stories." /></Layout>} />
          <Route path="/webinars" element={<Layout><PlaceholderPage title="Free Webinars" description="Join our expert tutors for live sessions." /></Layout>} />
          <Route path="/videos" element={<Layout><PlaceholderPage title="Video Lessons" description="Watch in-depth video tutorials covering all four sections of the IELTS exam." /></Layout>} />
          <Route path="/downloads" element={<Layout><PlaceholderPage title="Downloadable Guides" description="Get PDF cheat sheets, band score descriptors, and practice materials." /></Layout>} />
          <Route path="/community" element={<Layout><PlaceholderPage title="Community" description="Connect with fellow students and share your progress." /></Layout>} />

          {/* Company Pages */}
          <Route path="/about" element={<Layout><PlaceholderPage title="About Us" description="Learn more about our mission to democratize IELTS preparation." /></Layout>} />
          <Route path="/careers" element={<Layout><PlaceholderPage title="Careers" description="Join our team and help shape the future of education." /></Layout>} />
          <Route path="/contact" element={<Layout><ContactSupport /></Layout>} />
          <Route path="/partners" element={<Layout><PlaceholderPage title="Partners" description="Collaborate with us to reach more students." /></Layout>} />

          {/* Legal Pages */}
          <Route path="/privacy" element={<Layout><PlaceholderPage title="Privacy Policy" description="How we collect, use, and protect your data." /></Layout>} />
          <Route path="/terms" element={<Layout><PlaceholderPage title="Terms of Service" description="The rules and regulations for using our platform." /></Layout>} />
          <Route path="/cookies" element={<Layout><PlaceholderPage title="Cookie Policy" description="Information about how we use cookies." /></Layout>} />
        </Routes>
      </ThemeProvider>
    </AuthProvider>
  </Router>
  );
}

export default App;
