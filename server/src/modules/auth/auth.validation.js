const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignupInput(payload = {}) {
  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');
  const collegeName = String(payload.collegeName ?? payload.college_name ?? '').trim();

  const errors = [];

  if (name.length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  }
  if (collegeName.length < 2) {
    errors.push('College name is required for student verification.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { name, email, password, collegeName },
  };
}

export function validateLoginInput(payload = {}) {
  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');

  const errors = [];

  if (!EMAIL_REGEX.test(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (!password) {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { email, password },
  };
}
