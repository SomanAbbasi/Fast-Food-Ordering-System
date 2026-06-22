export const AVATAR_MAX_BYTES = 5 * 1024 * 1024

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
])

export const ALLOWED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp,.gif'

/**
 * @returns {{ ok: true } | { ok: false, message: string }}
 */
export const validateImageFile = (file, maxBytes = AVATAR_MAX_BYTES) => {
  if (!file) {
    return { ok: false, message: 'No file selected' }
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      message: 'Use JPG, PNG, WebP, or GIF only (max 5 MB)',
    }
  }

  if (file.size > maxBytes) {
    return {
      ok: false,
      message: `Image must be ${Math.round(maxBytes / (1024 * 1024))} MB or smaller`,
    }
  }

  return { ok: true }
}
