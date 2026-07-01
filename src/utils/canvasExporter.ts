import { Theme } from "./themeConfig";

interface CanvasData {
  images: string[]; // Base64 data URLs of the captured images
  theme: Theme;
  title: string;
  subtitle: string;
  footer: string;
}

/**
 * Procedurally generates a high-resolution vintage photostrip canvas.
 * Dimensions: 1200 x 3800 px (suitable for high-quality printing)
 */
export async function generatePhotoStripCanvas({
  images,
  theme,
  title,
  subtitle,
  footer,
}: CanvasData): Promise<HTMLCanvasElement> {
  const width = 800;
  const height = 2600;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get 2D context");

  // Enable high-quality image smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // 1. Draw Background (Theme's Primary Color)
  ctx.fillStyle = theme.primaryColor;
  ctx.fillRect(0, 0, width, height);

  // 2. Draw Paper Texture overlay on the background
  drawPaperTexture(ctx, 0, 0, width, height, 0.05);

  // 3. Draw Photos
  const photoMargin = 40; // Left/right margin
  const photoWidth = width - photoMargin * 2; // 720px
  const photoHeight = Math.floor(photoWidth * (3 / 4)); // 4:3 ratio = 540px
  const photoGap = 35;
  const startY = 40;

  // Load and draw each image
  for (let i = 0; i < 4; i++) {
    const imgData = images[i];
    if (!imgData) continue;

    const y = startY + i * (photoHeight + photoGap);

    // Draw Photo Backing (thin theme accent frame)
    ctx.fillStyle = theme.accentColor;
    ctx.fillRect(
      photoMargin - 6,
      y - 6,
      photoWidth + 12,
      photoHeight + 12
    );

    // Draw thin inner white line
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      photoMargin - 2,
      y - 2,
      photoWidth + 4,
      photoHeight + 4
    );

    // Draw the webcam photo (which already has the filter baked in at capture time)
    const img = await loadImage(imgData);

    // Crop image if it's not 4:3 (center crop)
    const aspect = img.width / img.height;
    const targetAspect = 4 / 3;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;

    if (aspect > targetAspect) {
      sw = img.height * targetAspect;
      sx = (img.width - sw) / 2;
    } else if (aspect < targetAspect) {
      sh = img.width / targetAspect;
      sy = (img.height - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, photoMargin, y, photoWidth, photoHeight);

    // Subtle inner shadow overlay on the photo to give it a vintage look
    const gradient = ctx.createLinearGradient(photoMargin, y, photoMargin, y + 15);
    gradient.addColorStop(0, "rgba(0,0,0,0.25)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(photoMargin, y, photoWidth, 15);
  }

  // 4. Draw Bottom Paper Label Block (resembles a pasted paper ticket)
  const labelY = startY + 4 * (photoHeight + photoGap);
  const labelHeight = height - labelY - 40; // around 220px
  const labelWidth = photoWidth;

  // Draw paper ticket card base
  ctx.fillStyle = "#FFF0F2"; // Match our light pink cream ticket
  ctx.fillRect(photoMargin, labelY, labelWidth, labelHeight);

  // Theme accent border for the ticket
  ctx.strokeStyle = theme.accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(photoMargin + 4, labelY + 4, labelWidth - 8, labelHeight - 8);

  // Thin double border look
  ctx.strokeStyle = "rgba(0, 0, 0, 0.1)";
  ctx.lineWidth = 1;
  ctx.strokeRect(photoMargin + 10, labelY + 10, labelWidth - 20, labelHeight - 20);

  // Draw paper texture inside the label
  drawPaperTexture(ctx, photoMargin, labelY, labelWidth, labelHeight, 0.12);

  // Draw Film Grain on the label
  drawNoise(ctx, photoMargin, labelY, labelWidth, labelHeight, 0.06);

  // 5. Draw Typography on bottom label
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Define colors for text
  const primaryTextColor = "#111111"; // Chic black
  const secondaryTextColor = "rgba(17, 17, 17, 0.65)";

  // Draw Main Title (Vintage Bold Font)
  ctx.fillStyle = primaryTextColor;
  ctx.font = "54px 'Bebas Neue', Arial, sans-serif";
  const titleY = labelY + (labelHeight * 0.35);
  ctx.fillText(title.toUpperCase(), width / 2, titleY);

  // Draw Date/Time Subtitle (Typewriter Mono Font)
  ctx.fillStyle = secondaryTextColor;
  ctx.font = "20px 'IBM Plex Mono', Courier, monospace";
  const subtitleY = labelY + (labelHeight * 0.65);
  ctx.fillText(subtitle, width / 2, subtitleY);

  // Draw Vintage Branding Footer
  ctx.fillStyle = "rgba(17, 17, 17, 0.35)";
  ctx.font = "italic 14px 'Work Sans', sans-serif";
  const footerY = labelY + (labelHeight * 0.84);
  ctx.fillText(footer, width / 2, footerY);

  // 6. Overall Film Grain Overlay
  drawNoise(ctx, 0, 0, width, height, 0.03);

  return canvas;
}

// Helper to load image from URL asynchronously
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error("Failed to load image: " + e));
    img.src = src;
  });
}

// Procedural paper grain generator
function drawPaperTexture(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opacity: number
) {
  ctx.save();
  ctx.globalAlpha = opacity;
  
  // Draw subtle horizontal paper fibers
  for (let i = 0; i < h; i += 4) {
    if (Math.random() > 0.4) {
      ctx.fillStyle = Math.random() > 0.5 ? "#FFFFFF" : "#000000";
      ctx.fillRect(x, y + i, w, 1 + Math.random() * 1.5);
    }
  }

  // Draw subtle vertical paper fibers
  for (let j = 0; j < w; j += 4) {
    if (Math.random() > 0.4) {
      ctx.fillStyle = Math.random() > 0.5 ? "#FFFFFF" : "#000000";
      ctx.fillRect(x + j, y, 1 + Math.random() * 1.5, h);
    }
  }

  ctx.restore();
}

// Procedural visual grain noise generator
function drawNoise(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opacity: number
) {
  ctx.save();
  ctx.globalAlpha = opacity;

  // Generate noise using a smaller pattern canvas for performance
  const noiseCanvas = document.createElement("canvas");
  const noiseWidth = 250;
  const noiseHeight = 250;
  noiseCanvas.width = noiseWidth;
  noiseCanvas.height = noiseHeight;
  const noiseCtx = noiseCanvas.getContext("2d");

  if (noiseCtx) {
    const imgData = noiseCtx.createImageData(noiseWidth, noiseHeight);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const val = Math.floor(Math.random() * 255);
      data[i] = val;     // R
      data[i + 1] = val; // G
      data[i + 2] = val; // B
      data[i + 3] = 255; // A
    }
    noiseCtx.putImageData(imgData, 0, 0);

    // Fill with pattern
    const pattern = ctx.createPattern(noiseCanvas, "repeat");
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(x, y, w, h);
    }
  }

  ctx.restore();
}
