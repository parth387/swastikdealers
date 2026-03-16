import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { signUp, clearError, selectAuthLoading, selectAuthError, selectSignUpErrors, selectIsAuthenticated } from '../store/slices/authSlice';
import { validatePassword, getPasswordStrengthColor } from '../utils/passwordValidator';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import './auth.css';

function SignUp() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);
  const signUpErrors = useAppSelector(selectSignUpErrors);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const fieldError = (name) => {
    const e = signUpErrors?.[name];
    return Array.isArray(e) ? e.join(' ') : e;
  };
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    role: 'visitor', // Default role
    phone_number: '',
  });

  const [showRoleSelection, setShowRoleSelection] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Validate password in real-time
    if (name === 'password') {
      const validation = validatePassword(value);
      setPasswordValidation(validation);
    }
    
    // Clear error when user types
    if (error) {
      dispatch(clearError());
    }
  };

  const handleRoleSelect = (role) => {
    setFormData({
      ...formData,
      role: role,
    });
    setShowRoleSelection(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password strength
    const validation = validatePassword(formData.password);
    if (!validation.isValid) {
      setPasswordValidation(validation);
      return;
    }
    
    // Validate passwords match
    if (formData.password !== formData.password_confirm) {
      dispatch(clearError());
      return;
    }
    
    // Prepare signup data - include password_confirm for backend validation
    const signUpData = {
      username: formData.username,
      email: formData.email,
      password: formData.password,
      password_confirm: formData.password_confirm,
      first_name: formData.first_name || '',
      last_name: formData.last_name || '',
      role: formData.role,
      phone_number: formData.phone_number || '',
    };
    
    await dispatch(signUp(signUpData));
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-header">
          <h1>Join Swastik</h1>
          <p>Create an account to get started</p>
        </div>

        {/* Role Selection */}
        {showRoleSelection && (
          <div className="role-selection-section">
            <h3>I am a:</h3>
            <div className="role-options">
              <button
                type="button"
                className={`role-button ${formData.role === 'buyer' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('buyer')}
              >
                <span className="role-icon">🏠</span>
                <span className="role-label">Buyer</span>
                <span className="role-desc">Looking to buy properties</span>
              </button>
              <button
                type="button"
                className={`role-button ${formData.role === 'seller' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('seller')}
              >
                <span className="role-icon">💰</span>
                <span className="role-label">Seller</span>
                <span className="role-desc">Want to sell my property</span>
              </button>
              <button
                type="button"
                className={`role-button ${formData.role === 'visitor' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('visitor')}
              >
                <span className="role-icon">👀</span>
                <span className="role-label">Visitor</span>
                <span className="role-desc">Just browsing</span>
              </button>
              <button
                type="button"
                className={`role-button ${formData.role === 'agent' ? 'selected' : ''}`}
                onClick={() => handleRoleSelect('agent')}
              >
                <span className="role-icon">🤝</span>
                <span className="role-label">Agent</span>
                <span className="role-desc">Real estate agent</span>
              </button>
            </div>
          </div>
        )}

        {/* Sign Up Form */}
        {!showRoleSelection && (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="selected-role-badge">
              Selected: <strong>{formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}</strong>
              <button 
                type="button"
                className="change-role-btn"
                onClick={() => setShowRoleSelection(true)}
              >
                Change
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="first_name">First Name</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  placeholder="First name"
                />
              </div>
              <div className="form-group">
                <label htmlFor="last_name">Last Name</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  placeholder="Last name"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="username">Username *</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Choose a username"
                className={fieldError('username') ? 'invalid' : ''}
              />
              {fieldError('username') && <span className="field-error">{fieldError('username')}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your.email@example.com"
                className={fieldError('email') ? 'invalid' : ''}
              />
              {fieldError('email') && <span className="field-error">{fieldError('email')}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="phone_number">Phone Number</label>
              <input
                type="tel"
                id="phone_number"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="+91 1234567890"
              />
              {fieldError('phone_number') && <span className="field-error">{fieldError('phone_number')}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Create a strong password"
                  className={passwordValidation && !passwordValidation.isValid ? 'invalid' : ''}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {passwordValidation && (
                <div className="password-instructions">
                  <div className="password-strength">
                    <span>Strength: </span>
                    <span 
                      className="strength-indicator"
                      style={{ color: getPasswordStrengthColor(passwordValidation.strength) }}
                    >
                      {passwordValidation.strength.toUpperCase()}
                    </span>
                  </div>
                  <ul className="password-rules">
                    {Object.keys(passwordValidation.rules).map((rule) => (
                      <li
                        key={rule}
                        className={passwordValidation.rules[rule] ? 'valid' : 'invalid'}
                      >
                        {passwordValidation.rules[rule] ? '✓' : '✗'}{' '}
                        {rule === 'minLength' && 'At least 8 characters'}
                        {rule === 'hasUpperCase' && 'One uppercase letter'}
                        {rule === 'hasLowerCase' && 'One lowercase letter'}
                        {rule === 'hasNumber' && 'One number'}
                        {rule === 'hasSpecialChar' && 'One special character (!@#$%^&*)'}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {fieldError('password') && <span className="field-error">{fieldError('password')}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password_confirm">Confirm Password *</label>
              <div className="password-input-wrapper">
                <input
                  type={showPasswordConfirm ? "text" : "password"}
                  id="password_confirm"
                  name="password_confirm"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Confirm your password"
                  className={formData.password_confirm && formData.password !== formData.password_confirm ? 'invalid' : ''}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                  tabIndex={-1}
                >
                  {showPasswordConfirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {formData.password_confirm && formData.password !== formData.password_confirm && (
                <div className="password-error">Passwords do not match</div>
              )}
              {fieldError('password_confirm') && <span className="field-error">{fieldError('password_confirm')}</span>}
            </div>

            <button 
              type="submit" 
              className="auth-button"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>

            <div className="auth-footer">
              <p>
                Already have an account?{' '}
                <a href="/login" onClick={(e) => {
                  e.preventDefault();
                  navigate('/login');
                }}>
                  Sign In
                </a>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default SignUp;
