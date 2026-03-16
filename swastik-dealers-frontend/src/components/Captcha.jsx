import { useState, useEffect } from 'react';
import './captcha.css';

function Captcha({ onVerify, onCancel }) {
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    generateQuestion();
  }, []);

  const generateQuestion = () => {
    const n1 = Math.floor(Math.random() * 20) + 1;
    const n2 = Math.floor(Math.random() * 20) + 1;
    setNum1(n1);
    setNum2(n2);
    setAnswer('');
    setError('');
    setIsVerified(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const userAnswer = parseInt(answer);
    const correctAnswer = num1 + num2;

    if (isNaN(userAnswer)) {
      setError('Please enter a valid number');
      return;
    }

    if (userAnswer === correctAnswer) {
      setIsVerified(true);
      setError('');
      setTimeout(() => {
        onVerify();
      }, 500);
    } else {
      setError('Incorrect answer. Please try again.');
      setAnswer('');
      generateQuestion();
    }
  };

  return (
    <div className="captcha-overlay">
      <div className="captcha-modal">
        <div className="captcha-header">
          <h2>Verify You're Human</h2>
          <p>Please solve this simple math problem to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="captcha-form">
          <div className="captcha-question">
            <div className="math-problem">
              <span className="number">{num1}</span>
              <span className="operator">+</span>
              <span className="number">{num2}</span>
              <span className="equals">=</span>
              <input
                type="number"
                className="captcha-input"
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  setError('');
                }}
                placeholder="?"
                required
                autoFocus
                disabled={isVerified}
              />
            </div>
          </div>

          {error && <div className="captcha-error">{error}</div>}
          {isVerified && (
            <div className="captcha-success">
              ✓ Verification successful! Redirecting...
            </div>
          )}

          <div className="captcha-actions">
            <button
              type="button"
              className="captcha-button secondary"
              onClick={generateQuestion}
              disabled={isVerified}
            >
              New Question
            </button>
            <button
              type="submit"
              className="captcha-button primary"
              disabled={isVerified}
            >
              {isVerified ? 'Verified!' : 'Verify'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Captcha;
