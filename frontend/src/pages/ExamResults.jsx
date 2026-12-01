import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getResults } from '../services/api';
import './ExamResults.css';

function ExamResults() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('percentage');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchResults();
  }, [examId]);

  const fetchResults = async () => {
    try {
      const res = await getResults(examId);
      setResults(res.data);
    } catch (err) {
      console.error('Failed to load results:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results
    .filter((r) => {
      const term = searchTerm.toLowerCase();
      return (
        r.student.name.toLowerCase().includes(term) ||
        r.student.prn.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      let valA, valB;
      if (sortBy === 'percentage') {
        valA = a.percentage;
        valB = b.percentage;
      } else if (sortBy === 'name') {
        valA = a.student.name.toLowerCase();
        valB = b.student.name.toLowerCase();
      } else {
        valA = a.score;
        valB = b.score;
      }

      if (sortOrder === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

  const avgPercentage = results.length > 0
    ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(1)
    : 0;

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
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/dashboard')}>
          ← Dashboard
        </button>
      </nav>

      <main className="results-content container-wide animate-fade-in">
        <div className="results-header">
          <div>
            <h1>Exam Results</h1>
            <p className="text-muted">Exam #{examId}</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="results-stats">
          <div className="result-stat-card">
            <span className="stat-value">{results.length}</span>
            <span className="stat-desc">Total Students</span>
          </div>
          <div className="result-stat-card">
            <span className="stat-value" style={{ color: 'var(--secondary)' }}>
              {avgPercentage}%
            </span>
            <span className="stat-desc">Average Score</span>
          </div>
          <div className="result-stat-card">
            <span className="stat-value" style={{ color: 'var(--accent)' }}>
              {results.filter((r) => r.percentage >= 50).length}
            </span>
            <span className="stat-desc">Passed (≥50%)</span>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h2>No submissions yet</h2>
            <p className="text-muted">Share the exam link with students to collect responses</p>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="results-filters">
              <input
                type="text"
                className="input-field"
                placeholder="🔍 Search by name or PRN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ maxWidth: 300 }}
              />
              <div className="filter-controls">
                <select
                  className="input-field"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ maxWidth: 160 }}
                >
                  <option value="percentage">Sort by Score</option>
                  <option value="name">Sort by Name</option>
                </select>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                  {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
                </button>
              </div>
            </div>

            {/* Results Table */}
            <div className="results-table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student Name</th>
                    <th>PRN</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.map((r, index) => (
                    <tr key={r.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.03}s` }}>
                      <td className="text-muted">{index + 1}</td>
                      <td className="student-name">{r.student.name}</td>
                      <td className="student-prn">{r.student.prn}</td>
                      <td>{r.score}</td>
                      <td>
                        <div className="percentage-cell">
                          <div className="mini-bar">
                            <div
                              className="mini-bar-fill"
                              style={{
                                width: `${r.percentage}%`,
                                background: r.percentage >= 50 ? 'var(--secondary)' : 'var(--danger)',
                              }}
                            ></div>
                          </div>
                          <span>{r.percentage.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${r.percentage >= 50 ? 'pass' : 'fail'}`}>
                          {r.percentage >= 50 ? 'Pass' : 'Fail'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default ExamResults;
