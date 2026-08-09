/** Load image from URL or HTMLImageElement source. */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không tải được ảnh'));
    img.src = src;
  });
}

export function hexToRgb(hex) {
  const h = String(hex || '#888888').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Draw polygon mask (white fill) from % points onto canvas size w×h. */
export function drawPolygonMask(ctx, polygon, w, h) {
  if (!polygon?.length) return;
  ctx.beginPath();
  polygon.forEach(([px, py], i) => {
    const x = (px / 100) * w;
    const y = (py / 100) * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = '#fff';
  ctx.fill();
}

/**
 * Paint color onto base while preserving luminance (shadows/texture).
 * maskCanvas: white = paint zone (alpha used).
 */
export function applyPaintWithLuminance(baseImageData, maskImageData, hex) {
  const { r: pr, g: pg, b: pb } = hexToRgb(hex);
  const out = new ImageData(new Uint8ClampedArray(baseImageData.data), baseImageData.width, baseImageData.height);
  const bd = baseImageData.data;
  const md = maskImageData.data;
  const od = out.data;
  const len = bd.length;

  for (let i = 0; i < len; i += 4) {
    const ma = md[i + 3] / 255;
    if (ma < 0.02) continue;

    const br = bd[i];
    const bg = bd[i + 1];
    const bb = bd[i + 2];
    // Relative luminance of original pixel
    const lum = (0.299 * br + 0.587 * bg + 0.114 * bb) / 255;
    // Soft contrast so dark areas stay darker
    const shade = Math.pow(lum, 0.85) * 1.15;
    const nr = Math.min(255, pr * shade);
    const ng = Math.min(255, pg * shade);
    const nb = Math.min(255, pb * shade);
    const a = Math.min(1, ma * 0.92);

    od[i] = br * (1 - a) + nr * a;
    od[i + 1] = bg * (1 - a) + ng * a;
    od[i + 2] = bb * (1 - a) + nb * a;
    od[i + 3] = 255;
  }
  return out;
}

export function resizeImageToCanvas(img, maxSide = 1400) {
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return c;
}

export function pointInPolygon(px, py, polygon, w, h) {
  // Ray casting in pixel space
  const pts = polygon.map(([x, y]) => [(x / 100) * w, (y / 100) * h]);
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 0.0001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
