const { z } = require('zod');

const passwordRule = z
  .string()
  .min(8, 'Password  must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must include lowercase, uppercase, and a number');

const optionalPhone = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().trim().regex(/^\+?[\d\s-()]+$/, 'Please provide a valid phone number').optional()
);

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Name is required').max(50, 'Name cannot exceed 50 characters'),
    email: z.string().trim().email('Please provide a valid email').toLowerCase(),
    password: passwordRule,
    phone: optionalPhone,
  }).strip(),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please provide a valid email').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }).strip(),
});

const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().max(50, 'Name cannot exceed 50 characters').optional(),
    phone: optionalPhone,
    address: z.any().optional(),
  }).strip(),
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordRule,
  }).strip(),
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please provide a valid email').toLowerCase(),
  }).strip(),
});

const resetPasswordSchema = z.object({
  body: z.object({
    password: passwordRule,
  }).strip(),
  params: z.object({
    resetToken: z.string().min(1, 'Reset token is required'),
  }).strip(),
});

const googleAuthSchema = z.object({
  body: z.object({
    credential: z.string().min(1, 'Google credential is required'),
  }).strip(),
});

const verifyEmailSchema = z.object({
  params: z.object({
    token: z.string().min(1, 'Verification token is required'),
  }).strip(),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  googleAuthSchema,
  verifyEmailSchema,
};
