// Horizontal blanking visible at the edges of the captured active line.
// The two narrow black strips are applied after the keyer, before decoding.
// They never rescale the picture. Grain, time-base error and colour bleed
// all come from the normal signal path, including during CPU export.
function buildSideMatte(settings, h) {
  const { blankLeft: left, blankRight: right, blankSoft: soft, blankBow: bow } = settings;
  const span = Math.ceil(Math.max(left, right) + soft * 0.5 + 2);
  const rgba = new Uint8ClampedArray(2 * span * h * 4);
  // Integrate a smoothstep ramp over one sample. Fractional widths and the
  // curve at the top are thus stable even with a very sharp source edge.
  function integral(z) {
    if (z <= 0) return 0;
    if (z >= 1) return z - 0.5;
    return z * z * z * (1 - 0.5 * z);
  }
  function coverage(distance, width) {
    if (width <= 0) return 0;
    const ramp = Math.min(soft, 2 * width),
      t = width - distance;
    if (ramp < 1e-6) return 255 * clamp(t + 0.5, 0, 1);
    if (t <= -(ramp + 1) / 2) return 0;
    if (t >= (ramp + 1) / 2) return 255;
    const a = 0.5 + (t - 0.5) / ramp;
    return 255 * ramp * (integral(a + 1 / ramp) - integral(a));
  }
  for (let y = 0; y < h; y++) {
    // A small fixed skew and a faster recovery near the top of the VHS example.
    // Tape jitter, when selected, is applied downstream to the entire line.
    const v = (y + 0.5) / h;
    const shift = bow ? 1.1 * (v - 0.5) - 1.05 * Math.exp(-12 * v) : 0;
    const l = left + shift * Math.min(1, left / 2);
    const r = right - shift * 0.75 * Math.min(1, right / 2);
    const row = y * 2 * span;
    for (let x = 0; x < span; x++) {
      rgba[(row + x) * 4 + 3] = coverage(x + 0.5, l);
      rgba[(row + 2 * span - 1 - x) * 4 + 3] = coverage(x + 0.5, r);
    }
  }
  return { span, rgba };
}

// Cache only one matte. Steady playback needs two small unscaled blits
// and no full-frame readback, even when WebGL is enabled.
let sideMatte = null;
function applySideBlanking(ctx, settings) {
  const { sideBlanking, blankLeft, blankRight, blankSoft, blankBow } = settings;
  if (!sideBlanking || (!blankLeft && !blankRight)) return;
  const { width, height: h } = ctx.canvas;
  const key = [h, blankLeft, blankRight, blankSoft, blankBow].join('/');
  if (sideMatte?.key !== key) {
    const { span, rgba } = buildSideMatte(settings, h);
    const bitmap = canvas(2 * span, h);
    bitmap.getContext('2d').putImageData(new ImageData(rgba, 2 * span, h), 0, 0);
    sideMatte = { key, bitmap, span };
  }
  const { bitmap, span } = sideMatte;
  if (blankLeft) ctx.drawImage(bitmap, 0, 0, span, h, 0, 0, span, h);
  if (blankRight) ctx.drawImage(bitmap, span, 0, span, h, width - span, 0, span, h);
}
