import { weddingData } from '../data/weddingData';

export interface GuestPhoto {
  id: string;
  src: string;
  thumbSrc: string;
  fallbackSrc: string;
  alt: string;
  caption?: string;
  guestName?: string;
  uploadedAt: string;
  isGuestUpload: true;
}

interface RawDrivePhoto {
  id: string;
  url: string;
  thumbUrl?: string;
  fallbackUrl?: string;
  guestName?: string;
  caption?: string;
  uploadedAt?: string;
}

export function getPhotoGalleryWebhookUrl(): string {
  const fromEnv = (import.meta.env.VITE_PHOTO_GALLERY_WEBHOOK_URL ?? '').trim();
  if (fromEnv) return fromEnv;
  return (weddingData.photoGallery.webhookUrl ?? '').trim();
}

function normalizePhoto(raw: RawDrivePhoto): GuestPhoto {
  const guestName = (raw.guestName ?? '').trim() || undefined;
  const caption = (raw.caption ?? '').trim() || undefined;
  const src = raw.url;
  const thumbSrc = raw.thumbUrl || raw.url;
  const fallbackSrc =
    raw.fallbackUrl || `https://drive.google.com/thumbnail?id=${raw.id}&sz=w1200`;

  return {
    id: `guest-${raw.id}`,
    src,
    thumbSrc,
    fallbackSrc,
    alt: caption
      ? caption
      : guestName
        ? `Wedding moment captured by ${guestName}`
        : 'Wedding moment captured by a guest',
    caption,
    guestName,
    uploadedAt: raw.uploadedAt || new Date().toISOString(),
    isGuestUpload: true,
  };
}

/**
 * Resize and compress a phone photo into a crisp web-ready JPEG (~300–500 KB)
 * directly in the browser before uploading to Google Drive.
 */
export async function compressImageForUpload(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<{ base64: string; mimeType: 'image/jpeg'; fileName: string; sizeBytes: number }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('Unsupported or corrupted photo file.'));
    element.src = dataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not prepare photo for upload.');
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const outputDataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64 = outputDataUrl.split(',')[1] ?? '';
  const sizeBytes = Math.round((base64.length * 3) / 4);
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'wedding-photo';

  return {
    base64,
    mimeType: 'image/jpeg',
    fileName: `${baseName}.jpg`,
    sizeBytes,
  };
}

export async function fetchGuestPhotos(): Promise<GuestPhoto[]> {
  const webhookUrl = getPhotoGalleryWebhookUrl();
  if (!webhookUrl) return [];

  try {
    const separator = webhookUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${webhookUrl}${separator}action=list`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { ok?: boolean; photos?: RawDrivePhoto[] };
    if (!data?.ok || !Array.isArray(data.photos)) return [];
    return data.photos.map(normalizePhoto);
  } catch {
    return [];
  }
}

export async function uploadGuestPhoto({
  file,
  guestName,
  caption,
}: {
  file: File;
  guestName: string;
  caption: string;
}): Promise<GuestPhoto> {
  const webhookUrl = getPhotoGalleryWebhookUrl();
  if (!webhookUrl) {
    throw new Error('Photo sharing is not connected to Google Drive yet.');
  }

  const compressed = await compressImageForUpload(file);

  const response = await fetch(webhookUrl, {
    method: 'POST',
    // Use text/plain to prevent CORS preflight against Google Apps Script web apps
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      guestName: guestName.trim(),
      caption: caption.trim(),
      fileName: compressed.fileName,
      mimeType: compressed.mimeType,
      imageBase64: compressed.base64,
      website_url: '', // Honeypot field
    }),
  });

  if (!response.ok) {
    throw new Error('Upload failed. Please check your connection and try again.');
  }

  const result = (await response.json()) as {
    ok?: boolean;
    error?: string;
    photo?: RawDrivePhoto;
  };

  if (!result?.ok || !result.photo) {
    throw new Error(result?.error || 'Could not save your photo. Please try again.');
  }

  return normalizePhoto(result.photo);
}
