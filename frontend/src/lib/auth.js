// Small helpers for who is signed in and where each role belongs.

export const ROLE_HOME = { student: '/', teacher: '/teacher', admin: '/admin' };
export const ROLE_LOGIN = { student: '/login', teacher: '/teacher/login', admin: '/admin/login' };

export const getToken = () => localStorage.getItem('token');

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export const saveSession = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  window.dispatchEvent(new Event('auth-change'));
};

export const saveUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
  window.dispatchEvent(new Event('auth-change'));
};

export const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event('auth-change'));
};

export const homeFor = (role) => ROLE_HOME[role] || '/';
export const loginFor = (role) => ROLE_LOGIN[role] || '/login';
