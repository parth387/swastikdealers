import { useState, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectUser, updateUser } from '../store/slices/authSlice';
import { authAPI } from '../store/services/api';
import { FaUser, FaEnvelope, FaPhone, FaIdCard, FaShieldAlt, FaCalendarAlt, FaEdit, FaGlobe, FaMoon, FaSun } from 'react-icons/fa';
import GoogleRecaptcha from '../components/GoogleRecaptcha';
import Captcha from '../components/Captcha';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import './profile.css';

const hasRecaptchaKey = Boolean(import.meta.env.VITE_RECAPTCHA_SITE_KEY);

function Profile() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const { t, lang, setLanguage, languageNames, supportedLanguages } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showLanguageRecovery, setShowLanguageRecovery] = useState(false);
  const [verifyStep, setVerifyStep] = useState('captcha'); // 'captcha' | 'otp'
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifySending, setVerifySending] = useState(false);

  if (!user) {
    return (
      <div className="profile-container">
        <div className="not-signed-in">
          <h2>Please sign in to view your profile</h2>
          <a href="/login">Sign In</a>
        </div>
      </div>
    );
  }

  const getRoleIcon = (role) => {
    switch(role) {
      case 'buyer': return '🏠';
      case 'seller': return '💰';
      case 'agent': return '🤝';
      case 'visitor': return '👀';
      default: return '👤';
    }
  };

  const handleCaptchaSuccess = useCallback(async () => {
    setVerifySending(true);
    setOtpError('');
    const { error: err } = await authAPI.sendOtp();
    setVerifySending(false);
    if (err) {
      setOtpError(err?.data?.error || err?.detail || 'Failed to send OTP.');
      setVerifyStep('otp'); // show error in OTP step so user can cancel or retry
      return;
    }
    setOtpSent(true);
    setVerifyStep('otp');
  }, []);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    if (!otpValue.trim()) {
      setOtpError('Please enter the OTP.');
      return;
    }
    setOtpLoading(true);
    const { data, error: err } = await authAPI.verifyOtp(otpValue.trim());
    setOtpLoading(false);
    if (err) {
      setOtpError(err?.data?.error || err?.detail || 'Invalid or expired OTP.');
      return;
    }
    if (data?.user) {
      dispatch(updateUser(data.user));
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const parsed = JSON.parse(userStr);
          localStorage.setItem('user', JSON.stringify({ ...parsed, ...data.user }));
        } catch (_) {}
      }
    }
    setShowVerifyModal(false);
    setVerifyStep('captcha');
    setOtpValue('');
    setOtpSent(false);
  };

  const closeVerifyModal = () => {
    setShowVerifyModal(false);
    setVerifyStep('captcha');
    setOtpValue('');
    setOtpError('');
    setOtpSent(false);
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          <div className="avatar-circle">
            {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
          </div>
          <div className="role-indicator">{getRoleIcon(user.role)}</div>
        </div>
        <h1>{user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username}</h1>
        <p className="profile-subtitle">{user.email}</p>
        <div className="profile-role-badge">
          {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Visitor'}
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <div className="section-header">
            <FaIdCard className="section-icon" />
            <h2>{t('personalInfo')}</h2>
          </div>
          <div className="profile-info">
            <div className="info-item">
              <div className="info-icon">
                <FaUser />
              </div>
              <div className="info-content">
                <label>Username</label>
                <span>{user.username || 'N/A'}</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">
                <FaEnvelope />
              </div>
              <div className="info-content">
                <label>Email</label>
                <span>{user.email || 'N/A'}</span>
              </div>
            </div>
            {user.first_name && (
              <div className="info-item">
                <div className="info-icon">
                  <FaIdCard />
                </div>
                <div className="info-content">
                  <label>First Name</label>
                  <span>{user.first_name}</span>
                </div>
              </div>
            )}
            {user.last_name && (
              <div className="info-item">
                <div className="info-icon">
                  <FaIdCard />
                </div>
                <div className="info-content">
                  <label>Last Name</label>
                  <span>{user.last_name}</span>
                </div>
              </div>
            )}
            {user.phone_number && (
              <div className="info-item">
                <div className="info-icon">
                  <FaPhone />
                </div>
                <div className="info-content">
                  <label>Phone Number</label>
                  <span>{user.phone_number}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="profile-section">
          <div className="section-header">
            <FaGlobe className="section-icon" />
            <h2>{t('language')}</h2>
          </div>
          <div className="profile-info">
            <div className="info-item">
              <div className="info-icon">
                <FaGlobe />
              </div>
              <div className="info-content profile-setting-row">
                <label>{t('selectLanguage')}</label>
                <select
                  value={lang}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="profile-select"
                  aria-label={t('selectLanguage')}
                >
                  {supportedLanguages.map((code) => (
                    <option key={code} value={code}>
                      {languageNames[code]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="profile-recovery-hint">
              <button type="button" className="profile-recovery-btn" onClick={() => setShowLanguageRecovery(!showLanguageRecovery)}>
                {t('dontUnderstand')}
              </button>
            </p>
            {showLanguageRecovery && (
              <div className="language-recovery-box">
                <p className="language-recovery-title">{t('whichLanguagePrefer')}</p>
                <div className="language-recovery-options">
                  {supportedLanguages.map((code) => (
                    <button
                      key={code}
                      type="button"
                      className="language-option-btn"
                      onClick={() => { setLanguage(code); setShowLanguageRecovery(false); }}
                    >
                      {languageNames[code]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="profile-section">
          <div className="section-header">
            {theme === 'dark' ? <FaMoon className="section-icon" /> : <FaSun className="section-icon" />}
            <h2>{t('theme')}</h2>
          </div>
          <div className="profile-info">
            <div className="info-item profile-setting-row">
              <div className="info-icon">
                {theme === 'dark' ? <FaMoon /> : <FaSun />}
              </div>
              <div className="info-content" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <label>{t('theme')}</label>
                <div className="theme-toggle-wrap">
                  <button
                    type="button"
                    className={`theme-toggle-btn ${theme === 'light' ? 'active' : ''}`}
                    onClick={() => setTheme('light')}
                  >
                    <FaSun /> {t('lightMode')}
                  </button>
                  <button
                    type="button"
                    className={`theme-toggle-btn ${theme === 'dark' ? 'active' : ''}`}
                    onClick={() => setTheme('dark')}
                  >
                    <FaMoon /> {t('darkMode')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <div className="section-header">
            <FaShieldAlt className="section-icon" />
            <h2>{t('accountStatus')}</h2>
          </div>
          <div className="profile-info">
            <div className="info-item info-item-verify">
              <div className="info-icon">
                <FaShieldAlt />
              </div>
              <div className="info-content">
                <label>{t('emailVerified')}</label>
                <span className={user.is_email_verified ? 'verified' : 'not-verified'}>
                  {user.is_email_verified ? `✓ ${t('verified')}` : `✗ ${t('notVerified')}`}
                </span>
                {!user.is_email_verified && user.email && (
                  <button
                    type="button"
                    className="verify-email-btn"
                    onClick={() => setShowVerifyModal(true)}
                  >
                    {t('verifyEmail')}
                  </button>
                )}
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">
                <FaCalendarAlt />
              </div>
              <div className="info-content">
                <label>{t('memberSince')}</label>
                <span>{user.date_joined ? new Date(user.date_joined).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                }) : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button className="edit-profile-btn">
            <FaEdit /> {t('editProfile')}
          </button>
        </div>
      </div>

      {/* Verify email modal: Google reCAPTCHA then OTP */}
      {showVerifyModal && (
        <>
          {verifyStep === 'captcha' && (
            hasRecaptchaKey ? (
              <GoogleRecaptcha
                onVerify={handleCaptchaSuccess}
                onCancel={closeVerifyModal}
              />
            ) : (
              <Captcha
                onVerify={handleCaptchaSuccess}
                onCancel={closeVerifyModal}
              />
            )
          )}
          {verifyStep === 'otp' && (
            <div className="captcha-overlay">
              <div className="captcha-modal">
                <div className="captcha-header">
                  <h2>Verify your email</h2>
                  <p>
                    {otpSent
                      ? `We sent a 6-digit OTP to ${user?.email}. Enter it below.`
                      : otpError
                        ? 'Could not send OTP. Try again or cancel.'
                        : 'Sending OTP...'}
                  </p>
                </div>
                {verifySending ? (
                  <p className="otp-sending">Sending OTP...</p>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="captcha-form">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter 6-digit OTP"
                      value={otpValue}
                      onChange={(e) => {
                        setOtpValue(e.target.value.replace(/\D/g, ''));
                        setOtpError('');
                      }}
                      className="captcha-input otp-input-profile"
                      autoFocus
                    />
                    {otpError && <div className="captcha-error">{otpError}</div>}
                    <div className="captcha-actions">
                      <button type="button" className="captcha-button secondary" onClick={closeVerifyModal}>
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="captcha-button primary"
                        disabled={otpLoading || otpValue.length !== 6}
                      >
                        {otpLoading ? 'Verifying...' : 'Verify'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Profile;
