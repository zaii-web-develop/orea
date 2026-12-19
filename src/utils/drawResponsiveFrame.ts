export interface DrawRect {
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
  needsBackdropFill: boolean;
}

/**
 * Computes mathematically accurate, product-safe responsive framing for the
 * 16:9 ORÉA pour sequence across desktop, laptop, ultrawide, tablet, and portrait mobile.
 *
 * - Standard desktop/laptop (aspect 1.15..2.05): immersive full-bleed cover fit.
 * - Ultrawide (> 2.05): caps vertical cropping so the floating cap & bottle base remain safe.
 * - Portrait / Mobile (< 1.0): hybrid protected fit keeping the full bottle silhouette,
 *   pouring stream, and elevated copper cap cleanly visible inside #FAF4EE warm porcelain.
 */
export function computeResponsiveFrameRect(
  viewportWidth: number,
  viewportHeight: number,
  imageWidth: number,
  imageHeight: number
): DrawRect {
  if (viewportWidth <= 0 || viewportHeight <= 0 || imageWidth <= 0 || imageHeight <= 0) {
    return { drawX: 0, drawY: 0, drawWidth: 0, drawHeight: 0, needsBackdropFill: true };
  }

  const vpAspect = viewportWidth / viewportHeight;
  let scale: number;
  let focalY = 0.5;

  if (vpAspect < 1.0) {
    // Portrait mobile: protect the entire central bottle + pouring stream + hovering cap
    // The bottle occupies roughly the middle ~46% of the 16:9 width and ~88% of height.
    const safeWidthScale = viewportWidth / (imageWidth * 0.62);
    const safeHeightScale = (viewportHeight * 0.72) / imageHeight;
    scale = Math.min(safeWidthScale, safeHeightScale);
    focalY = 0.52;
  } else if (vpAspect > 2.35) {
    // True ultrawide (21:9+): avoid excessive vertical crop that would clip the elevated copper cap
    const containScale = viewportHeight / imageHeight;
    const coverScale = viewportWidth / imageWidth;
    scale = Math.min(coverScale, containScale * 1.18);
    focalY = 0.5;
  } else {
    // Desktop / laptop / landscape tablet: full-bleed cover fit
    scale = Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight);
    focalY = 0.5;
  }

  const drawWidth = Math.round(imageWidth * scale);
  const drawHeight = Math.round(imageHeight * scale);
  const drawX = Math.round((viewportWidth - drawWidth) * 0.5);
  const drawY = Math.round((viewportHeight - drawHeight) * focalY);

  const needsBackdropFill =
    drawX > 0 ||
    drawY > 0 ||
    drawX + drawWidth < viewportWidth ||
    drawY + drawHeight < viewportHeight;

  return { drawX, drawY, drawWidth, drawHeight, needsBackdropFill };
}

/**
 * Draws a decoded frame onto a DPR-transformed Canvas 2D context with zero blur,
 * opaque pixel-aligned coordinates, and warm porcelain backdrop fill when needed.
 */
export function drawFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  source: ImageBitmap | HTMLImageElement,
  rect: DrawRect,
  viewportWidth: number,
  viewportHeight: number
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (rect.needsBackdropFill) {
    ctx.fillStyle = "#FAF4EE";
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);
  }

  ctx.drawImage(
    source,
    rect.drawX,
    rect.drawY,
    rect.drawWidth,
    rect.drawHeight
  );
}
