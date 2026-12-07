export function getAuthToken() {
  return window.localStorage.getItem('libaas_token')
    || window.sessionStorage.getItem('libaas_token');
}

export function clearAuth() {
  window.localStorage.removeItem('libaas_token');
  window.localStorage.removeItem('libaas_user');
  window.sessionStorage.removeItem('libaas_token');
  window.sessionStorage.removeItem('libaas_user');
}

export function getStoredUser() {
  const user = window.localStorage.getItem('libaas_user')
    || window.sessionStorage.getItem('libaas_user');

  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
}
