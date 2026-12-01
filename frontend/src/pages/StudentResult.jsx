import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './StudentResult.css';

function StudentResult() {
  const { uniqueLink } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [studentName, setStudentName] = useState('');

  useEffect(() => {
    const resultData = sessionStorage.getItem('examResult');
    const total = sessionStorage.getItem('totalQuestions');
    const name = sessionStorage.getItem('studentName');

    if (!resultData) {
      navigate(`/exam/${uniqueLink}`);
      return;
    }

    setResult(JSON.parse(resultData));
    setTotalQuestions(parseInt(total) || 0);
    setStudentName(name || 'Student');
  }, []);

  if (!result) {
    return (
      <div className="loading-page">
        <div className="loader"></div>
      </div>
    );
  }

  const correct = result.score;
  const incorrect = totalQuestions - correct;
  const percentage = result.percentage;
  const passed = percentage >= 50;

  const chartData = [
    { name: 'Correct', value: correct },
    { name: 'Incorrect', value: incorrect },
  ];

  const COLORS = ['#22C55E', '#EF4444'];

  const getGrade = () => {
    if (percentage >= 90) return { grade: 'A+', emoji: '🏆', msg: 'Outstanding!' };
    if (percentage >= 80) return { grade: 'A', emoji: '🌟', msg: 'Excellent!' };
    if (percentage >= 70) return { grade: 'B', emoji: '👏', msg: 'Great job!' };
    if (percentage >= 60) return { grade: 'C', emoji: '👍', msg: 'Good effort!' };
    if (percentage >= 50) return { grade: 'D', emoji: '📖', msg: 'You passed!' };
    return { grade: 'F', emoji: '💪', msg: 'Keep practicing!' };
  };

  const gradeInfo = getGrade();

  return (
    <div className="page-center">
      <div className="result-card animate-fade-in">
        <div className="result-header">
          <span className="navbar-brand" style={{ fontSize: '1.3rem' }}>Kuizu</span>
          <h1 className="result-title">Quiz Complete!</h1>
          <p className="text-muted">Great effort, {studentName}!</p>
        </div>

        {/* Grade Circle */}
        <div className={`grade-circle ${passed ? 'pass' : 'fail'}`}>
          <span className="grade-emoji">{gradeInfo.emoji}</span>
          <span className="grade-letter">{gradeInfo.grade}</span>
          <span className="grade-msg">{gradeInfo.msg}</span>
        </div>

        {/* Score Stats */}
        <div className="result-stats">
          <div className="result-stat">
            <span className="result-stat-value" style={{ color: 'var(--primary-light)' }}>
              {percentage.toFixed(1)}%
            </span>
            <span className="result-stat-label">Percentage</span>
          </div>
          <div className="result-stat">
            <span className="result-stat-value" style={{ color: 'var(--secondary)' }}>
              {correct}
            </span>
            <span className="result-stat-label">Correct</span>
          </div>
          <div className="result-stat">
            <span className="result-stat-value" style={{ color: 'var(--danger)' }}>
              {incorrect}
            </span>
            <span className="result-stat-label">Incorrect</span>
          </div>
          <div className="result-stat">
            <span className="result-stat-value">
              {totalQuestions}
            </span>
            <span className="result-stat-label">Total</span>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="result-chart">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                strokeWidth={0}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#F1F5F9',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '0.85rem', color: '#94A3B8' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Score bar */}
        <div className="result-bar-section">
          <div className="result-bar-label">
            <span>Score Progress</span>
            <span>{percentage.toFixed(1)}%</span>
          </div>
          <div className="result-progress-bar">
            <div
              className="result-progress-fill"
              style={{
                width: `${percentage}%`,
                background: passed
                  ? 'linear-gradient(90deg, #22C55E, #4ADE80)'
                  : 'linear-gradient(90deg, #EF4444, #F87171)',
              }}
            ></div>
          </div>
        </div>

        <div className="result-actions">
          <button className="btn btn-primary btn-lg btn-full" onClick={() => navigate('/')}>
            🏠 Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentResult;
