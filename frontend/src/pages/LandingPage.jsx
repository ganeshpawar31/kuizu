import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      {/* Background decoration */}
      <div className="landing-bg-orb landing-bg-orb-1"></div>
      <div className="landing-bg-orb landing-bg-orb-2"></div>
      <div className="landing-bg-orb landing-bg-orb-3"></div>

      <div className="landing-content animate-fade-in">
        <div className="landing-badge">⚡ Fast • Fun • Interactive</div>
        <h1 className="landing-title">
          Welcome to <span className="landing-brand">Kuizu</span>
        </h1>
        <p className="landing-subtitle">
          Create quizzes in minutes, share with a link, and get instant results.
          The smartest way to assess knowledge.
        </p>

        <div className="landing-features">
          <div className="landing-feature-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="feature-icon">🎯</div>
            <h3>Create Exams</h3>
            <p>Build MCQ quizzes with timer, hints, and instant sharing</p>
          </div>
          <div className="landing-feature-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="feature-icon">🔗</div>
            <h3>Share Instantly</h3>
            <p>Students join via unique link — no login required</p>
          </div>
          <div className="landing-feature-card animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="feature-icon">📊</div>
            <h3>Track Results</h3>
            <p>View scores, percentages, and visual analytics in real-time</p>
          </div>
        </div>

        <div className="landing-actions">
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/admin/login')}>
            🚀 Admin Login
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => {
            const link = prompt('Enter exam link code:');
            if (link) navigate(`/exam/${link}`);
          }}>
            📝 Join a Quiz
          </button>
        </div>

        <p className="landing-footer-text">
          Built for teachers & students. Zero friction assessment.
        </p>
      </div>
    </div>
  );
}

export default LandingPage;
