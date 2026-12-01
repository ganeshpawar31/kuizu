import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createExam } from '../services/api';
import './CreateExam.css';

function CreateExam() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timer, setTimer] = useState(10);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createExam({ title, description, timer });
      setCreated(res.data);
    } catch (err) {
      alert('Failed to create exam');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    const fullUrl = `${window.location.origin}/exam/${created.uniqueLink}`;
    navigator.clipboard.writeText(fullUrl);
    alert('Link copied!');
  };

  if (created) {
    return (
      <div className="page-center">
        <div className="create-success animate-fade-in">
          <div className="success-icon">✅</div>
          <h2>Exam Created!</h2>
          <p className="text-muted">Share this link with your students</p>

          <div className="link-box">
            <code>{window.location.origin}/exam/{created.uniqueLink}</code>
            <button className="btn btn-primary btn-sm" onClick={copyLink}>
              📋 Copy
            </button>
          </div>

          <div className="success-details">
            <div className="detail-item">
              <span className="detail-label">Title</span>
              <span className="detail-value">{created.title}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Timer</span>
              <span className="detail-value">{created.timer} minutes</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Exam Code</span>
              <span className="detail-value" style={{ fontFamily: 'monospace', color: 'var(--accent)' }}>
                {created.uniqueLink}
              </span>
            </div>
          </div>

          <div className="success-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/admin/exam/${created.id}/questions`)}
            >
              📝 Add Questions
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate('/admin/dashboard')}
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <nav className="navbar">
        <span className="navbar-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Kuizu
        </span>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/dashboard')}>
          ← Dashboard
        </button>
      </nav>

      <main className="create-exam-content container animate-fade-in">
        <h1>Create New Exam</h1>
        <p className="text-muted mb-lg">Set up your quiz details below</p>

        <form onSubmit={handleSubmit} className="create-exam-form">
          <div className="input-group">
            <label htmlFor="exam-title">Exam Title *</label>
            <input
              id="exam-title"
              type="text"
              className="input-field"
              placeholder="e.g., Java Fundamentals Quiz"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="input-group">
            <label htmlFor="exam-desc">Description (optional)</label>
            <textarea
              id="exam-desc"
              className="input-field"
              placeholder="Brief description of the exam..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="3"
            />
          </div>

          <div className="input-group">
            <label htmlFor="exam-timer">Timer (minutes) *</label>
            <input
              id="exam-timer"
              type="number"
              className="input-field"
              min="1"
              max="180"
              value={timer}
              onChange={(e) => setTimer(parseInt(e.target.value) || 1)}
              required
            />
            <span className="input-hint">Students will have {timer} minute{timer !== 1 ? 's' : ''} to complete</span>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
            {loading ? 'Creating...' : '🚀 Create Exam'}
          </button>
        </form>
      </main>
    </div>
  );
}

export default CreateExam;
