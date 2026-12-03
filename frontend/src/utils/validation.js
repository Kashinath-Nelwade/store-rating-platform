const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/;

export function validateName(name) {
  const len = name.trim().length;
  if (len === 0) return 'Name is required';
  if (len < 20) return `Name must be at least 20 characters (currently ${len})`;
  if (len > 60) return `Name must not exceed 60 characters (currently ${len})`;
  return null;
}

export function validateEmail(email) {
  const trimmed = email.trim();
  if (!trimmed) return 'Email is required';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
  return null;
}

export function validateAddress(address) {
  const trimmed = address.trim();
  if (!trimmed) return 'Address is required';
  if (trimmed.length > 400) {
    return `Address must not exceed 400 characters (currently ${trimmed.length})`;
  }
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters';
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return 'Password must include at least one uppercase letter';
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return 'Password must include at least one special character';
  }
  return null;
}

export function getRoleLabel(role) {
  switch (role) {
    case 'SYSTEM_ADMIN':
      return 'System Administrator';
    case 'STORE_OWNER':
      return 'Store Owner';
    case 'NORMAL_USER':
      return 'Normal User';
    default:
      return role;
  }
}
