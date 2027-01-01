// Editor controls, generated per tab. Keep project strings escaped here.
// Use '@messageId' in static fragments. Escape dynamic localized strings.
const opts = (values, sel) =>
  values
    .map((s) => {
      const [key, name] = Array.isArray(s) ? s : [s, s];
      return `<option value="${esc(key)}"${String(key) === String(sel) ? ' selected' : ''}>${esc(name)}</option>`;
    })
    .join('');

const btn = (id, label, attrs = '') => `<button id="${id}" ${attrs}>${label}</button>`;
const value = (k) => (Object.hasOwn(S, k) ? S[k] : layer()[k]);

const group = (name, body, more = '') =>
  `<fieldset class="group ${more}">${name ? `<legend>${name}</legend>` : ''}${body}</fieldset>`;
const sub = (str) => `<p class="sub">${str}</p>`;
const num = (k, label, min, max, unit = '', step = 1, disabled = false, shown = value(k)) =>
  `<div class="sizefield"><input aria-label="${esc(label)}" data-bind="${k}" type="number" step="${step}" min="${min}" max="${max}" value="${shown}" ${disabled ? 'disabled' : ''}>${unit ? `<span>${unit}</span>` : ''}</div>`;
const slider = (k, label, min, max, unit = '', step = 1) =>
  `<div class="field"><label for="sl-${k}">${label}</label><input id="sl-${k}" data-bind="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${value(k)}">${num(k, label, min, max, unit, step)}</div>`;
const choose = (k, label, options) =>
  `<div class="row boxrow"><label for="sel-${k}" class="lab">${label}</label><select data-bind="${k}" id="sel-${k}">${opts(options, value(k))}</select></div>`;

const sw = (k, label) =>
  `<label><input type="checkbox" data-check="${k}" ${value(k) ? 'checked' : ''}> ${label}</label>`;
const swRow = (k, label) => `<div class="row">${sw(k, label)}</div>`;
const colour = (k, label) =>
  `<input type="color" data-bind="${k}" value="${value(k)}" aria-label="${label}" title="${label}">`;
const colors = (k, label, p = palette) =>
  `<div class="row"><label for="hex-${k}">${label}</label><div class="colorbox">${colour(k, label)}<input type="text" id="hex-${k}" aria-label="${label} HEX" value="${value(k)}" data-hex="${k}" maxlength="7" spellcheck="false"><select data-colors="${k}" aria-label="Paleta dla pola ${label}">${opts([['', 'Wybierz kolor'], ...p.map((c, i) => [c, (p === palette ? ['Biały', 'Czarny', 'Żółty', 'Czerwony', 'Błękitny', 'Fioletowy'] : ['Zielony', 'Niebieski', 'Czarny', 'Granatowy', 'Bordowy', 'Jasnoszary'])[i]])], '')}</select></div></div>`;
const segments = (k, options, cls = 'seg', name = '') => {
  const groupAttrs = name ? ` role="group" aria-label="${esc(name)}"` : '';
  const buttons = options.map(([id, label, desc]) => {
    const active = id === value(k);
    const title = esc(desc || label);
    return `<button class="${active ? 'on' : ''}" data-prop="${k}" data-choice="${id}" title="${title}" aria-label="${title}" aria-pressed="${active}">${label}</button>`;
  });
  return `<div class="${cls}"${groupAttrs}>${buttons.join('')}</div>`;
};

function alignmentButtons() {
  return segments(
    'align',
    [
      ['left', icon('AlignLeft'), 'Do lewej'],
      ['center', icon('AlignCenter'), 'Wyśrodkowanie'],
      ['right', icon('AlignRight'), 'Do prawej'],
    ],
    'seg alignment',
    'Wyrównanie'
  );
}

function motionButtons() {
  const choices = [
    ['still', 'Still', '@still'],
    ['up', 'ArrowUp', '@upRoll'],
    ['down', 'ArrowDown', '@downRoll'],
    ['left', 'ArrowLeft', '@leftCrawl'],
    ['right', 'ArrowRight', '@rightCrawl'],
  ];
  return segments(
    'anim',
    choices.map(([id, glyph, label]) => [id, icon(glyph) + label, label]),
    'seg motionChoices',
    'Ruch napisu'
  );
}

function layerBar() {
  const l = layer();
  return `<div class="row layerbar"><label for="layers">Warstwa</label><select id="layers" aria-label="Wybierz warstwę">${opts(
    S.items.map((a, i) => [i, `${i + 1}. ${layerName(a)}${a.visible ? '' : t(' (ukryta)')}`]),
    S.active
  )}</select>${btn('renameLayer', 'Zmień nazwę...')}${btn('eye', l.visible ? 'Ukryj' : 'Pokaż')}${btn('add', 'Dodaj')}${btn('copy', 'Powiel')}${btn('remove', 'Usuń', S.items.length === 1 ? 'disabled' : '')}</div>`;
}

function oversize() {
  const l = layer();
  return l.text && !horiz(l) && layout(l).max > 720 * 0.9;
}
function fitWidth() {
  const l = layer();
  if (horiz(l) || !l.text) return;
  remember();
  const target = 720 * 0.78;
  const ratio = target / Math.max(1, layout(l).max);
  l.size = clamp(Math.floor(l.size * ratio), 8, 128);
  l.spacing = Math.round(l.spacing * Math.min(1, ratio));
  cache.delete(l);
  while (l.size > 8 && layout(l).max > target) {
    l.size--;
    cache.delete(l);
  }
  l.x = 50;
  l.align = 'center';
  if (layout(l).max > 720 * 0.9) tip('@splitTheLongestLineOrChoose', 4400);
  refresh();
}

function textPane() {
  const l = layer(),
    ff = [...new Set([...fonts, ...locals.keys()])];
  for (const name of [l.font, l.roleFont]) if (!ff.includes(name)) ff.push(name);
  const options = ff.map((id) => [id, singleWeightFonts.get(id) || id]);
  const missing = ff.filter((k) => !availableFont(k) && (k === l.font || (l.roles && k === l.roleFont)));
  return (
    group(
      'Treść',
      layerBar() +
        `<textarea spellcheck="false" rows="${l.text.includes('\n') ? 4 : 2}" maxlength="30000" placeholder="Wpisz tekst" aria-label="Treść napisu" data-bind="text">${esc(l.text)}</textarea><div class="row" id="overflowNotice" ${oversize() ? '' : 'hidden'}><span>Długi wiersz</span>${btn('fitWidth', 'Dopasuj do kadru')}</div>` +
        (!l.visible ? sub('@thisLayerIsHiddenSelectShow') : '') +
        (!horiz(l)
          ? `<div class="row" style="margin-top:5px">${sw('roles', 'Osobny styl wierszy z gwiazdką (*)')}</div>` +
            (l.roles
              ? sub('@startALineWithForExample') +
                choose('roleFont', 'Krój dla *', options) +
                slider('roleScale', 'Wysokość *', 40, 100, '%') +
                colors('roleColour', 'Kolor *')
              : '')
          : '')
    ) +
    group(
      'Pismo',
      `<div class="flex font"><label for="typeface">Krój</label><select id="typeface" aria-label="Krój pisma" data-bind="font">${opts(options, l.font)}</select><button title="TTF, OTF, WOFF lub WOFF2" id="loadFont">Wczytaj font...</button></div>` +
        (missing.length ? sub(esc(msg('missingFont', { name: missing.join(', ') }))) : '') +
        `<div class="row"><div class="flex">${sw('bold', 'Pogrubienie')}${sw('italic', 'Kursywa')}${sw('uppercase', 'Wersaliki')}</div>${alignmentButtons()}</div>` +
        slider('size', 'Wysokość', 8, 128, 'linii') +
        slider('width', 'Szerokość', 50, 170, '%') +
        slider('spacing', 'Odstępy', -8, 28, 'px') +
        slider('leading', 'Interlinia', 90, 300, '%') +
        colors('colour', 'Kolor tekstu') +
        slider('ink', 'Krycie napisu', 0, 100, '%')
    ) +
    group(
      'Obrys i cień',
      `<div class="edge">${sw('edge', 'Obrys')}${colour('edgeColour', 'Kolor obrysu')}${num('edgeSize', 'Grubość obrysu', 1, 12, 'px', 1, !l.edge)}</div>
 <div class="edge">${sw('shadow', 'Cień')}${colour('shadowColour', 'Kolor cienia')}${num('offset', 'Przesunięcie cienia', 1, 24, 'px', 1, !l.shadow)}</div>
 <div class="row" style="margin-top:5px">${sw('solid', 'Pełny cień')}<select data-bind="angle" aria-label="Kierunek cienia">${opts(
   [
     [0, 'Dół'],
     [45, 'Prawy dół'],
     [90, 'Prawo'],
     [135, 'Prawa góra'],
     [180, 'Góra'],
     [225, 'Lewa góra'],
     [270, 'Lewo'],
     [315, 'Lewy dół'],
   ],
   l.angle
 )}</select></div>`
    ) +
    platePane(l) +
    positionPane(l)
  );
}
let showWindow = false;
function windowInfo() {
  const guide = $('clipGuide'),
    l = layer(),
    a = aperture(l),
    h = spec().h;
  guide.hidden = mode !== 'clip' || !l.crop || !showWindow || rendering;
  if (!guide.hidden)
    Object.assign(guide.style, {
      left: a.x / 7.2 + '%',
      top: (a.y * 100) / h + '%',
      width: a.w / 7.2 + '%',
      height: (a.h * 100) / h + '%',
    });
  if ($('windowSize'))
    $('windowSize').textContent = msg('cropReadout', { size: a.w + ' × ' + a.h, frame: '720 × ' + h });
}
function clipPane() {
  const l = layer();
  return (
    group(
      'Warstwa',
      layerBar() + `<div class="mediaName">${esc(l.text.slice(0, 55))}${l.text.length > 55 ? '…' : ''}</div>`
    ) +
    group(
      'Okno napisów',
      swRow('crop', 'Przycinaj napisy, obrys i cień') +
        sub('@theWindowStaysFixedMovingText') +
        (l.crop
          ? `<p>Odległość od brzegu kadru</p>` +
            cropKeys
              .map((k, i) => slider(k, ['Góra', 'Dół', 'Lewa strona', 'Prawa strona'][i], 0, 99, '%', 0.1))
              .join('') +
            `<div class="row"><span>Widoczny raster SD</span><samp id="windowSize"></samp></div>` +
            swRow('cropPlate', 'Przytnij też podkład i linie') +
            `<div class="row"><label><input type="checkbox" id="showWindow" ${showWindow ? 'checked' : ''}> Pokaż granice tylko w podglądzie</label></div>`
          : '')
    ) +
    group(
      'Gotowe ustawienia',
      `<div class="flex">${btn('cropV', 'Góra i dół')}${btn('cropH', 'Boki')}${btn('cropAll', 'Po 8%')}${btn('cropZero', 'Wyzeruj')}</div>` +
        sub('@topAndBottomCrops5At') +
        btn('copyCrop', 'Zastosuj do wszystkich warstw', S.items.length < 2 ? 'disabled' : '')
    )
  );
}
function motionPane() {
  const l = layer(),
    moving = l.anim !== 'still';
  const [first, end] = framesOf(l);
  const spanFrames = Math.max(1, end - first - 1);
  const speed = moving ? +(travel(l) / spanFrames).toFixed(3) : 0;
  const plural = pluralRules.select(speed);
  const unit = msg(plural === 'one' ? 'lineOne' : plural === 'few' ? 'lineFew' : 'lineOther');
  return (
    group(
      '',
      layerBar() + `<p class="sub mediaName">${esc(l.text.slice(0, 55))}${l.text.length > 55 ? '…' : ''}</p>`
    ) +
    group(
      'Ruch napisu',
      motionButtons() +
        (moving
          ? sub(
              `Napis przejdzie przez cały ekran w wyznaczonym czasie. ${horiz(l) ? 'Wiersze połączą się w jeden pasek.' : 'Każdy wiersz zajmie osobną linię.'}`
            )
          : sub('@theTitleStaysInPlaceSet')) +
        `<button class="normal" id="previewAnim">Odtwórz od początku</button>`
    ) +
    group(
      'Czas emisji',
      `<div class="row"><label>Długość sceny</label>${num('seconds', 'Długość sceny', 0.1, 600, 's', 0.001)}</div>
 <div class="row"><label>Początek napisu</label>${num('delay', 'Początek napisu', 0, Math.ceil(((count() - 1) * 1000) / fps()) / 1000, 's', 0.001, false, +(first / fps()).toFixed(3))}</div>
 <div class="row"><label>Koniec napisu</label><div class="flex"><button id="endAuto" class="compact" aria-pressed="${!l.finish}">Do końca</button>${num('finish', 'Koniec napisu', 0, S.seconds, 's', 0.001, false, l.finish ? +(end / fps()).toFixed(3) : S.seconds)}</div></div>` +
        (moving
          ? `<div class="row"><span class="lab">Przesuw na klatkę</span><strong id="stepRead">${formatNum(speed)} ${vert(l) ? esc(unit) : 'px'}</strong></div><button class="normal" id="smooth">Ustaw ${vert(l) ? '2 linie' : '2 piksele'} na klatkę</button>` +
            sub('@keepsTheInPointAndAdjusts')
          : '')
    ) +
    group(
      'Przenikanie',
      slider('fadeIn', 'Pojawianie', 0, 5, 's', 0.1) + slider('fadeOut', 'Zanikanie', 0, 5, 's', 0.1)
    )
  );
}
function bgPane() {
  const f = files.get(S.media);
  return (
    group(
      'Źródło obrazu',
      segments('bg', [
        ['city', 'Przykładowe grafiki'],
        ['media', 'Własny plik'],
        ['color', 'Kolor'],
      ]) +
        (S.bg === 'city'
          ? choose('photo', 'Grafika', [
              ...Object.entries(photos),
              ['bars', S.system.startsWith('ntsc') ? 'Pasy barwne · SMPTE' : 'Pasy barwne · EBU'],
            ]) +
            (S.photo === 'bars'
              ? sub(S.system.startsWith('ntsc') ? '@smpteEg1Ntsc75Bars' : '@ebuPalAndSecam100White') +
                sub('@forTheBareTestCardHide')
              : '')
          : S.bg === 'color'
            ? colors('bgColor', 'Kolor tła', backdrops) + sub('@enterAHexColourOrChoose')
            : (f
                ? `<div class="row"><span class="mediaName">${esc(f.name)}</span>${btn('delMedia', 'Odłącz plik')}</div>`
                : '') +
              `<button class="widebtn normal" id="loadMedia">${f ? 'Zmień plik' : 'Wczytaj wideo lub obraz'}</button>` +
              sub('@youCanAlsoDropAFile') +
              (f
                ? choose('fit', 'Kadr', [
                    ['cover', 'Wypełnij'],
                    ['contain', 'Dopasuj'],
                    ['stretch', 'Rozciągnij'],
                  ]) + (S.fit === 'contain' ? colors('bgColor', 'Kolor pasów', backdrops) : '')
                : '') +
              (f?.video
                ? `<div class="row"><label>Start wideo</label>${num('trim', 'Start wideo', 0, Math.max(0, f.el.duration - 0.02), 's', 0.01)}</div>${swRow('loopVideo', 'Zapętl wideo')}<button class="normal" id="matchVideo">Dopasuj scenę do wideo</button>` +
                  sub(esc(msg('durationHint', { duration: formatNum(f.el.duration) })))
                : ''))
    ) +
    group(
      'Chroma key',
      `<div class="row"><button class="normal" id="green">Zieleń</button><button class="normal" id="blue">Niebieski</button></div>` +
        sub('@bothButtonsSetASolidBackground')
    )
  );
}

const profileMatch = (p) => Object.entries(p).every(([key, v]) => v === S[key]);
function updateProfiles() {
  $('blankVHS')?.setAttribute('aria-pressed', profileMatch(vhsBlanking));
  $('blankCentre')?.setAttribute('aria-pressed', profileMatch(centredBlanking(S.system)));
  all('[data-air]', panel).forEach((b) =>
    b.setAttribute('aria-pressed', profileMatch(airProfiles[b.dataset.air]))
  );
  all('[data-tape]', panel).forEach((b) =>
    b.setAttribute('aria-pressed', profileMatch(tapeProfiles[b.dataset.tape]))
  );
  all('[data-secam]', panel).forEach((b) =>
    b.setAttribute('aria-pressed', profileMatch(secamProfiles[b.dataset.secam]))
  );
}
function domesticColourPane() {
  const fault =
    swRow('unstable', 'Niestabilność koloru') +
    (S.unstable
      ? slider('flutter', 'Wahania koloru', 0, 100, '%') +
        slider('overload', 'Smużenie mocnych barw', 0, 100, '%') +
        sub('@onlyTheColourFluctuatesBleedShows')
      : '');
  const edge =
    S.system === 'secam'
      ? swRow('edgeCast', 'Poświata na brzegu kadru') +
        (S.edgeCast
          ? slider('castLevel', 'Siła poświaty', 0, 100, '%') +
            choose('castTone', 'Odcień', [
              ['violet', 'Ciemny fiolet'],
              ['red', 'Bordo'],
            ]) +
            choose('castSide', 'Brzeg', [
              ['right', 'Prawy'],
              ['left', 'Lewy'],
              ['both', 'Oba boki'],
            ])
          : '')
      : '';
  return '<div class="tapeExtras">' + fault + edge + '</div>';
}
function switchingPane() {
  return (
    swRow('headSwitch', 'Przełączanie głowic u dołu kadru') +
    (S.headSwitch
      ? slider('headAmount', 'Siła przełączenia', 0, 150, '%') +
        slider('headPosition', 'Odległość od dołu', 1, 36, 'lin.') +
        sub('@distanceIsInLinesOfA')
      : '')
  );
}
function lossPane(sp) {
  return (
    swRow('majorLoss', 'Duże zaniki taśmy') +
    (S.majorLoss
      ? slider('lossInterval', 'Średni odstęp', 1, 60, 's') +
        slider('lossSize', 'Rozmiar zaniku', 1, 100, '%') +
        slider('lossSoft', 'Miękkość zaniku', 0, 100, '%') +
        '<div class="row">' +
        btn('nextLoss', 'Przejdź do zaniku') +
        btn('shuffleLoss', 'Inny rozkład') +
        '</div>' +
        sub(sp ? '@atHighCompensationTheDeckMainly' : '@shortBurstsOfLightAndDark')
      : '')
  );
}
function satellitePane() {
  return group(
    'Satelita analogowy',
    swRow('satellite', 'Zakłócenia satelitarne FM') +
      (S.satellite
        ? slider('satDensity', 'Gęstość impulsów', 0, 100, '%') +
          slider('satLevel', 'Siła impulsów', 0, 100, '%') +
          sub('@lightAndDarkStreaksMultiplyRapidly')
        : '')
  );
}
function tapePane() {
  const sp = S.tapeKind === 'sp';
  const label = sp ? 'Betacam SP' : 'VHS / S-VHS';
  const buttons = Object.entries(tapeProfiles)
    .map(
      ([id, p]) => `<button data-tape="${id}" aria-pressed="${profileMatch(p)}">${tapeLabels[id]}</button>`
    )
    .join('');
  return group(
    'Magnetowid – ' + label,
    `<div class="seg">${buttons}</div>` +
      sub(sp ? '@betacamSpRecordsLumaAndColour' : '@vhsSoftensColourMoreThanLuma') +
      slider('tapeLevel', 'Siła efektu', 0, 100, '%') +
      slider('bandwidth', 'Pasmo jasności', 1.8, 5.5, 'MHz', 0.1) +
      slider('chroma', 'Pasmo koloru', sp ? 0.6 : 0.2, sp ? 2.4 : 1.2, 'MHz', 0.01) +
      (sp
        ? ''
        : slider('tapeSoft', 'Rozmycie wyjścia', 0, 100, '%') + sub('@softensThePictureAndDeckNoise')) +
      (sp
        ? slider('spDelay', 'Opóźnienie Y/C', -150, 150, 'ns') +
          slider('spSkew', 'Rozjazd B–Y i R–Y', -160, 160, 'ns')
        : slider('ycDelay', 'Opóźnienie Y/C', -12, 12, 'pr.')) +
      slider('ringing', 'Echo krawędzi', 0, 100, '%') +
      slider('tapeNoise', 'Szum jasności', 0, 100, '%') +
      slider('colourNoise', 'Szum koloru', 0, 100, '%') +
      (!sp && S.system === 'secam' ? slider('secamStreaks', 'Smugi koloru SECAM', 0, 100, '%') : '') +
      slider('tapeJitter', 'Drżenie linii', 0, 100, '%') +
      slider('dropouts', 'Zaniki sygnału', 0, 100, '%') +
      (sp
        ? slider('spDoc', 'Kompensacja zaników', 0, 100, '%') + sub('@atHighCompensationTheDeckReplaces')
        : switchingPane() + sub('@oneYCSampleIsAbout') + domesticColourPane()) +
      lossPane(sp)
  );
}
function secamPane() {
  return group(
    'SECAM – odbiór',
    `<div class="seg">${Object.entries(secamProfiles)
      .map(
        ([id, p]) =>
          `<button data-secam="${id}" aria-pressed="${profileMatch(p)}">${id === 'normal' ? 'Dobry odbiór' : 'Słaby odbiór'}</button>`
      )
      .join('')}</div>` +
      slider('secamLevel', 'Siła SECAM', 0, 100, '%') +
      slider('secamLeak', 'Ślad podnośnej', 0, 100, '%') +
      slider('secamDelay', 'Opóźnienie koloru', -180, 180, 'ns') +
      slider('secamNoise', 'Szum odbioru', 0, 100, '%') +
      slider('secamSpots', 'Kolorowe zakłócenia', 0, 100, '%') +
      sub('@theDecoderCombinesColourFromTwo')
  );
}
function standardPane() {
  const sixty = S.system.startsWith('ntsc');
  const switcher = (label, kind, options, current) =>
    '<div class="standardRow"><span>' +
    esc(t(label)) +
    '</span><div class="seg" role="group" aria-label="' +
    esc(t(label)) +
    '">' +
    options
      .map(
        ([key, name]) =>
          '<button data-' +
          kind +
          '="' +
          key +
          '" aria-pressed="' +
          (key === current) +
          '">' +
          name +
          '</button>'
      )
      .join('') +
    '</div></div>';
  return group(
    'Standard telewizyjny',
    switcher(
      'Odświeżanie',
      'rate',
      [
        ['50', '50 Hz'],
        ['60', '60 Hz'],
      ],
      sixty ? '60' : '50'
    ) +
      switcher(
        'System koloru',
        'standard',
        sixty
          ? [
              ['ntsc', 'NTSC 60 fps'],
              ['ntsc59', 'NTSC 59,94 fps'],
            ]
          : [
              ['pal', 'PAL'],
              ['secam', 'SECAM'],
            ],
        S.system
      )
  );
}
function pathButtons() {
  const current = hasTape() ? 'tape' : S.fx;
  const buttons = [
    ['clean', 'Czysty', 'Monitor'],
    ['cvbs', 'Odbiór TV', 'Antenna'],
    ['tape', 'Taśma', 'CassetteTape'],
  ];
  return (
    '<div class="seg paths">' +
    buttons
      .map(
        ([k, label, glyph]) =>
          '<button data-path="' +
          k +
          '" data-icon="' +
          glyph +
          '" aria-pressed="' +
          (k === current) +
          '">' +
          esc(t(label)) +
          '</button>'
      )
      .join('') +
    '</div>' +
    (hasTape()
      ? '<div class="row"><label><input id="tapeAir" type="checkbox" ' +
        (hasAir() ? 'checked' : '') +
        '> ' +
        esc(t('Uwzględnij odbiór TV')) +
        '</label></div>'
      : '')
  );
}
function sideBlankingPane() {
  const toggle = swRow('sideBlanking', 'Ramka boczna');
  if (!S.sideBlanking) return toggle;
  return (
    toggle +
    '<div class="blankingControls">' +
    '<div class="seg">' +
    btn('blankVHS', 'Kadr VHS', 'aria-pressed="' + profileMatch(vhsBlanking) + '"') +
    btn('blankCentre', 'Równe boki', 'aria-pressed="' + profileMatch(centredBlanking(S.system)) + '"') +
    '</div>' +
    slider('blankLeft', 'Lewy pas', 0, 48, 'pr.', 0.5) +
    slider('blankRight', 'Prawy pas', 0, 48, 'pr.', 0.5) +
    slider('blankSoft', 'Miękkość krawędzi', 0, 10, 'pr.', 0.5) +
    swRow('blankBow', 'Lekkie wygięcie krawędzi') +
    sub('@theBordersCoverThePictureAnd') +
    '</div>'
  );
}
function fxPane() {
  const tape = hasTape(),
    air = hasAir(),
    clean = S.fx === 'clean',
    sec = S.system === 'secam';
  const receiver = !air
    ? ''
    : sec
      ? secamPane()
      : group(
          (S.system === 'pal' ? 'PAL' : 'NTSC') + ' · ' + esc(t('Odbiór')),
          '<div class="seg">' +
            Object.entries(airProfiles)
              .map(
                ([id, p]) =>
                  '<button data-air="' +
                  id +
                  '" aria-pressed="' +
                  profileMatch(p) +
                  '">' +
                  (id === 'normal' ? 'Dobry odbiór' : 'Słaby odbiór') +
                  '</button>'
              )
              .join('') +
            '</div>' +
            slider('level', 'Siła sygnału zespolonego', 0, 100, '%') +
            slider('cross', 'Przesłuch Y/C', 0, 150, '%') +
            slider('cvbsDelay', 'Opóźnienie koloru', -180, 180, 'ns') +
            slider('noise', 'Szum odbioru', 0, 100, '%') +
            slider('jitter', 'Drżenie linii', 0, 100, '%')
        );
  const reception = receiver + (air ? satellitePane() : '');
  const deck = tape ? tapePane() : '';
  const first = S.order === 'tapeFirst';
  const flow = clean
    ? 'Czysty obraz zachowuje raster napisów.'
    : tape && air
      ? first
        ? 'Odtworzenie taśmy, następnie emisja.'
        : '@receiveAnOffAirSignalThen'
      : tape
        ? 'Odtworzenie taśmy bez dodatkowej emisji.'
        : 'Odbiór telewizyjny bez taśmy.';
  return (
    standardPane() +
    group(
      'Tor wideo',
      pathButtons() +
        (air && tape
          ? choose('order', 'Kolejność', [
              ['tapeFirst', 'Najpierw taśma'],
              ['airFirst', 'Najpierw odbiór TV'],
            ])
          : '') +
        sub(flow) +
        (tape && S.tapeKind === 'sp' && !air && !S.system.startsWith('ntsc')
          ? sub('@betacamSpRecordsComponentVideoEnable')
          : '') +
        (clean
          ? ''
          : '<div class="row">' +
            sw('fields', 'Symulacja półobrazów') +
            (studioGpu === null
              ? '<span>CPU · WebGL 2 ' + esc(t('niedostępny')) + '</span>'
              : sw('accelerate', 'Akceleracja GPU')) +
            '</div>') +
        sub('@accelerationAffectsThePreviewAllExports') +
        sideBlankingPane()
    ) +
    (first ? deck + reception : reception + deck) +
    group(
      'Raster znaków',
      `<div class="seg">${[
        ['early', 'Wczesny', 2, 2, 0],
        ['classic', 'Klasyczny', 4, 1, 14],
        ['late', 'Późny', 16, 0, 38],
      ]
        .map(
          ([k, label, aa, grid, soft]) =>
            `<button id="profile-${k}" aria-pressed="${S.aa === aa && S.grid === grid && S.soft === soft}">${label}</button>`
        )
        .join('')}</div>` +
        choose('aa', 'Krawędzie', [
          [2, '2 poziomy · ostre'],
          [4, '4 poziomy · klasyczne'],
          [16, '16 poziomów · miękkie'],
          [256, '256 poziomów'],
        ]) +
        choose('grid', '@kerning', [
          [0, 'Pary z fontu'],
          [1, 'Siatka 1 px'],
          [2, 'Siatka 2 px'],
          [3, 'Siatka 3 px'],
        ]) +
        slider('soft', 'Filtr pionowy', 0, 80, '%') +
        sub('@theGridRoundsAdvanceWidthsAnd')
    ) +
    group(
      'Format wyjściowy',
      `<div class="row"><span class="lab">Próbki SD</span><b>720 × ${spec().h}</b></div><div class="row"><span class="lab">Plik 4:3</span><b>${spec().w} × ${spec().h} · ${formatNum(+fps().toFixed(2))}p</b></div>` +
        sub('@pixelAspectCorrectionGivesA4')
    )
  );
}

function platePane(l) {
  const rows = choose('bar', 'Rodzaj', [
    ['none', 'Brak'],
    ['box', 'Prostokąt'],
    ['band', 'Pas przez ekran'],
    ['rules', 'Linie po bokach'],
    ['rails', 'Linie nad i pod napisem'],
  ]);
  if (l.bar === 'none') return group('Podkład', rows);
  const lines = ['rules', 'rails'].includes(l.bar);
  return group(
    'Podkład',
    rows +
      colors('barColour', 'Kolor podkładu') +
      slider('opacity', 'Krycie', 0, 100, '%') +
      (['box', 'rules'].includes(l.bar) ? slider('padX', 'Odstęp w poziomie', 0, 200, '%') : '') +
      (l.bar !== 'rules' ? slider('padY', 'Odstęp w pionie', 0, 200, '%') : '') +
      slider('barOffset', 'Przesunięcie Y', -100, 100, 'px') +
      (lines
        ? slider('ruleSize', 'Grubość linii', 0, 36, 'px') +
          (l.bar === 'rules' ? slider('ruleLength', 'Długość linii', 10, 600, '%') : '') +
          sub('Grubość 0 oznacza dobór automatyczny.')
        : slider('borderSize', 'Ramka', 0, 16, 'px') +
          (l.borderSize ? colors('borderColour', 'Kolor ramki') : '')) +
      sub('@gapsAndLineLengthAreRelative')
  );
}
function positionPane(l) {
  const points = [
    'Lewa góra',
    'Góra',
    'Prawa góra',
    'Lewo',
    'Na środek',
    'Prawo',
    'Lewy dół',
    'Dół',
    'Prawy dół',
  ];
  return group(
    'Pozycja warstwy',
    '<div class="position"><div class="anchors">' +
      points
        .map(
          (label, i) =>
            '<button data-anchor="' +
            i +
            '" title="' +
            label +
            '" aria-label="' +
            label +
            '"><i></i></button>'
        )
        .join('') +
      '</div><div><div class="row xy"><label>X</label>' +
      num('x', 'Poziomo', -50, 150, '%', 0.1, horiz(l)) +
      '<label>Y</label>' +
      num('y', 'Pionowo', -50, 150, '%', 0.1, vert(l)) +
      '</div>' +
      sub('@dragTheTitleInThePreview') +
      '</div></div>'
  );
}
