const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { logger } = require('../config/database');

const uploadsDir = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads'));
const cacheDir = path.join(uploadsDir, '.cache');

// Ensure cache directory exists
if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true });
}

// Allowed widths to prevent cache-busting abuse
const ALLOWED_WIDTHS = [80, 120, 160, 240, 320, 480, 640, 800, 960, 1200, 1600];

/**
 * Snap the requested width to the nearest allowed width (always rounds up).
 * This prevents cache-busting attacks with arbitrary widths.
 */
const snapToAllowedWidth = (w) => {
  if (!w) return null;
  const num = parseInt(w, 10);
  if (!Number.isFinite(num) || num <= 0) return null;
  return ALLOWED_WIDTHS.find((aw) => aw >= num) || ALLOWED_WIDTHS[ALLOWED_WIDTHS.length - 1];
};

/**
 * Resolve the source file path from the request URL (supports nested folders).
 */
const resolveSourcePath = (reqPath) => {
  const relativePath = reqPath.replace(/^\//, '').replace(/\\/g, '/');
  if (!relativePath || relativePath.includes('..')) {
    return null;
  }

  const resolvedUploads = path.resolve(uploadsDir);
  const sourcePath = path.resolve(resolvedUploads, relativePath);
  const relativeToUploads = path.relative(resolvedUploads, sourcePath);
  if (relativeToUploads.startsWith('..') || path.isAbsolute(relativeToUploads)) {
    return null;
  }

  return sourcePath;
};

/**
 * Dynamic image optimization middleware.
 *
 * Query params:
 *   w      – desired width (snapped to nearest allowed width)
 *   h      – desired height (optional, maintains aspect ratio if omitted)
 *   q      – quality 1-100 (default 80)
 *   format – output format: webp | avif | jpeg | png (default: webp)
 *
 * Serves optimized images on-the-fly with disk caching.
 * Falls through to express.static if no optimization params are present.
 */
const imageOptimizer = async (req, res, next) => {
  const { w, h, q, format } = req.query;

  // If no optimization params, fall through to static serving
  if (!w && !h && !q && !format) {
    return next();
  }

  const sourcePath = resolveSourcePath(req.path);

  if (!sourcePath) {
    return res.status(400).json({ success: false, message: 'Invalid filename' });
  }

  // Check source file exists
  if (!fs.existsSync(sourcePath)) {
    return next();
  }

  const width = snapToAllowedWidth(w);
  const height = h ? parseInt(h, 10) : null;
  const quality = Math.min(100, Math.max(1, parseInt(q, 10) || 80));
  const outputFormat = ['webp', 'avif', 'jpeg', 'jpg', 'png'].includes(format) ? format : 'webp';
  const normalizedFormat = outputFormat === 'jpg' ? 'jpeg' : outputFormat;

  const relativeKey = req.path.replace(/^\//, '').replace(/\\/g, '/');
  const cacheKey = `${relativeKey.replace(/\//g, '_')}_w${width || 'auto'}_h${height || 'auto'}_q${quality}.${normalizedFormat === 'jpeg' ? 'jpg' : normalizedFormat}`;
  const cachePath = path.join(cacheDir, cacheKey);

  // Serve from cache if it exists
  if (fs.existsSync(cachePath)) {
    const mimeMap = { webp: 'image/webp', avif: 'image/avif', jpeg: 'image/jpeg', png: 'image/png' };
    res.set({
      'Content-Type': mimeMap[normalizedFormat] || 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Image-Optimized': 'cached',
    });
    return res.sendFile(cachePath);
  }

  try {
    let pipeline = sharp(sourcePath);

    // Resize
    if (width || height) {
      pipeline = pipeline.resize({
        width: width || undefined,
        height: (height && Number.isFinite(height) && height > 0) ? height : undefined,
        fit: 'cover',
        withoutEnlargement: true,
      });
    }

    // Format conversion & quality
    switch (normalizedFormat) {
      case 'webp':
        pipeline = pipeline.webp({ quality, effort: 4 });
        break;
      case 'avif':
        pipeline = pipeline.avif({ quality, effort: 4 });
        break;
      case 'jpeg':
        pipeline = pipeline.jpeg({ quality, progressive: true, mozjpeg: true });
        break;
      case 'png':
        pipeline = pipeline.png({ quality, compressionLevel: 8, progressive: true });
        break;
    }

    const buffer = await pipeline.toBuffer();

    // Write to cache asynchronously (don't block response)
    fs.writeFile(cachePath, buffer, (err) => {
      if (err) logger.error('Failed to write image cache:', err.message);
    });

    const mimeMap = { webp: 'image/webp', avif: 'image/avif', jpeg: 'image/jpeg', png: 'image/png' };
    res.set({
      'Content-Type': mimeMap[normalizedFormat] || 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Image-Optimized': 'true',
      'Content-Length': buffer.length,
    });

    return res.send(buffer);
  } catch (err) {
    logger.error('Image optimization failed:', err.message);
    // Fall through to serve original file
    return next();
  }
};

/**
 * Compress an image on upload using sharp.
 * Call this after multer saves the file.
 *
 * Converts large images to optimized JPEG/WebP and overwrites the original.
 * Returns the (possibly updated) filename.
 */
const compressUploadedImage = async (filePath) => {
  try {
    if (!fs.existsSync(filePath)) return filePath;

    const stats = fs.statSync(filePath);
    // Only process files > 200KB
    if (stats.size <= 200 * 1024) return filePath;

    const ext = path.extname(filePath).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) return filePath;

    const metadata = await sharp(filePath).metadata();
    const maxDimension = 1600; // Max width/height for uploaded images

    let pipeline = sharp(filePath);

    // Resize if larger than max dimension
    if ((metadata.width && metadata.width > maxDimension) || (metadata.height && metadata.height > maxDimension)) {
      pipeline = pipeline.resize({
        width: maxDimension,
        height: maxDimension,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    // Convert to optimized JPEG (best balance of quality/size for food photos)
    const optimizedPath = filePath.replace(ext, '.jpg');
    await pipeline
      .jpeg({ quality: 82, progressive: true, mozjpeg: true })
      .toFile(optimizedPath + '.tmp');

    // Replace original with optimized version
    fs.unlinkSync(filePath);
    fs.renameSync(optimizedPath + '.tmp', optimizedPath);

    logger.info(`Image compressed: ${path.basename(filePath)} → ${path.basename(optimizedPath)} (${(stats.size / 1024).toFixed(0)}KB → ${(fs.statSync(optimizedPath).size / 1024).toFixed(0)}KB)`);

    return optimizedPath;
  } catch (err) {
    logger.error('Image compression failed:', err.message);
    return filePath; // Return original if compression fails
  }
};

module.exports = { imageOptimizer, compressUploadedImage };
