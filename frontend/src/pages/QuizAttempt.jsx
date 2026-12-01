import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { submitExam } from '../services/api';
import './QuizAttempt.css';

function QuizAttempt() {
  const { uniqueLink } = useParams();
  const navigate = useNavigate();
  const [examData, setExamData] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef(null);

  const [selectedLeftIdx, setSelectedLeftIdx] = useState(null);

  useEffect(() => {
    const data = sessionStorage.getItem('examData');
    if (!data) {
      navigate(`/exam/${uniqueLink}`);
      return;
    }
    const parsed = JSON.parse(data);
    setExamData(parsed);
    setTimeLeft(parsed.exam.timer * 60); // convert to seconds
  }, []);

  useEffect(() => {
    setSelectedLeftIdx(null);
  }, [currentIndex]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timeLeft > 0, submitted]);

  // Auto-submit on timer expiry
  useEffect(() => {
    if (timeLeft === 0 && examData && !submitted) {
      handleSubmit();
    }
  }, [timeLeft]);

  const handleSelectAnswer = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const getMatch = (leftItemIndex, questionId) => {
    const answerStr = answers[questionId];
    if (!answerStr) return null;
    const split = answerStr.split(',');
    return split[leftItemIndex] || null;
  };

  const setMatch = (leftItemIndex, rightItem, questionId) => {
    const currentMatches = answers[questionId] ? answers[questionId].split(',') : ['', '', '', ''];
    while (currentMatches.length < 4) {
      currentMatches.push('');
    }
    currentMatches[leftItemIndex] = rightItem;
    handleSelectAnswer(questionId, currentMatches.join(','));
  };

  const handleSubmit = useCallback(async () => {
    if (submitted || submitting) return;
    setSubmitting(true);
    setSubmitted(true);
    clearInterval(timerRef.current);

    try {
      const studentId = sessionStorage.getItem('studentId');
      const submission = {
        studentId: parseInt(studentId),
        examId: examData.exam.id,
        answers: answers,
      };
      const res = await submitExam(submission);

      // Store result and navigate
      sessionStorage.setItem('examResult', JSON.stringify(res.data));
      sessionStorage.setItem('totalQuestions', examData.questions.length.toString());
      navigate(`/exam/${uniqueLink}/result`);
    } catch (err) {
      alert('Submission failed! Please try again.');
      setSubmitted(false);
      setSubmitting(false);
    }
  }, [answers, examData, submitted, submitting]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getTimerClass = () => {
    if (!examData) return 'timer';
    const totalSeconds = examData.exam.timer * 60;
    const ratio = timeLeft / totalSeconds;
    if (ratio <= 0.1) return 'timer danger';
    if (ratio <= 0.25) return 'timer warning';
    return 'timer';
  };

  if (!examData) {
    return (
      <div className="loading-page">
        <div className="loader"></div>
      </div>
    );
  }

  const questions = examData.questions;
  const question = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  
  const answeredCount = Object.entries(answers).filter(([qid, ans]) => {
    if (!ans) return false;
    if (ans.includes(',')) {
      return ans.split(',').some(x => x.trim() !== '');
    }
    return true;
  }).length;

  const renderQuestionBody = () => {
    const type = question.type || 'MCQ';

    if (type === 'DRAG_AND_DROP') {
      const parts = question.text.split('[blank]');
      return (
        <div className="drag-drop-question">
          <h2 className="question-text drag-drop-prompt">
            {parts[0]}
            <span
              className={`drop-slot ${answers[question.id] ? 'filled' : 'empty'}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const data = e.dataTransfer.getData('text/plain');
                handleSelectAnswer(question.id, data);
              }}
            >
              {answers[question.id] || "Drag answer here"}
            </span>
            {parts[1]}
          </h2>

          {question.hint && (
            <div className="question-hint">💡 Hint: {question.hint}</div>
          )}

          <div className="drag-pool">
            {[question.option1, question.option2, question.option3, question.option4].map((option, i) => {
              const isSelected = answers[question.id] === option;
              return (
                <div
                  key={i}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', option);
                  }}
                  onClick={() => handleSelectAnswer(question.id, option)}
                  className={`drag-tile ${isSelected ? 'selected' : ''}`}
                >
                  {option}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (type === 'MATCH_THE_PAIR') {
      return (
        <div className="match-pair-question">
          <h2 className="question-text">{question.text}</h2>
          {question.hint && (
            <div className="question-hint">💡 Hint: {question.hint}</div>
          )}

          <p className="match-instruction">
            Drag items from the right to the slots on the left, or click a Left item, then click a Right item to link them.
          </p>

          <div className="match-container">
            <div className="match-left-list">
              {[question.option1, question.option2, question.option3, question.option4].map((leftVal, idx) => {
                const matchedRight = getMatch(idx, question.id);
                const isSelected = selectedLeftIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`match-row-left ${isSelected ? 'selected-left' : ''}`}
                    onClick={() => setSelectedLeftIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const data = e.dataTransfer.getData('text/plain');
                      setMatch(idx, data, question.id);
                    }}
                  >
                    <span className="left-text">{leftVal}</span>
                    <span className="match-arrow">➔</span>
                    <div className={`match-slot ${matchedRight ? 'filled' : 'empty'}`}>
                      {matchedRight || "Drop match here"}
                      {matchedRight && (
                        <button
                          type="button"
                          className="clear-match-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMatch(idx, '', question.id);
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="match-right-pool">
              <h3>Right Side Options</h3>
              <div className="right-pool-items">
                {(question.rightOptions || []).map((rightVal, idx) => {
                  const isMatched = answers[question.id] && answers[question.id].split(',').includes(rightVal);
                  return (
                    <div
                      key={idx}
                      draggable={!isMatched}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', rightVal);
                      }}
                      onClick={() => {
                        if (!isMatched && selectedLeftIdx !== null) {
                          setMatch(selectedLeftIdx, rightVal, question.id);
                          setSelectedLeftIdx(null);
                        }
                      }}
                      className={`right-pool-tile ${isMatched ? 'used' : ''}`}
                    >
                      {rightVal}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Default MCQ
    return (
      <div className="mcq-question">
        <h2 className="question-text">{question.text}</h2>

        {question.hint && (
          <div className="question-hint">💡 Hint: {question.hint}</div>
        )}

        <div className="answer-grid">
          {[question.option1, question.option2, question.option3, question.option4].map((option, i) => {
            const labels = ['A', 'B', 'C', 'D'];
            const isSelected = answers[question.id] === option;
            return (
              <button
                key={i}
                className={`answer-tile ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectAnswer(question.id, option)}
              >
                <span className="answer-label">{labels[i]}</span>
                <span className="answer-text">{option}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="quiz-page">
      {/* Top bar */}
      <div className="quiz-topbar">
        <div className="quiz-topbar-left">
          <span className="navbar-brand" style={{ fontSize: '1.2rem' }}>Kuizu</span>
          <span className="quiz-question-count">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
        <div className={getTimerClass()}>
          ⏱ {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
      </div>

      {/* Question area */}
      <main className="quiz-main container">
        <div className="question-card animate-fade-in" key={question.id}>
          <div className="question-number">Question {currentIndex + 1}</div>
          {renderQuestionBody()}
        </div>

        {/* Navigation */}
        <div className="quiz-nav">
          <button
            className="btn btn-secondary"
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
          >
            ← Previous
          </button>

          <div className="quiz-dots">
            {questions.map((q, i) => (
              <button
                key={q.id}
                className={`quiz-dot ${i === currentIndex ? 'current' : ''} ${answers[q.id] ? 'answered' : ''}`}
                onClick={() => setCurrentIndex(i)}
                title={`Question ${i + 1}`}
              />
            ))}
          </div>

          {currentIndex < questions.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
            >
              Next →
            </button>
          ) : (
            <button
              className="btn btn-success"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : `✅ Submit (${answeredCount}/${questions.length})`}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default QuizAttempt;
