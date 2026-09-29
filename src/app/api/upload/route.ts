import { NextRequest, NextResponse } from 'next/server';
import {
  verifyMagicBytes,
  sanitizeSvgContent,
  estimateDpi,
  saveUploadedFile,
  getImageDimensions,
} from '../../../lib/upload/sanitizer';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const clientWidth = formData.get('width') ? parseInt(formData.get('width') as string, 10) : null;
    const clientHeight = formData.get('height') ? parseInt(formData.get('height') as string, 10) : null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Size limit check (25MB)
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds 25MB maximum limit' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    let buffer = Buffer.from(arrayBuffer);

    // Verify magic bytes
    let detectedMime = verifyMagicBytes(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        { error: 'Invalid or unsupported image file. Only PNG, JPEG, WEBP, AVIF, and SVG are supported.' },
        { status: 400 }
      );
    }

    // If SVG, sanitize and re-encode buffer
    if (detectedMime === 'image/svg+xml') {
      const sanitized = sanitizeSvgContent(buffer.toString('utf-8'));
      buffer = Buffer.from(sanitized, 'utf-8');
    }

    // Save to disk
    const saved = await saveUploadedFile(buffer, file.name);

    // Dimensions and DPI estimation
    let dpi = 300;
    let isLowResolution = false;
    let width = clientWidth;
    let height = clientHeight;

    if (detectedMime === 'image/svg+xml') {
      dpi = 300; // SVGs are infinite vector resolution
      isLowResolution = false;
    } else {
      if (!width || !height) {
        const extracted = getImageDimensions(buffer, detectedMime);
        if (extracted) {
          width = extracted.width;
          height = extracted.height;
        }
      }

      if (width && height) {
        const est = estimateDpi(width, height, 10);
        dpi = est.dpi;
        isLowResolution = est.isLowResolution;
      } else {
        // Fallback heuristic based on payload size
        if (buffer.length < 50 * 1024) {
          dpi = 120;
          isLowResolution = true;
        }
      }
    }

    return NextResponse.json({
      success: true,
      url: saved.url,
      filename: saved.filename,
      mimeType: detectedMime,
      dpi,
      width,
      height,
      isLowResolution,
    });
  } catch (err: any) {
    console.error('Upload API error:', err);
    return NextResponse.json({ error: 'Failed to process file upload' }, { status: 500 });
  }
}
