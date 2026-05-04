const ACCESS_COOKIE_NAME = 'access_token';
const REFRESH_COOKIE_NAME = 'refresh_token';

const getBoolean = (value, fallback) => {
  if (value === undefined || value === null) return fallback;
  return String(value).toLowerCase() === 'true';
};

const getCookieOptions = () => {
  const secure = getBoolean(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production');
  const sameSite = process.env.COOKIE_SAMESITE || (secure ? 'none' : 'lax');
  const domain = process.env.COOKIE_DOMAIN || undefined;

  return {
    httpOnly: true,
    secure,
    sameSite,
    domain,
    path: '/',
  };
};

const accessCookieOptions = () => {
  const base = getCookieOptions();
  const maxAgeMs = Number(process.env.ACCESS_COOKIE_MAX_AGE_MS || 15 * 60 * 1000);
  return { ...base, maxAge: maxAgeMs };
};

const refreshCookieOptions = () => {
  const base = getCookieOptions();
  const maxAgeMs = Number(process.env.REFRESH_COOKIE_MAX_AGE_MS || 30 * 24 * 60 * 60 * 1000);
  return { ...base, maxAge: maxAgeMs };
};

const clearCookieOptions = () => {
  const base = getCookieOptions();
  return { ...base, maxAge: 0 };
};

module.exports = {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  accessCookieOptions,
  refreshCookieOptions,
  clearCookieOptions,
};
