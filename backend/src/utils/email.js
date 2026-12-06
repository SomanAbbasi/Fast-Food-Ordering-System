const nodemailer = require('nodemailer');
const { logger } = require('../config/database');

let transporter = null;

const isEmailConfigured = () =>
  Boolean(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS);

const getTransporter = () => {
  if (transporter) return transporter;

  if (!isEmailConfigured()) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: String(process.env.EMAIL_SECURE || 'false').toLowerCase() === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter;
};

const getFrontendUrl = () => {
  const url =
    process.env.FRONTEND_URL ||
    process.env.CORS_ORIGIN_PRODUCTION?.split(',')[0]?.trim() ||
    process.env.CORS_ORIGIN_LOCAL?.split(',')[0]?.trim() ||
    'http://localhost:5173';
  return url.replace(/\/$/, '');
};

/**
 * Send an email. Returns true on success, false when email is not configured or send fails.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const mailer = getTransporter();

  if (!mailer) {
    logger.warn('Email not configured �?" skipping send', { to, subject });
    return false;
  }

  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  try {
    await mailer.sendMail({
      from,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, ''),
    });
    return true;
  } catch (error) {
    logger.error('Email send failed:', { to, subject, message: error.message });
    return false;
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${getFrontendUrl()}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
      <h2 style="color:#e53e3e;margin:0 0 16px">Reset your password</h2>
      <p>You requested a password reset. Click the button below to set a new password. This link expires in 10 minutes.</p>
      <p style="margin:28px 0">
        <a href="${resetUrl}" style="background:#e53e3e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">
          Reset Password
        </a>
      </p>
      <p style="color:#666;font-size:14px">If you did not request this, you can safely ignore this email.</p>
      <p style="color:#999;font-size:12px;word-break:break-all">${resetUrl}</p>
    </div>
  `;

  const sent = await sendEmail({
    to: email,
    subject: 'Password Reset Request',
    html,
  });

  if (!sent) {
    logger.info(`Password reset link (email not configured): ${resetUrl}`);
  }

  return { sent, resetUrl };
};

const sendEmailVerificationEmail = async (email, name, verificationToken) => {
  const verifyUrl = `${getFrontendUrl()}/verify-email/${verificationToken}`;
  const displayName = name || 'there';

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
      <h2 style="color:#e53e3e;margin:0 0 16px">Confirm your email</h2>
      <p>Hi ${displayName},</p>
      <p>Thanks for signing up! Please confirm your email address by clicking the button below. This link expires in 24 hours.</p>
      <p style="margin:28px 0">
        <a href="${verifyUrl}" style="background:#e53e3e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">
          Confirm Email
        </a>
      </p>
      <p style="color:#666;font-size:14px">If you did not create an account, you can safely ignore this email.</p>
      <p style="color:#999;font-size:12px;word-break:break-all">${verifyUrl}</p>
    </div>
  `;

  const sent = await sendEmail({
    to: email,
    subject: 'Confirm your email address',
    html,
  });

  if (!sent) {
    logger.info(`Email verification link (email not configured): ${verifyUrl}`);
  }

  return { sent, verifyUrl };
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendEmailVerificationEmail,
  isEmailConfigured,
  getFrontendUrl,
};
