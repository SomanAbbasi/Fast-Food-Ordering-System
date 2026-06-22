const ACCESS_COOKIE_NAME = 'access_token';
const REFRESH_COOKIE_NAME = 'refresh_token';

const getBoolean = (value, fallback) => {
  if (value === undefined || value === null) return fallback;
  return String(value).toLowerCase() === 'true';
};

/**
 * Resolve cookie domain from env only.
 * Leave unset for same-origin / BFF-proxy deployments (recommended).
 * Set COOKIE_DOMAIN only when frontend and API share a parent domain
 * (e.g. .example.com for app.example.com + api.example.com).
 */
const resolveCookieDomain = () => {
  const raw = process.env.COOKIE_DOMAIN;
  if (!raw || raw === 'none' || raw === 'false') {
    return undefined;
  }
  return raw;
};

const getCookieOptions = () => {
  const localDev = getBoolean(process.env.LOCAL_DEV, false)
  const secure = localDev
    ? false
    : getBoolean(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production')
  const sameSite = localDev
    ? 'lax'
    : (process.env.COOKIE_SAMESITE || (secure ? 'none' : 'lax'))
  const domain = localDev ? undefined : resolveCookieDomain()

  return {
    httpOnly: true,
    secure,
    sameSite,
    ...(domain ? { domain } : {}),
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
