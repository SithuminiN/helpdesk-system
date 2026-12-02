import path from 'path';

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

const TYPES = [
  { ext: '.png', mime: 'image/png', magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { ext: '.jpg', mime: 'image/jpeg', magic: [0xff, 0xd8, 0xff] },
  { ext: '.pdf', mime: 'application/pdf', magic: [0x25, 0x50, 0x44, 0x46, 0x2d] },
];

// Checks the file content. The name and the client's MIME type can be faked.
export const detectType = (data: Buffer) =>
  TYPES.find((t) => t.magic.every((byte, i) => data[i] === byte));

export const mimeFromName = (name: string) =>
  TYPES.find((t) => name.toLowerCase().endsWith(t.ext))?.mime ?? 'application/octet-stream';

// Safe display name whose extension always matches the real content.
export function safeFileName(original: string, ext: string): string {
  const base = path.posix.basename(original.replace(/\\/g, '/'));
  const stem = base.replace(/\.[^.]*$/, '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return `${stem.slice(0, 100) || 'file'}${ext}`;
}
