
/**
 * Converts a base64 image string into a 28x28 normalized pixel grid (0-1 float values).
 * 0 = background (white), 1 = ink (black).
 */
export const getPixelGrid = (base64Data: string, size = 28): Promise<number[][]> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve([]);
        return;
      }
      
      // Fill white background first (handling transparency)
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, size, size);
      
      // Draw image scaled down
      ctx.drawImage(img, 0, 0, size, size);

      const imageData = ctx.getImageData(0, 0, size, size);
      const data = imageData.data;
      const grid: number[][] = [];

      for (let y = 0; y < size; y++) {
        const row: number[] = [];
        for (let x = 0; x < size; x++) {
          const offset = (y * size + x) * 4;
          const r = data[offset];
          const g = data[offset + 1];
          const b = data[offset + 2];
          
          // Calculate brightness (0-255)
          const brightness = (r + g + b) / 3;
          
          // Invert for neural net format: 1.0 is ink (dark), 0.0 is background (light)
          // We add a slight contrast curve to make faint lines clearer
          let val = 1 - (brightness / 255);
          val = Math.pow(val, 1.2); // Contrast boost
          
          row.push(val);
        }
        grid.push(row);
      }
      resolve(grid);
    };
    img.src = base64Data;
  });
};
