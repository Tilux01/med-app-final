const DEFAULT_API_URL = 'https://final-year-backend-b1fp.onrender.com/api';
// Use explicit local backend in dev for reliable local testing, but allow
// overriding with VITE_API_URL when needed.
const resolvedBase = import.meta.env.VITE_API_URL
  || (import.meta.env.DEV ? 'https://final-year-backend-b1fp.onrender.com/api' : DEFAULT_API_URL);
const API_BASE = `${resolvedBase.replace(/\/$/, '')}/auth`;

const parseResponse = async (response) => {
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || response.statusText || 'Authentication failed');
  }

  return data;
};

export const signup = async ({ name, email, password }) => {
  const response = await fetch(`${API_BASE}/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, password }),
  });
  return parseResponse(response);
};

export const signin = async ({ email, password }) => {
  const response = await fetch(`${API_BASE}/signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  return parseResponse(response);
};

export const me = async (token) => {
  const response = await fetch(`${API_BASE}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const acceptPrivacy = async (token) => {
  const response = await fetch(`${API_BASE}/accept-privacy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};
