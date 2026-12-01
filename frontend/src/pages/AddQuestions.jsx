import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { addQuestion } from '../services/api';
import './AddQuestions.css';

function AddQuestions() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({
    type: 'MCQ',
    text: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    right1: '',
    right2: '',
    right3: '',
    right4: '',
    correctAnswer: '',
    hint: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');

    try {
      let finalCorrectAnswer = form.correctAnswer;
      if (form.type === 'MATCH_THE_PAIR') {
        finalCorrectAnswer = [form.right1, form.right2, form.right3, form.right4].join(',');
      }

      const questionData = {
        ...form,
        correctAnswer: finalCorrectAnswer,
        exam: { id: parseInt(examId) },
      };

      // Clean up auxiliary fields to prevent sending them to backend
      delete questionData.right1;
      delete questionData.right2;
      delete questionData.right3;
      delete questionData.right4;

      const res = await addQuestion(questionData);
      setQuestions((prev) => [...prev, res.data]);
      setForm({
        type: 'MCQ',
        text: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        right1: '',
        right2: '',
        right3: '',
        right4: '',
        correctAnswer: '',
        hint: '',
      });
      setSuccess('Question added successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      alert('Failed to add question');
    } finally {
      setLoading(false);
    }
  };

  const options = ['option1', 'option2', 'option3', 'option4'];
  const optionLabels = ['A', 'B', 'C', 'D'];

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

      <main className="questions-content container">
        <div className="questions-header animate-fade-in">
          <h1>Add Questions</h1>
          <p className="text-muted">
            Exam #{examId} • {questions.length} question{questions.length !== 1 ? 's' : ''} added
          </p>
        </div>

        {success && (
          <div className="toast toast-success animate-slide-up">
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="question-form animate-fade-in">
          <div className="input-group">
            <label htmlFor="q-type">Question Type *</label>
            <select
              id="q-type"
              className="input-field"
              value={form.type}
              onChange={(e) => handleChange('type', e.target.value)}
              required
            >
              <option value="MCQ">Multiple Choice (MCQ)</option>
              <option value="MATCH_THE_PAIR">Match the Pairs</option>
              <option value="DRAG_AND_DROP">Drag and Drop the Answer</option>
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="q-text">Question Text *</label>
            <textarea
              id="q-text"
              className="input-field"
              placeholder={
                form.type === 'DRAG_AND_DROP'
                  ? "Enter question. Use '[blank]' for the blank space (e.g. 'The capital of France is [blank].')"
                  : "Enter your question..."
              }
              value={form.text}
              onChange={(e) => handleChange('text', e.target.value)}
              required
              rows="3"
            />
          </div>

          {form.type === 'MATCH_THE_PAIR' ? (
            <div className="match-pairs-definition">
              <h3 className="section-title">Define Pairs</h3>
              <p className="section-desc">
                Enter the left item and its correct corresponding match on the right.
              </p>
              {[1, 2, 3, 4].map((num) => (
                <div key={num} className="pair-definition-row">
                  <div className="input-group flex-1">
                    <label>Left Item {num} *</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder={`Left Item ${num}`}
                      value={form[`option${num}`]}
                      onChange={(e) => handleChange(`option${num}`, e.target.value)}
                      required
                    />
                  </div>
                  <div className="pair-connector">➔</div>
                  <div className="input-group flex-1">
                    <label>Correct Match {num} *</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder={`Correct Match ${num}`}
                      value={form[`right${num}`]}
                      onChange={(e) => handleChange(`right${num}`, e.target.value)}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="options-grid">
                {options.map((opt, i) => (
                  <div key={opt} className="option-input-group">
                    <label htmlFor={`q-${opt}`}>
                      <span className="option-letter">{optionLabels[i]}</span>
                      Option {i + 1} *
                    </label>
                    <input
                      id={`q-${opt}`}
                      type="text"
                      className="input-field"
                      placeholder={`Option ${optionLabels[i]}`}
                      value={form[opt]}
                      onChange={(e) => handleChange(opt, e.target.value)}
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="input-group">
                <label htmlFor="q-correct">Correct Answer *</label>
                <select
                  id="q-correct"
                  className="input-field"
                  value={form.correctAnswer}
                  onChange={(e) => handleChange('correctAnswer', e.target.value)}
                  required
                >
                  <option value="">Select correct answer</option>
                  {options.map((opt, i) => (
                    form[opt] && (
                      <option key={opt} value={form[opt]}>
                        {optionLabels[i]}: {form[opt]}
                      </option>
                    )
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="input-group">
            <label htmlFor="q-hint">Hint (optional)</label>
            <input
              id="q-hint"
              type="text"
              className="input-field"
              placeholder="Add a helpful hint..."
              value={form.hint}
              onChange={(e) => handleChange('hint', e.target.value)}
            />
          </div>

          <div className="question-form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Adding...' : '➕ Add Question'}
            </button>
            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={() => navigate('/admin/dashboard')}
            >
              ✅ Done
            </button>
          </div>
        </form>

        {/* Added questions list */}
        {questions.length > 0 && (
          <div className="added-questions mt-xl">
            <h3>Added Questions</h3>
            <div className="question-list">
              {questions.map((q, i) => (
                <div key={q.id} className="question-item animate-slide-up">
                  <span className="q-number">{i + 1}</span>
                  <div className="q-content">
                    <span className="q-type-badge">{q.type}</span>
                    <p className="q-text">{q.text}</p>
                    {q.type === 'MATCH_THE_PAIR' ? (
                      <div className="q-pairs-preview">
                        {q.correctAnswer && q.correctAnswer.split(',').map((rightVal, idx) => (
                          <div key={idx} className="preview-pair">
                            <span className="left-preview">{q[`option${idx + 1}`]}</span>
                            <span className="arrow-preview">➔</span>
                            <span className="right-preview">{rightVal}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="q-options-preview">
                        <span className={q.correctAnswer === q.option1 ? 'correct-option' : ''}>A: {q.option1}</span>
                        <span className={q.correctAnswer === q.option2 ? 'correct-option' : ''}>B: {q.option2}</span>
                        <span className={q.correctAnswer === q.option3 ? 'correct-option' : ''}>C: {q.option3}</span>
                        <span className={q.correctAnswer === q.option4 ? 'correct-option' : ''}>D: {q.option4}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AddQuestions;
