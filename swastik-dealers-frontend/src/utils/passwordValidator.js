/**
 * Password validation utility
 */
export const validatePassword = (password) => {
  const rules = {
    minLength: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };

  const isValid = Object.values(rules).every(rule => rule === true);

  const messages = {
    minLength: 'At least 8 characters',
    hasUpperCase: 'One uppercase letter',
    hasLowerCase: 'One lowercase letter',
    hasNumber: 'One number',
    hasSpecialChar: 'One special character (!@#$%^&*)',
  };

  const failedRules = Object.keys(rules).filter(key => !rules[key]);
  const instructions = failedRules.map(key => messages[key]);

  return {
    isValid,
    rules,
    instructions,
    strength: calculateStrength(rules),
  };
};

const calculateStrength = (rules) => {
  const passedRules = Object.values(rules).filter(Boolean).length;
  const totalRules = Object.keys(rules).length;
  const percentage = (passedRules / totalRules) * 100;

  if (percentage === 100) return 'strong';
  if (percentage >= 60) return 'medium';
  return 'weak';
};

export const getPasswordStrengthColor = (strength) => {
  switch (strength) {
    case 'strong':
      return '#28a745';
    case 'medium':
      return '#ffc107';
    case 'weak':
      return '#dc3545';
    default:
      return '#6c757d';
  }
};
