// Minimal client-side image compression utility
// Compresses an image file on the client side by resizing and re-encoding as JPEG/WEBP.
// Returns a Blob or a File suitable for uploading.
export async function compressImage(file: File, maxWidth = 1600, maxHeight = 1600, quality = 0.75): Promise<Blob> {
  // Create an HTMLImage to load and measure the source image
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const { width: w, height: h } = img;
    // Compute target dimensions while preserving aspect ratio
    const ratio = Math.min(maxWidth / w, maxHeight / h, 1);
    const targetW = Math.floor(w * ratio);
    const targetH = Math.floor(h * ratio);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not available');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer JPEG encoding for compact size; browser may support WebP too
    // We'll default to JPEG for broad compatibility
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Image compression failed'));
      }, 'image/jpeg', quality);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Convenience: return a File object from the compressed blob
export async function compressFileToFile(file: File, maxWidth = 1600, maxHeight = 1600, quality = 0.75): Promise<File> {
  const blob = await compressImage(file, maxWidth, maxHeight, quality);
  const name = deriveJPEGName(file.name);
  return new File([blob], name, { type: 'image/jpeg' });
}

function deriveJPEGName(originalName: string): string {
  const base = originalName.replace(/\.[^.]+$/, '');
  // Use .jpeg extension for compatibility
  return base + '.jpeg';
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Allow cross-origin if needed; for local previews this is fine
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Failed to load image'));
    img.src = src;
  });
}
