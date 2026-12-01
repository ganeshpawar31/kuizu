import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllExams } from '../services/api';
import './AdminDashboard.css';

function AdminDashboard() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const adminUsername = localStorage.getItem('adminUsername');

  useEffect(() => {
    if (!adminUsername) {
      navigate('/admin/login');
      return;
    }
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await getAllExams();
      setExams(res.data);
    } catch (err) {
      console.error('Failed to load exams:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminId');
    localStorage.removeItem('adminUsername');
    navigate('/admin/login');
  };

  const copyLink = (link) => {
    const fullUrl = `${window.location.origin}/exam/${link}`;
    navigator.clipboard.writeText(fullUrl);
    alert('Link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="page">
      <nav className="navbar">
        <span className="navbar-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Kuizu
        </span>
        <div className="navbar-actions">
          <span className="admin-greeting">👋 {adminUsername}</span>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="dashboard-content container-wide">
        <div className="dashboard-header animate-fade-in">
          <div>
            <h1>Your Exams</h1>
            <p className="text-muted">Manage quizzes and track student performance</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/admin/create-exam')}>
            ＋ Create Exam
          </button>
        </div>

        {exams.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <div className="empty-icon">📝</div>
            <h2>No exams yet</h2>
            <p className="text-muted">Create your first quiz to get started</p>
            <button className="btn btn-primary btn-lg mt-lg" onClick={() => navigate('/admin/create-exam')}>
              🚀 Create Your First Exam
            </button>
          </div>
        ) : (
          <div className="exam-grid">
            {exams.map((exam, index) => (
              <div
                key={exam.id}
                className="exam-card animate-slide-up"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="exam-card-header">
                  <h3>{exam.title}</h3>
                  <span className="exam-timer-badge">⏱ {exam.timer} min</span>
                </div>
                {exam.description && (
                  <p className="exam-card-desc">{exam.description}</p>
                )}
                <div className="exam-card-stats">
                  <div className="exam-stat">
                    <span className="stat-number">{exam.studentCount}</span>
                    <span className="stat-label">Students</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-code">{exam.uniqueLink}</span>
                    <span className="stat-label">Code</span>
                  </div>
                </div>
                <div className="exam-card-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/admin/exam/${exam.id}/questions`)}
                  >
                    📋 Questions
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/admin/exam/${exam.id}/results`)}
                  >
                    📊 Results
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => copyLink(exam.uniqueLink)}
                  >
                    🔗 Copy Link
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
