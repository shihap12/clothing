/**
 * Canvas-2D textured triangle rendering (affine per triangle). Used only by the
 * admin sample-pose preview, where WebGL and a camera are not needed.
 */
export function drawTexturedMesh(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  uv: Float32Array,
  positions: Float32Array,
  indices: Uint32Array,
  alpha: Float32Array,
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [indices[t], indices[t + 1], indices[t + 2]];
    const opacity = (alpha[a] + alpha[b] + alpha[c]) / 3;
    if (opacity < 0.05) continue;
    const u0 = uv[a * 2] * iw, v0 = uv[a * 2 + 1] * ih;
    const u1 = uv[b * 2] * iw, v1 = uv[b * 2 + 1] * ih;
    const u2 = uv[c * 2] * iw, v2 = uv[c * 2 + 1] * ih;
    const x0 = positions[a * 2], y0 = positions[a * 2 + 1];
    const x1 = positions[b * 2], y1 = positions[b * 2 + 1];
    const x2 = positions[c * 2], y2 = positions[c * 2 + 1];
    const det = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
    if (Math.abs(det) < 1e-6) continue;
    // Solve the affine map texture -> screen.
    const m11 = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / det;
    const m12 = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / det;
    const m21 = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / det;
    const m22 = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / det;
    const dx = x0 - m11 * u0 - m12 * v0;
    const dy = y0 - m21 * u0 - m22 * v0;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    // Slightly expand the triangle to hide seams between neighbours.
    const cx = (x0 + x1 + x2) / 3;
    const cy = (y0 + y1 + y2) / 3;
    const grow = (x: number, y: number): [number, number] => [x + Math.sign(x - cx) * 0.6, y + Math.sign(y - cy) * 0.6];
    ctx.moveTo(...grow(x0, y0));
    ctx.lineTo(...grow(x1, y1));
    ctx.lineTo(...grow(x2, y2));
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(m11, m21, m12, m22, dx, dy);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }
}
