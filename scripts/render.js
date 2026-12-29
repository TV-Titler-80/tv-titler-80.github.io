// Shape and cache low-resolution glyphs before applying shadows and the key aperture.
const out = $('output'),
  ox = out.getContext('2d', { alpha: false });
function canvas(w = 1, h = 1) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el;
}
const scene = canvas(720, 576),
  sc = scene.getContext('2d', { alpha: false, willReadFrequently: true });
const stillBuffer = canvas(720, 576);
let lastStill = null;
const titleFrame = canvas(720, 576),
  tx = titleFrame.getContext('2d');
const measure = canvas().getContext('2d'),
  files = new Map(),
  locals = new Map();
let bounds = [],
  cache = new WeakMap(),
  pixels = 0;
function invalidate() {
  cache = new WeakMap();
  pixels = 0;
}
function setFormat() {
  const { w, h } = spec();
  if (out.width !== w || out.height !== h) {
    out.width = w;
    out.height = h;
    scene.height = h;
    titleFrame.height = h;
    invalidate();
  }
}
const availableFont = (name) => fonts.includes(name) || locals.has(name);
const family = (l) => locals.get(l.font)?.key || (availableFont(l.font) ? l.font : fonts[0]);
const seg =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('pl', { granularity: 'grapheme' }) : null;
function letters(text) {
  return seg ? Array.from(seg.segment(text), (s) => s.segment) : Array.from(text);
}
const horiz = (l) => l.anim === 'left' || l.anim === 'right';
const vert = (l) => l.anim === 'up' || l.anim === 'down';
function layout(l) {
  if (cache.has(l)) return cache.get(l);
  const { w } = spec(),
    ratio = 720 / w,
    xf = (ratio * l.width) / 100;

  const style = (face, size, colour) => {
    const fontAt = (n) => `${l.bold ? 700 : 400} ${n}px "${face}","Inter",sans-serif`;
    measure.font = fontAt(256);
    const meter = measure.measureText('H'),
      em = (size * 256) / ((meter.actualBoundingBoxAscent || 170) + (meter.actualBoundingBoxDescent || 0));
    return { font: fontAt(em), em, size, colour, widths: new Map(), pairs: new Map() };
  };
  const grid = S.grid,
    rows = [],
    main = style(family(l), l.size, l.colour);
  const second =
    l.roles && !horiz(l)
      ? style(family({ font: l.roleFont }), Math.round((l.size * l.roleScale) / 100), l.roleColour)
      : null;
  const em = Math.max(main.em, second?.em || 0);

  const text = (l.uppercase ? l.text.toUpperCase() : l.text).normalize('NFC').replace(/\t/g, '    ');
  const lines = horiz(l) ? [text.replace(/\n/g, '     ')] : text.split('\n');
  const step = Math.round((l.size * l.leading) / 100),
    pad = Math.ceil((l.edge ? l.edgeSize : 0) + (l.shadow ? l.offset : 0) + em * 0.34 + 5);
  let max = 0;
  for (const line of lines) {
    const role = second && line.startsWith('*');
    const str = role ? line.slice(1).trimStart() : line;
    const face = role ? second : main,
      { widths, pairs } = face;
    measure.font = face.font;
    measure.fontKerning = 'none';
    let x = 0,
      last = '',
      glyphs = [],
      sp = l.spacing * ratio;
    for (const g of letters(str)) {
      if (!widths.has(g)) widths.set(g, measure.measureText(g).width);
      if (!grid && last) {
        const pair = last + g;
        if (!pairs.has(pair)) {
          measure.fontKerning = 'normal';
          pairs.set(pair, (measure.measureText(pair).width - widths.get(last) - widths.get(g)) * xf);
          measure.fontKerning = 'none';
        }
        x += pairs.get(pair);
      }
      glyphs.push([g, x]);
      const dx = widths.get(g) * xf + sp;
      x += Math.max(1, grid ? Math.round(dx / grid) * grid : dx);
      last = g;
    }
    const len = Math.max(0, Math.round(x - sp));
    max = Math.max(max, len);
    rows.push({ len, glyphs, tiles: new Map(), face });
  }
  const data = { ratio, xf, em, step, rows, pad, max, block: (lines.length - 1) * step + l.size };
  cache.set(l, data);
  return data;
}
// Quantize the fill and key separately so thin outlines survive the two-level mode.
function rasterKey(mask, colour) {
  const ctx = mask.getContext('2d', { willReadFrequently: true }),
    w = mask.width,
    h = mask.height;
  const im = ctx.getImageData(0, 0, w, h),
    a = im.data,
    levels = S.aa - 1,
    soft = S.soft / 100;
  const base = parseInt(colour.slice(1), 16),
    r = base >> 16,
    g = (base >> 8) & 255,
    b = base & 255;
  const values = new Uint8Array(w * h),
    table = new Uint8Array(256);
  for (let i = 0; i < 256; i++) table[i] = (Math.round((i / 255) * levels) * 255) / levels;
  for (let i = 0; i < values.length; i++) values[i] = table[a[i * 4 + 3]];
  for (let i = 0, k = 0; i < values.length; i++, k += 4) {
    let v = values[i];
    if (soft && i >= w && i + w < values.length)
      v = v * (1 - soft) + (values[i - w] + values[i + w]) * soft * 0.5;
    a[k] = r;
    a[k + 1] = g;
    a[k + 2] = b;
    a[k + 3] = v;
  }
  ctx.putImageData(im, 0, 0);
}
const TILE = 1440;
function tile(l, d, row, num) {
  if (row.tiles.has(num)) return row.tiles.get(num);
  const { pad, xf, em, ratio } = d,
    { font, size, colour } = row.face,
    start = num * TILE;
  const tw = Math.min(TILE, row.len + 2 * pad - start),
    th = Math.ceil(l.size + 2 * pad + em * 0.22);
  const result = canvas(tw, th),
    ctx = result.getContext('2d');
  const mask = canvas(tw + pad * 2, th),
    m = mask.getContext('2d', { willReadFrequently: true });
  const dx = l.shadow ? Math.round(l.offset * ratio * Math.sin((l.angle * Math.PI) / 180)) : 0;
  const dy = l.shadow ? Math.round(l.offset * Math.cos((l.angle * Math.PI) / 180)) : 0;
  const glyphs = row.glyphs.filter(
    ([g, x]) => x >= start - 3 * pad - 2 * em * xf && x < start + tw + 2 * pad
  );
  function key(edge, colour) {
    m.resetTransform();
    m.clearRect(0, 0, mask.width, mask.height);
    m.setTransform(xf, 0, l.italic ? -0.215 * xf : 0, 1, 2 * pad - start, pad + l.size);
    m.lineJoin = 'round';
    m.font = font;
    m.textBaseline = 'alphabetic';
    m.fontKerning = 'none';
    m.fillStyle = m.strokeStyle = '#fff';
    m.lineWidth = 2 * (edge + (l.bold ? Math.max(0.16, size * 0.011) : 0));
    for (const [g, x] of glyphs) {
      if (edge || l.bold) m.strokeText(g, x / xf, 0);
      m.fillText(g, x / xf, 0);
    }
    rasterKey(mask, colour);
  }
  const edge = l.edge ? l.edgeSize : 0;
  if (l.shadow) {
    key(edge, l.shadowColour);
    const length = l.solid ? Math.max(1, Math.abs(dx), Math.abs(dy)) : 1;
    for (let j = length; j > 0; j--)
      ctx.drawImage(mask, -pad + Math.round((dx * j) / length), Math.round((dy * j) / length));
  }
  if (edge) {
    key(edge, l.edgeColour);
    ctx.drawImage(mask, -pad, 0);
  }
  key(0, colour);
  ctx.drawImage(mask, -pad, 0);
  if (pixels > 18000000) invalidate();
  pixels += tw * th;
  row.tiles.set(num, result);
  return result;
}
function linePos(l, d, time) {
  const [first, exclusive] = framesOf(l);
  const current = Math.round(time * fps()),
    last = exclusive - 1;
  const elapsed = (current - first) / fps();
  const f = clamp((current - first) / Math.max(1, last - first), 0, 1);
  let x = Math.round(l.x * 7.2),
    y = Math.round((l.y * spec().h) / 100 - d.block / 2);
  if (vert(l)) {
    const t = l.anim === 'up' ? f : 1 - f;
    y = Math.round(spec().h + d.pad - travel(l) * t);
  }
  if (horiz(l)) {
    const t = l.anim === 'left' ? f : 1 - f;
    x = Math.round(720 + d.pad - travel(l) * t);
  }
  const alpha =
    elapsed < 0 || current > last
      ? 0
      : Math.min(
          1,
          l.fadeIn ? elapsed / l.fadeIn : 1,
          l.fadeOut ? Math.max(0, (last - current) / fps()) / l.fadeOut : 1
        );
  return { x, y, alpha };
}
// The fixed key aperture is independent of the scrolling text's origin and speed.
function aperture(l) {
  const h = spec().h;
  if (!l.crop) return { x: 0, y: 0, w: 720, h };
  const x = Math.round(7.2 * l.cropLeft),
    y = Math.round((h * l.cropTop) / 100);
  return {
    x,
    y,
    w: Math.max(1, 720 - x - Math.round(7.2 * l.cropRight)),
    h: Math.max(1, h - y - Math.round((h * l.cropBottom) / 100)),
  };
}
function drawLayer(ctx, l, t) {
  if (!l.visible || !l.text) return;
  const d = layout(l),
    { x, y, alpha } = linePos(l, d, t),
    { step, pad, max, block } = d;
  if (alpha <= 0) return;
  const left = Math.round(x - (horiz(l) || l.align === 'left' ? 0 : l.align === 'center' ? max / 2 : max));
  ctx.save();
  ctx.globalAlpha = alpha;
  const a = aperture(l);
  const clip = () => {
    ctx.beginPath();
    ctx.rect(a.x, a.y, a.w, a.h);
    ctx.clip();
    ctx.beginPath();
  };
  if (l.crop && l.cropPlate) clip();
  if (l.bar !== 'none') {
    const px = Math.round((l.size * l.padX) / 100),
      py = Math.round((l.size * l.padY) / 100),
      dy = l.barOffset;
    ctx.fillStyle = l.barColour;
    ctx.globalAlpha = (alpha * l.opacity) / 100;
    if (l.bar === 'rails') {
      const hh = l.ruleSize || Math.max(2, Math.round(l.size * 0.23));
      ctx.fillRect(0, y - py - hh + dy, 720, hh);
      ctx.fillRect(0, y + block + py + dy, 720, hh);
    } else if (l.bar === 'rules') {
      const cy = Math.round(y + block / 2) + dy,
        gap = Math.round((l.size * (l.padX + 5)) / 100),
        len = Math.round((l.size * l.ruleLength) / 100),
        hh = l.ruleSize || Math.max(2, Math.round(l.size * 0.085));
      ctx.fillRect(left - gap - len, cy, len, hh);
      ctx.fillRect(left + max + gap, cy, len, hh);
    } else {
      const wide = l.bar === 'band',
        xb = wide ? 0 : left - px,
        yb = y - py + dy,
        w = wide ? 720 : max + px * 2,
        h = block + 2 * py;
      ctx.fillRect(xb, yb, w, h);
      if (l.borderSize) {
        const r = Math.min(l.borderSize, h >> 1, w >> 1);
        ctx.fillStyle = l.borderColour;
        ctx.fillRect(xb, yb, w, r);
        ctx.fillRect(xb, yb + h - r, w, r);
        if (!wide) {
          ctx.fillRect(xb, yb + r, r, h - 2 * r);
          ctx.fillRect(xb + w - r, yb + r, r, h - 2 * r);
        }
      }
    }
  }
  ctx.globalAlpha = (alpha * l.ink) / 100;
  // Each tile already contains the fill, the complete border and the shadow.
  if (l.crop && !l.cropPlate) clip();
  const start = Math.max(0, Math.floor((a.y - y - 2 * pad - l.size) / step));
  for (let k = start; k < d.rows.length; k++) {
    const row = d.rows[k],
      top = y + k * step - pad;
    if (top > a.y + a.h) break;
    if (!row.glyphs.length) continue;
    const xx = Math.round(
      left - pad + (l.align === 'center' ? (max - row.len) / 2 : l.align === 'right' ? max - row.len : 0)
    );
    for (
      let num = Math.max(0, Math.floor(-xx / TILE));
      num * TILE < row.len + 2 * pad && xx + num * TILE < 720;
      num++
    ) {
      ctx.drawImage(tile(l, d, row, num), xx + num * TILE, top);
    }
  }
  ctx.restore();
  const x0 = Math.max(a.x, left - 8),
    y0 = Math.max(a.y, y - 9);
  const w = Math.min(a.x + a.w, left + max + 8) - x0,
    h = Math.min(a.y + a.h, y + block + 11) - y0;
  return w > 0 && h > 0 ? { x: x0, y: y0, w, h } : null;
}
const sourceFile = () => (S.bg === 'media' ? files.get(S.media) : null);
const movie = () => (sourceFile()?.video ? sourceFile().el : null);
const hasBars = () => S.bg === 'city' && S.photo === 'bars';
function background(ctx, t) {
  const h = spec().h;
  if (hasBars()) {
    // Cache the unprocessed background only. Recompute on a standard change.
    if (lastStill !== S.system || stillBuffer.height !== h) {
      stillBuffer.height = h;
      paintColourBars(stillBuffer.getContext('2d'), S.system);
      lastStill = S.system;
    }
    ctx.drawImage(stillBuffer, 0, 0);
    return;
  }
  const src = S.bg === 'city' ? $(S.photo) : sourceFile()?.el;
  ctx.fillStyle = S.bgColor;
  ctx.fillRect(0, 0, 720, h);
  if (!src) return;
  const w0 = src.videoWidth || src.naturalWidth,
    h0 = src.videoHeight || src.naturalHeight;
  if (!w0 || !h0 || ('readyState' in src && src.readyState < 2)) return;
  const fit = S.bg === 'city' ? 'cover' : S.fit;
  let w = 720,
    hh = h;
  if (fit !== 'stretch') {
    const f = (fit === 'cover' ? Math.max : Math.min)(spec().w / w0, h / h0);
    w = (w0 * f * 720) / spec().w;
    hh = h0 * f;
  }
  if (S.bg === 'city') {
    if (lastStill !== src || stillBuffer.height !== h) {
      stillBuffer.height = h;
      stillBuffer.getContext('2d').drawImage(src, (720 - w) / 2, (h - hh) / 2, w, hh);
      lastStill = src;
    }
    ctx.drawImage(stillBuffer, 0, 0);
  } else ctx.drawImage(src, (720 - w) / 2, (h - hh) / 2, w, hh);
}

function draw(f = frame, transparent = false, reference = rendering) {
  setFormat();
  const { w, h } = spec(),
    t = f / fps();
  tx.clearRect(0, 0, 720, h);
  bounds = S.items.map((l) => drawLayer(tx, l, t));
  if (transparent) {
    const only = canvas(w, h);
    only.getContext('2d').drawImage(titleFrame, 0, 0, w, h);
    return only;
  }
  ox.imageSmoothingEnabled = true;
  ox.imageSmoothingQuality = 'low';
  if (hasBars() && S.fx === 'clean' && !S.sideBlanking) {
    // At square pixels a second resampling would blend the calibrated
    // levels along each edge. Map the original fractions directly instead.
    paintColourBars(ox, S.system);
    ox.drawImage(titleFrame, 0, 0, w, h);
  } else {
    background(sc, t);
    sc.drawImage(titleFrame, 0, 0);
    // Blank the complete source before either signal engine sees it.
    applySideBlanking(sc, S);
    const result = applySignal(scene, sc, f, reference);
    ox.drawImage(result, 0, 0, w, h);
  }
  if (!reference && !playing) updateSummary();
  return out;
}
function secondsFor(v, t) {
  const length = v.duration - S.trim;
  if (!Number.isFinite(length) || length <= 0) return 0;
  return S.trim + (S.loopVideo ? t % length : Math.min(t, Math.max(0, length - 0.001)));
}
function travel(l) {
  const d = layout(l);
  const len = vert(l) ? spec().h + d.block + 2 * d.pad : 720 + d.max + 2 * d.pad;
  return len + (len % 2);
}
