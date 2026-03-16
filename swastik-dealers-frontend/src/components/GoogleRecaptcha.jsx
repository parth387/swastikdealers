import { useState, useEffect, useRef } from 'react';
import './captcha.css';

const RECAPTCHA_SCRIPT_URL = 'https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit';

/**
 * Google reCAPTCHA v2 checkbox. Requires VITE_RECAPTCHA_SITE_KEY in .env.
 * onVerify(token) is called with the reCAPTCHA token when user completes the challenge.
 */
function GoogleRecaptcha({ onVerify, onCancel }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onVerifyRef = useRef(onVerify);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '';

  onVerifyRef.current = onVerify;

  useEffect(() => {
    if (!siteKey) {
      setError('reCAPTCHA site key not configured (VITE_RECAPTCHA_SITE_KEY).');
      return;
    }

    if (window.grecaptcha && window.grecaptcha.render) {
      setLoaded(true);
      return;
    }

    window.onRecaptchaLoad = () => {
      setLoaded(true);
    };

    const script = document.createElement('script');
    script.src = RECAPTCHA_SCRIPT_URL;
    script.async = true;
    script.onerror = () => setError('Failed to load reCAPTCHA.');
    document.head.appendChild(script);

    return () => {
      if (widgetIdRef.current != null && window.grecaptcha && window.grecaptcha.reset) {
        try {
          window.grecaptcha.reset(widgetIdRef.current);
        } catch (_) {}
      }
    };
  }, [siteKey]);

  useEffect(() => {
    if (!loaded || !siteKey || !containerRef.current || !window.grecaptcha) return;

    try {
      widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token) => {
          onVerifyRef.current?.(token);
        },
        'expired-callback': () => {},
        'error-callback': () => {
          setError('reCAPTCHA failed. Please try again.');
        },
      });
    } catch (e) {
      setError('Could not load reCAPTCHA.');
    }
  }, [loaded, siteKey]);

  return (
    <div className="captcha-overlay">
      <div className="captcha-modal">
        <div className="captcha-header">
          <h2>Verify you're human</h2>
          <p>Complete the Google reCAPTCHA below to continue</p>
        </div>
        {error ? (
          <div className="captcha-error">{error}</div>
        ) : (
          <div ref={containerRef} className="recaptcha-container" />
        )}
        <div className="captcha-actions">
          <button type="button" className="captcha-button secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default GoogleRecaptcha;
