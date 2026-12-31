// lib/images.ts

const CARD_TRANSFORM = 'w_400,h_300,c_fit,q_auto,f_auto';
const DETAIL_TRANSFORM = 'w_800,h_600,c_fit,q_auto,f_auto';

// Cloudinary URLs are .../image/upload/<transform?>/v<version>/<id>.<ext>
// Insert the transform only if the segment right after /upload/ is a version (or nothing).
const withTransform = (url: string, transform: string): string =>
  url.replace(/\/upload\/(?!v\d+\/)/, `/upload/${transform}/`);

export const getCardImage = (url?: string | null): string | undefined => {
  if (!url) return undefined;
  if (!url.includes('/upload/')) return url; // not a Cloudinary URL — leave as-is
  return withTransform(url, CARD_TRANSFORM);
};

export const getDetailImage = (url?: string | null): string | undefined => {
  if (!url) return undefined;
  if (!url.includes('/upload/')) return url;
  return withTransform(url, DETAIL_TRANSFORM);
};
