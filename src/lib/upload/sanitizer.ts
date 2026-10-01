import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export interface UploadValidationResult {
  isValid: boolean;
  error?: string;
  mimeType?: string;
  dpiEstimate?: number;
  width?: number;
  height?: number;
  isLowResWarning?: boolean;
}

const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/avif',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'video/mp4',
  'video/webm',
];

export function sanitizeSvgContent(rawSvg: string): string {
  // Strip dangerous tags and attributes to prevent SVG XSS
  return rawSvg
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<foreignObject\b[^<]*(?:(?!<\/foreignObject>)<[^<]*)*<\/foreignObject>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '') // on* event handlers
    .replace(/href\s*=\s*["']javascript:[^"']*["']/gi, 'href="#"')
    .replace(/xlink:href\s*=\s*["']javascript:[^"']*["']/gi, 'xlink:href="#"');
}

export function verifyMagicBytes(buffer: Buffer): string | null {
  if (buffer.length < 4) return null;

  // ICO / Favicon: 00 00 01 00
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x00 &&
    buffer[1] === 0x00 &&
    buffer[2] === 0x01 &&
    buffer[3] === 0x00
  ) {
    return 'image/x-icon';
  }

  // PNG: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 (SOI marker)
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    return 'image/jpeg';
  }

  // WebP: RIFF .... WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  // GIF: GIF87a or GIF89a
  if (buffer.length >= 6 && buffer.toString('ascii', 0, 3) === 'GIF') {
    return 'image/gif';
  }

  // AVIF / MP4: ....ftyp (box header)
  if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') {
    const brand = buffer.toString('ascii', 8, 12).toLowerCase();
    if (brand.includes('avif') || brand.includes('avis') || brand.includes('mif1')) {
      return 'image/avif';
    }
    if (brand.includes('mp4') || brand.includes('isom') || brand.includes('iso2') || brand.includes('avc1')) {
      return 'video/mp4';
    }
  }

  // WebM: 1A 45 DF A3 (EBML Header)
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return 'video/webm';
  }

  // SVG: starts with <svg or <?xml or contains <svg
  const headerStr = buffer.toString('utf-8', 0, Math.min(buffer.length, 4096)).trim().toLowerCase();
  if (headerStr.includes('<svg') || headerStr.includes('<?xml')) {
    return 'image/svg+xml';
  }

  return null;
}

export function getImageDimensions(buffer: Buffer, mime: string): { width: number; height: number } | null {
  try {
    if (mime === 'image/png' && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }
  } catch {
    // ignore
  }
  return null;
}

export function estimateDpi(width: number, height: number, printWidthInches = 10): {
  dpi: number;
  isLowResolution: boolean;
} {
  const calculatedDpi = Math.round(width / printWidthInches);
  // Standard direct-to-garment (DTG) print standard:
  // 300 DPI = optimal, 150-299 DPI = acceptable, <150 DPI = advisory warning
  const isLowResolution = calculatedDpi < 150;
  return {
    dpi: Math.max(72, calculatedDpi),
    isLowResolution,
  };
}

export async function saveUploadedFile(
  buffer: Buffer,
  originalFilename: string
): Promise<{ url: string; filename: string }> {
  const ext = path.extname(originalFilename).toLowerCase() || '.png';
  const hash = crypto.randomBytes(16).toString('hex');
  const filename = `${Date.now()}_${hash}${ext}`;
  const filepath = path.join(UPLOAD_DIR, filename);

  await fs.promises.writeFile(filepath, buffer);
  return {
    url: `/uploads/${filename}`,
    filename,
  };
}
