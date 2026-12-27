const MAX_SIDE = 1280;
const QUALITY = 0.82;

export function fitWithin(width, height, max = MAX_SIDE) {
   const scale = Math.min(1, max / Math.max(width, height));
   return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function toDataUrl(blob) {
   return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
   });
}

/** Devuelve la foto como data URL, reducida a JPEG si así ocupa menos. */
export async function compressImage(file) {
   const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
   const { width, height } = fitWithin(bitmap.width, bitmap.height);
   const unchanged = width === bitmap.width;
   const canvas = document.createElement('canvas');
   canvas.width = width;
   canvas.height = height;
   const context = canvas.getContext('2d');
   // JPEG no tiene transparencia: sin fondo, saldría negra.
   context.fillStyle = '#fff';
   context.fillRect(0, 0, width, height);
   context.drawImage(bitmap, 0, 0, width, height);
   bitmap.close();

   const resized = canvas.toDataURL('image/jpeg', QUALITY);
   const resizedBytes = (resized.length * 3) / 4;
   return unchanged && file.size <= resizedBytes ? toDataUrl(file) : resized;
}
