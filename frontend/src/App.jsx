import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import CreateExam from './pages/CreateExam';
import AddQuestions from './pages/AddQuestions';
import ExamResults from './pages/ExamResults';
import StudentRegister from './pages/StudentRegister';
import QuizAttempt from './pages/QuizAttempt';
import StudentResult from './pages/StudentResult';
import LandingPage from './pages/LandingPage';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/create-exam" element={<CreateExam />} />
        <Route path="/admin/exam/:examId/questions" element={<AddQuestions />} />
        <Route path="/admin/exam/:examId/results" element={<ExamResults />} />

        {/* Student */}
        <Route path="/exam/:uniqueLink" element={<StudentRegister />} />
        <Route path="/exam/:uniqueLink/attempt" element={<QuizAttempt />} />
        <Route path="/exam/:uniqueLink/result" element={<StudentResult />} />
      </Routes>
    </Router>
  );
}

export default App;
