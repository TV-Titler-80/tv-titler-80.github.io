/* SD test cards on the same sampling grid as the title compositor.
   Explicit boundaries avoid cumulative rounding errors. See SIGNAL.md for
   level conventions and the limits of rendering analogue tags into RGB. */
function colourBars(system, width = 720) {
  const ntsc = system.startsWith('ntsc');
  const h = systems[system].h;
  const patches = [];
  const byte = (level) => clamp(Math.round(level * 255), 0, 255);
  const grey = (level) => [level, level, level];

  function band(y, end, colours, edges) {
    let x = 0;
    colours.forEach((value, i) => {
      const right = Math.round(width * (edges ? edges[i] : (i + 1) / colours.length));
      patches.push({ x, y, w: right - x, h: end - y, rgb: value.map(byte) });
      x = right;
    });
  }

  // NTSC-M setup is displayed explicitly to keep all PLUGE steps visible.
  // The six chromatic bars use 75% of the range from black to white.
  const black = ntsc ? 0.075 : 0;
  const high = black + 0.75 * (1 - black);
  const colours = [7, 6, 3, 2, 5, 4, 1, 0].map((mask) => [4, 2, 1].map((bit) => (mask & bit ? high : black)));
  if (!ntsc) {
    // EBU 100/0/75/0, ITU-R BT.471-1 figure 1b.
    colours[0] = grey(1);
    band(0, h, colours);
    return patches;
  }

  // SMPTE EG 1 SD. The reverse-blue strip occupies 1/12 of the picture.
  const top = (2 * h) / 3,
    base = (3 * h) / 4;
  band(0, top, colours.slice(0, 7));
  band(
    top,
    base,
    [6, 7, 4, 7, 2, 7, 0].map((i) => colours[i])
  );
  // 40 IRE p-p phasors about black, converted from Y'IQ. Clamp only
  // at the RGB boundary. Some -I and +Q values lie outside RGB gamut.
  const iq = (i, q) => [
    black + 0.956 * i + 0.621 * q,
    black - 0.272 * i - 0.647 * q,
    black - 1.106 * i + 1.703 * q,
  ];
  band(
    base,
    h,
    [iq(-0.2, 0), grey(1), iq(0, 0.2), grey(black), grey(0.035), grey(black), grey(0.115), grey(black)],
    [5 / 28, 10 / 28, 15 / 28, 20 / 28, 16 / 21, 17 / 21, 18 / 21, 1]
  );
  return patches;
}

function paintColourBars(ctx, system) {
  for (const { x, y, w, h, rgb } of colourBars(system, ctx.canvas.width)) {
    ctx.fillStyle = 'rgb(' + rgb.join(',') + ')';
    ctx.fillRect(x, y, w, h);
  }
}
