export function authHeader() {
  const userInfo = localStorage.getItem('userInfo');
  if (!userInfo) return {};
  try {
    const token = JSON.parse(userInfo).token;
    return { Authorization: `Bearer ${token}` };
  } catch {
    return {};
  }
}
