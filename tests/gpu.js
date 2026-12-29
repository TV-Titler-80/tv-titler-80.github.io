// Standalone, on-device check of the actual WebGL path against the CPU.
// Uses synthetic pixels only. No project, device ID or telemetry is read.
const progress = document.querySelector('progress');
function canvas(w, h) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el;
}
function labels() {
  $('description').textContent = msg('gpuIntro', { n: testCases.length });
  $('limits').textContent = msg('gpuLimits');
  const keys = ['gpuRow', 'gpuSystem', 'gpuPath', 'gpuMean', 'gpuPercentile', 'gpuMax', 'gpuResult'].map(
    (k) => msg(k)
  );
  $('labels').replaceChildren(
    ...keys.map((k) => {
      let cell = document.createElement('th');
      cell.textContent = k;
      return cell;
    })
  );
  $('status').textContent = '';
  progress.value = 0;
  $('results').replaceChildren();
  $('run').textContent = msg('gpuRun');
}
languagePicker(labels);
function measureDiff(a, b) {
  const counts = new Uint32Array(256);
  let sum = 0,
    max = 0;
  for (let i = 0; i < a.length; i += 4)
    for (let k = 0; k < 3; k++) {
      const e = Math.abs(a[i + k] - b[i + k]);
      counts[e]++;
      sum += e;
      max = Math.max(e, max);
    }
  const n = (a.length / 4) * 3;
  let p = 0,
    seen = counts[0];
  while (seen < 0.999 * n && p < 255) seen += counts[++p];
  return { mean: sum / n, p, max, pass: sum / n < 0.1 && p <= 2 && max <= 4 };
}
$('run').onclick = async () => {
  labels();
  $('run').disabled = $('language').disabled = true;
  try {
    studioGpu = studioGpu || makeStudio();
    if (!studioGpu) {
      $('status').textContent = msg('gpuUnavailable');
      return;
    }
    const source = testPattern(),
      data = canvas(720, 576),
      ctx = data.getContext('2d', { alpha: false, willReadFrequently: true });
    const total = testCases.length;
    progress.max = total;
    let passed = 0;
    for (let i = 0; i < total; i++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const { h, f, profile } = prepareCase(i);
      if (data.height !== h) data.height = h;
      const input = ctx.createImageData(720, h);
      input.data.set(source.subarray(0, 720 * h * 4));
      ctx.putImageData(input, 0, 0);
      if (S.sideBlanking) {
        applySideBlanking(ctx, S);
        input.data.set(ctx.getImageData(0, 0, 720, h).data);
      }
      const flow = stages();
      const cpu = filterReference(input, f, flow).data;
      const gpu = studioGpu(data, f, flow);
      ctx.drawImage(gpu, 0, 0);
      const { mean, p, max, pass } = measureDiff(cpu, ctx.getImageData(0, 0, 720, h).data);
      const system = S.system === 'ntsc59' ? 'NTSC 59.94' : S.system.toUpperCase();
      const route = flow
        .map((k) =>
          k === 'sd' || k === 'secam'
            ? S.satellite
              ? 'TV (SAT)'
              : 'TV'
            : { sp: 'Betacam SP', spCopy: 'SP × 2', vhs: 'VHS', svhs: 'S-VHS', worn: 'VHS*' }[profile]
        )
        .join(' → ');
      const row = $('results').insertRow();
      if (pass) passed++;
      else row.className = 'warn';
      for (const item of [
        i + 1,
        system,
        route +
          (S.majorLoss ? ' + ' + msg('gpuLoss') : '') +
          (S.sideBlanking ? ' + ' + msg('gpuBorders') : ''),
        mean.toFixed(5),
        p,
        max,
        pass ? 'OK' : msg('gpuCheck'),
      ])
        row.insertCell().textContent = item;
      progress.value = i + 1;
      $('status').textContent = i + 1 + ' / ' + total;
    }
    $('status').textContent = msg('gpuPassed', { n: passed, total });
  } catch (error) {
    $('status').textContent = msg('gpuInterrupted') + ' ' + error.message;
  } finally {
    $('run').disabled = $('language').disabled = false;
  }
};
