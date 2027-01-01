/* Single-track, constant-rate video. WebCodecs produces elementary frames.
   This writer uses one chunk, no reordering, exact n/d timescale. */
const bytes = (...args) => new Uint8Array(args);
const zeros = (n) => new Uint8Array(n),
  ascii = (str) => new TextEncoder().encode(str);
const u16 = (n) => bytes(n >> 8, n),
  u32 = (n) => bytes(n >>> 24, n >>> 16, n >>> 8, n);
const list32 = (arr) => {
  const b = zeros(arr.length * 4),
    d = new DataView(b.buffer);
  for (let i = 0; i < arr.length; i++) d.setUint32(i * 4, arr[i]);
  return b;
};
function concat(...xs) {
  const out = zeros(xs.reduce((n, a) => n + a.length, 0));
  let at = 0;
  for (const x of xs) {
    out.set(x, at);
    at += x.length;
  }
  return out;
}
const box = (id, ...parts) => concat(u32(8 + parts.reduce((s, x) => s + x.length, 0)), ascii(id), ...parts);
const fullBox = (id, flags, ...rest) => box(id, u32(flags), ...rest);
function mp4Video(track, fmt, sz) {
  const { w, h, n, d } = sz,
    nt = track.frames.length,
    len = nt * d,
    png = fmt === 'png',
    mov = png || fmt === 'jpeg';
  const head = mov
    ? box('ftyp', ascii('qt  '), u32(0), ascii('qt  '))
    : box('ftyp', ascii('isom'), u32(512), ascii('isomiso2avc1mp41'));
  const matrix = list32([65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824]);
  const mvhd = fullBox(
    'mvhd',
    0,
    zeros(8),
    u32(n),
    u32(len),
    u32(65536),
    u16(256),
    zeros(10),
    matrix,
    zeros(24),
    u32(2)
  );
  const tkhd = fullBox(
    'tkhd',
    7,
    zeros(8),
    u32(1),
    zeros(4),
    u32(len),
    zeros(16),
    matrix,
    u32(w * 65536),
    u32(h * 65536)
  );
  const mdhd = fullBox('mdhd', 0, zeros(8), u32(n), u32(len), u16(0x55c4), zeros(2));
  const hdlr = fullBox(
    'hdlr',
    0,
    mov ? ascii('mhlr') : zeros(4),
    ascii('vide'),
    zeros(12),
    mov ? bytes(12) : zeros(0),
    ascii('TV Titler 80'),
    bytes(0)
  );
  const vmhd = fullBox('vmhd', 1, zeros(8)),
    dinf = box('dinf', fullBox('dref', 0, u32(1), fullBox('url ', 1)));
  if (!mov && !track.config) throw Error('Brak konfiguracji H.264. Wybierz inny format.');
  const sample = box(
    mov ? (png ? 'png ' : 'jpeg') : 'avc1',
    zeros(6),
    u16(1),
    zeros(16),
    u16(w),
    u16(h),
    u32(72 << 16),
    u32(72 << 16),
    zeros(4),
    u16(1),
    bytes(12),
    ascii('TV Titler 80'),
    zeros(19),
    u16(png ? 32 : 24),
    u16(65535),
    ...(mov ? [] : [box('avcC', track.config)])
  );
  const stsd = fullBox('stsd', 0, u32(1), sample);
  const stts = fullBox('stts', 0, u32(1), u32(nt), u32(d));
  const stsc = fullBox('stsc', 0, u32(1), u32(1), u32(nt), u32(1));
  const stsz = fullBox('stsz', 0, u32(0), u32(nt), list32(track.frames.map((a) => a.length)));
  const stco = fullBox('stco', 0, u32(1), u32(head.length + 8));
  const stbl = box(
    'stbl',
    stsd,
    stts,
    stsc,
    stsz,
    stco,
    ...(mov ? [] : [fullBox('stss', 0, u32(track.keys.length), list32(track.keys))])
  );
  const moov = box('moov', mvhd, box('trak', tkhd, box('mdia', mdhd, hdlr, box('minf', vmhd, dinf, stbl))));
  const total = track.frames.reduce((s, a) => s + a.length, 0);
  return new Blob([head, u32(8 + total), ascii('mdat'), ...track.frames, moov], {
    type: mov ? 'video/quicktime' : 'video/mp4',
  });
}
// WebM SimpleBlock timestamps in 100 µs units. Cue at each keyframe.
function ebInt(x, min = 1) {
  const a = [];
  do {
    a.unshift(x % 256);
    x = Math.floor(x / 256);
  } while (x || a.length < min);
  return bytes(...a);
}
function vint(n) {
  let m = 1;
  while (n >= 2 ** (7 * m) - 1) m++;
  const a = ebInt(n, m);
  a[0] |= 1 << (8 - m);
  return a;
}
function ebml(id, ...v) {
  const arr = v.map((x) => (typeof x === 'number' ? ebInt(x) : typeof x === 'string' ? ascii(x) : x));
  return concat(ebInt(id), vint(arr.reduce((s, x) => s + x.length, 0)), ...arr);
}
function webmVideo(track, fmt, sz) {
  const { w, h, n, d } = sz;
  const eb = ebml,
    header = eb(
      0x1a45dfa3,
      eb(0x4286, 1),
      eb(0x42f7, 1),
      eb(0x42f2, 4),
      eb(0x42f3, 8),
      eb(0x4282, 'webm'),
      eb(0x4287, 4),
      eb(0x4285, 2)
    );
  const scale = 100000,
    T = (i) => (i * 1e9 * d) / n / scale;
  const duration = zeros(8);
  new DataView(duration.buffer).setFloat64(0, T(track.frames.length));
  const info = eb(
    0x1549a966,
    eb(0x2ad7b1, scale),
    eb(0x4d80, 'TV Titler 80'),
    eb(0x5741, 'TV Titler 80'),
    eb(0x4489, duration)
  );
  const tracks = eb(
    0x1654ae6b,
    eb(
      0xae,
      eb(0xd7, 1),
      eb(0x73c5, 1),
      eb(0x83, 1),
      eb(0x9c, 0),
      eb(0x86, fmt === 'vp9' ? 'V_VP9' : 'V_VP8'),
      eb(0x23e383, Math.round(T(1) * scale)),
      eb(0xe0, eb(0xb0, w), eb(0xba, h))
    )
  );
  const clusters = [],
    cues = [],
    keys = new Set(track.keys);
  let start = 0,
    group = [],
    pos = info.length + tracks.length;
  const push = () => {
    if (group.length) {
      const c = eb(0x1f43b675, eb(0xe7, start), ...group);
      clusters.push(c);
      pos += c.length;
      group = [];
    }
  };
  track.frames.forEach((frame, i) => {
    const key = keys.has(i + 1),
      t = Math.round(T(i));
    if (key || t - start > 32000) {
      push();
      start = t;
      if (key) cues.push(eb(0xbb, eb(0xb3, t), eb(0xb7, eb(0xf7, 1), eb(0xf1, pos))));
    }
    group.push(eb(0xa3, bytes(0x81), u16(t - start), bytes(key ? 128 : 0), frame));
  });
  push();
  const index = eb(0x1c53bb6b, ...cues);
  return new Blob([header, ebInt(0x18538067), vint(pos + index.length), info, tracks, ...clusters, index], {
    type: 'video/webm',
  });
}
const formats = {
  avc: { label: 'MP4 · H.264', ext: 'mp4', codec: 'avc1.42E020' },
  vp9: { label: 'WebM · VP9', ext: 'webm', codec: 'vp09.00.31.08' },
  vp8: { label: 'WebM · VP8', ext: 'webm', codec: 'vp8' },
  jpeg: { label: 'MOV · Motion JPEG', ext: 'mov' },
  png: { label: 'MOV · PNG z alfą (same napisy)', ext: 'mov' },
};
function encoderConfig(fmt, sz) {
  const config = {
    codec: formats[fmt].codec,
    width: sz.w,
    height: sz.h,
    bitrate: 9000000,
    framerate: sz.n / sz.d,
    latencyMode: 'realtime',
  };
  if (fmt === 'avc') config.avc = { format: 'avc' };
  return config;
}
async function available(sz) {
  const supported = [];
  for (const fmt of Object.keys(formats)) {
    if (!formats[fmt].codec) supported.push(fmt);
    else if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
      try {
        if ((await VideoEncoder.isConfigSupported(encoderConfig(fmt, sz))).supported) supported.push(fmt);
      } catch {}
    }
  }
  return supported;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const jpegQuality = 0.96;
function asBlob(c, mime = 'image/png', quality = jpegQuality) {
  return new Promise((ok, fail) =>
    c.toBlob((blob) => (blob ? ok(blob) : fail(Error('Nie udało się utworzyć obrazu.'))), mime, quality)
  );
}
// Chromium may defer toBlob() until idle. Encode one SD JPEG immediately
// and yield in the progress loop. Keep only the compressed bytes per frame.
async function movFrame(picture, mime) {
  if (mime === 'image/jpeg' && typeof Uint8Array.fromBase64 === 'function') {
    const prefix = 'data:image/jpeg;base64,';
    const url = picture.toDataURL(mime, jpegQuality);
    if (url.startsWith(prefix)) return Uint8Array.fromBase64(url.slice(prefix.length));
  }
  // Existing path for transparent PNG tracks and older browsers.
  const blob = await asBlob(picture, mime);
  return new Uint8Array(await blob.arrayBuffer());
}
async function accurateSeek(video, t) {
  const to = secondsFor(video, t);
  if (Math.abs(to - video.currentTime) < 0.00001 && video.readyState >= 2 && !video.seeking) return;
  await new Promise((ok, fail) => {
    const clean = () => {
      clearTimeout(timer);
      video.removeEventListener('seeked', done);
      video.removeEventListener('error', error);
    };
    const done = () => {
      clean();
      ok();
    };
    const error = () => {
      clean();
      fail(Error('Przeglądarka nie odczytała klatki wideo. Spróbuj przekodować tło do MP4 lub WebM.'));
    };
    const timer = setTimeout(error, 12000);
    video.addEventListener('seeked', done);
    video.addEventListener('error', error);
    video.currentTime = to;
  });
}
async function encodeFilm(fmt, progressFn, job, n = count()) {
  const sz = spec(),
    ts = (i) => Math.round((i * 1e6 * sz.d) / sz.n);
  const track = { frames: [], keys: [], config: null };
  let encoder = null,
    issue = null,
    used = 0,
    last = -1;
  const source = fmt === 'png' ? null : movie();
  try {
    if (formats[fmt].codec) {
      encoder = new VideoEncoder({
        output(chunk, metadata) {
          if (chunk.timestamp !== ts(track.frames.length)) {
            issue = Error('Koder pominął lub przestawił klatkę. Spróbuj innego formatu lub MOV.');
            return;
          }
          const data = zeros(chunk.byteLength);
          chunk.copyTo(data);
          track.frames.push(data);
          used += chunk.byteLength;
          if (chunk.type === 'key') track.keys.push(track.frames.length);
          if (metadata?.decoderConfig?.description)
            track.config = new Uint8Array(metadata.decoderConfig.description);
        },
        error: (e) => (issue = e),
      });
      encoder.configure(encoderConfig(fmt, sz));
    }
    for (let i = 0; i < n && !job.cancel; i++) {
      if (issue) throw issue;
      if (used > 500 * 1024 * 1024)
        throw Error(
          'Plik przekroczył 500 MB w pamięci. Skróć scenę lub wybierz format z mocniejszą kompresją.'
        );
      if (source) await accurateSeek(source, i / fps());
      const picture = draw(i, fmt === 'png');
      if (encoder) {
        const frame = new VideoFrame(picture, { timestamp: ts(i), duration: ts(i + 1) - ts(i) });
        try {
          encoder.encode(frame, { keyFrame: i % Math.round(2 * fps()) === 0 });
        } finally {
          frame.close();
        }
        if (encoder.encodeQueueSize > 8) await encoder.flush();
      } else {
        const data = await movFrame(picture, fmt === 'png' ? 'image/png' : 'image/jpeg');
        track.frames.push(data);
        used += data.byteLength;
      }
      if (performance.now() - last > 80 || i === n - 1) {
        progressFn(i + 1, n, used);
        last = performance.now();
        await wait(0);
      }
    }
    if (job.cancel) return;
    if (encoder) await encoder.flush();
    if (issue) throw issue;
    if (used > 500 * 1024 * 1024)
      throw Error(
        'Plik przekroczył 500 MB w pamięci. Skróć scenę lub wybierz format z mocniejszą kompresją.'
      );
    if (n !== track.frames.length) throw Error('Brak części klatek. Wybierz MOV lub inny kodek.');
    return formats[fmt].ext === 'webm' ? webmVideo(track, fmt, sz) : mp4Video(track, fmt, sz);
  } finally {
    if (encoder && encoder.state !== 'closed') encoder.close();
  }
}
