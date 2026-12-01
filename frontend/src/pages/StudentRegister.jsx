import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExamByLink, registerStudent } from '../services/api';
import './StudentRegister.css';

function StudentRegister() {
  const { uniqueLink } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [name, setName] = useState('');
  const [prn, setPrn] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchExam();
  }, [uniqueLink]);

  const fetchExam = async () => {
    try {
      const res = await getExamByLink(uniqueLink);
      setExam(res.data);
    } catch (err) {
      setError('Exam not found. Please check the link.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await registerStudent({ name, prn });
      // Store student info for the quiz
      sessionStorage.setItem('studentId', res.data.id);
      sessionStorage.setItem('studentName', res.data.name);
      sessionStorage.setItem('examData', JSON.stringify(exam));
      navigate(`/exam/${uniqueLink}/attempt`);
    } catch (err) {
      alert('Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loader"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-center">
        <div className="error-card animate-fade-in">
          <div className="error-icon">😕</div>
          <h2>Exam Not Found</h2>
          <p className="text-muted">{error}</p>
          <button className="btn btn-primary mt-lg" onClick={() => navigate('/')}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-center">
      <div className="student-register-card animate-fade-in">
        <div className="register-header">
          <span className="navbar-brand" style={{ fontSize: '1.5rem' }}>Kuizu</span>
          <div className="exam-info-badge">
            <h2>{exam.exam.title}</h2>
            {exam.exam.description && (
              <p className="text-muted">{exam.exam.description}</p>
            )}
          </div>
          <div className="exam-meta">
            <span className="meta-item">⏱ {exam.exam.timer} min</span>
            <span className="meta-item">📋 {exam.questions.length} questions</span>
          </div>
        </div>

        <div className="register-divider">
          <span>Enter your details to begin</span>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          <div className="input-group">
            <label htmlFor="student-name">Full Name *</label>
            <input
              id="student-name"
              type="text"
              className="input-field"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="input-group">
            <label htmlFor="student-prn">PRN Number *</label>
            <input
              id="student-prn"
              type="text"
              className="input-field"
              placeholder="Enter your PRN"
              value={prn}
              onChange={(e) => setPrn(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
            {submitting ? 'Registering...' : '🚀 Start Exam'}
          </button>
        </form>

        <p className="register-note">
          ⚠️ You will have <strong>{exam.exam.timer} minutes</strong> once you start.
          Make sure you're ready!
        </p>
      </div>
    </div>
  );
}

export default StudentRegister;
