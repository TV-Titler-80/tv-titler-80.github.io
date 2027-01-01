let cleanupDialog = null,
  job = null;
function closeDialog() {
  if (dlg.open) dlg.close();
  if (cleanupDialog) cleanupDialog();
  cleanupDialog = null;
  $('modal').replaceChildren();
}
function modal(title, body, locking = false) {
  closeDialog();
  $('modal').innerHTML =
    `<div class="titleLine"><h2 id="modalHeading">${esc(title)}</h2>${locking ? '' : btn('cancelDialog', 'Zamknij')}</div>` +
    body;
  if (!locking) $('cancelDialog').onclick = closeDialog;
  dlg.oncancel = (e) => {
    e.preventDefault();
    if (!locking) closeDialog();
  };
  dlg.onclick = (e) => {
    if (e.target === dlg && !locking && e.clientX !== 0) {
      const b = dlg.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        closeDialog();
    }
  };
  translateTree($('modal'));
  dlg.showModal();
}
function message(title, text) {
  modal(
    title,
    `<p>${esc(text)}</p><div class="btnrow"><button id="ok" class="normal">Zamknij</button></div>`
  );
  $('ok').onclick = closeDialog;
}
function editName(isLayer = false) {
  const obj = isLayer ? layer() : S;
  modal(
    isLayer ? 'Nazwa warstwy' : 'Nazwa projektu',
    `<input type="text" aria-label="Nazwa" id="newName" maxlength="${isLayer ? 32 : 64}" value="${esc(isLayer ? layerName(obj) : obj.name === 'Projekt bez nazwy' ? t(obj.name) : obj.name)}"><div class="btnrow"><button id="confirmName" class="primary">Zapisz</button></div>`
  );
  $('newName').select();
  $('newName').onkeydown = (e) => {
    if (e.key === 'Enter') $('confirmName').click();
  };
  $('confirmName').onclick = () => {
    const name = $('newName').value.trim();
    if (name) {
      remember();
      obj.name = name;
      if (isLayer) obj.renamed = true;
      closeDialog();
      refresh();
    }
  };
}
function menu(show) {
  if (!show) setDemos(false);
  $('menu').hidden = !show;
  $('project').setAttribute('aria-expanded', show);
}
function setDemos(open) {
  $('demos').setAttribute('aria-expanded', String(open));
  $('examples').hidden = !open;
}
$('demos').onclick = () => setDemos($('examples').hidden);
$('project').onclick = () => menu($('menu').hidden);
document.addEventListener('click', (e) => {
  if (!e.target.closest('#project,#demos')) menu(false);
});
$('rename').onclick = () => editName();
$('duration').onclick = () => {
  pause();
  modal(
    'Długość sceny',
    `<div class="row"><label for="secs">Czas w sekundach</label><input id="secs" type="number" step=".001" min=".1" max="600" value="${S.seconds}"></div>${sub('@from01To600S')}<div class="btnrow"><button id="durOk" class="primary">Zastosuj</button></div>`
  );
  $('secs').select();
  $('secs').onkeydown = (e) => {
    if (e.key === 'Enter') $('durOk').click();
  };
  $('durOk').onclick = () => {
    const seconds = $('secs').valueAsNumber;
    if (!Number.isFinite(seconds) || seconds < 0.1 || seconds > 600) {
      $('secs').focus();
      return;
    }
    remember();
    setDuration(seconds);
    closeDialog();
    refresh();
    seekTo(frame);
  };
};
$('reset').onclick = () => {
  modal(
    'Przywrócić scenę startową?',
    `<p>Zastąpi to aktualne napisy i tło. Możesz cofnąć tę zmianę.</p><div class="btnrow"><button class="primary" id="resetOk">Przywróć</button></div>`
  );
  $('resetOk').onclick = () => {
    pause();
    remember();
    closeDialog();
    loadSample('about-roll');
    refresh(true);
  };
};

// Use the same validation as for a file opened from disk. No project object
// is shared with the editor after loading. Templates remain independent.
function loadSample(id) {
  S = readState(bundledProjects[id]);
  mode = 'text';
  if (id === 'about-roll') {
    // At time zero a roll is entirely below the picture. Cue the first
    // paragraph in the safe area without trimming the start of the export.
    const d = layout(layer());
    frame = Math.round(((spec().h * 0.7 + d.pad) * (count() - 1)) / travel(layer()));
  } else {
    frame = Math.floor(count() / 2);
  }
}
function initSamples() {
  const menu = $('examples');
  for (const [id, project] of Object.entries(bundledProjects)) {
    if (id === 'about-roll') continue;
    const button = document.createElement('button');
    button.dataset.sample = id;
    button.dataset.icon = 'Film';
    button.translate = false;
    button.textContent = project.titler.name;
    button.onclick = () => {
      pause();
      remember();
      loadSample(id);
      refresh(true);
    };
    menu.appendChild(button);
  }
  const requested = new URLSearchParams(location.search).get('project');
  loadSample(Object.hasOwn(bundledProjects, requested) ? requested : 'about-roll');
}
function frameUnit(n) {
  const form = pluralRules.select(n);
  return msg(form === 'one' ? 'frameOne' : form === 'few' ? 'frameFew' : 'frameCount');
}
function basename() {
  return (S.name === 'Projekt bez nazwy' ? 'TV-Titler-80' : S.name)
    .replace(/[^\p{L}\d_.-]+/gu, '-')
    .slice(0, 70);
}
function saveFile(blob, name) {
  const link = document.createElement('a'),
    url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
$('save').onclick = () => {
  const obj = { version: 2, titler: S };
  saveFile(
    new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }),
    basename() + '.titler.json'
  );
  tip('@projectsStoreTitlesAndSettingsKeep', 4900);
};
$('open').onclick = () => $('localProject').click();
$('localProject').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    if (file.size > 5 * 1024 * 1024) throw Error('Size');
    const obj = JSON.parse(await file.text());
    const fresh = readState(obj);
    pause();
    remember();
    S = fresh;
    mode = 'text';
    frame = 0;
    setDuration(S.seconds);
    refresh(true);
    previewPosition();
    if (fresh.bg === 'city' && (obj.raster || obj.titler)?.photo !== fresh.photo)
      tip('Zestaw zdjęć zmienił się. Sprawdź tło projektu.');
    const missing = [
      ...new Set(
        S.items.flatMap((l) => (l.roles ? [l.font, l.roleFont] : [l.font])).filter((x) => !availableFont(x))
      ),
    ];
    if (S.bg === 'media' && !sourceFile()) missing.push(S.media);
    if (missing.length) message('Dołącz pliki źródłowe', msg('relinkFiles', { files: missing.join(', ') }));
  } catch {
    message('Błąd odczytu', '@chooseATitlerJsonOrRaster');
  }
};
async function loadFont(file, select = true) {
  const name = file.name.replace(/\.(ttf|otf|woff2?)$/i, '');
  const key = 'LocalTitleFont' + (locals.size + 1) + 'x' + Math.round(performance.now());
  const face = new FontFace(key, await file.arrayBuffer());
  await face.load();
  document.fonts.add(face);
  if (locals.has(name)) document.fonts.delete(locals.get(name).face);
  locals.set(name, { key, face });
  if (select) {
    remember();
    layer().font = name;
    layer().bold = false;
    layer().italic = false;
  }
  mode = 'text';
  refresh(true);
  return name;
}
async function loadMedia(file) {
  const video = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|avi|mkv|ogv)$/i.test(file.name);
  const el = video ? document.createElement('video') : new Image(),
    url = URL.createObjectURL(file);
  if (video) {
    el.muted = true;
    el.playsInline = true;
    el.preload = 'auto';
  }
  try {
    await new Promise((ok, fail) => {
      const timer = setTimeout(() => fail(Error('Limit czasu odczytu')), 30000);
      el[video ? 'onloadeddata' : 'onload'] = () => {
        clearTimeout(timer);
        ok();
      };
      el.onerror = () => {
        clearTimeout(timer);
        fail(Error('Błąd dekodowania'));
      };
      el.src = url;
    });
    if (video && (!Number.isFinite(el.duration) || !el.videoWidth)) {
      if (el.videoWidth && el.duration === Infinity) {
        await new Promise((ok, fail) => {
          let id = setTimeout(() => fail(Error('Nieznana długość wideo')), 8000);
          el.ondurationchange = () => {
            if (Number.isFinite(el.duration)) {
              el.ondurationchange = null;
              clearTimeout(id);
              ok();
            }
          };
          el.currentTime = 1e9;
        });
        el.currentTime = 0;
      } else throw Error('Brak obrazu');
    }
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
  pause();
  remember();
  const relink = S.media === file.name && S.bg === 'media' && !files.has(file.name);
  if (files.has(file.name)) URL.revokeObjectURL(files.get(file.name).url);
  files.set(file.name, { el, name: file.name, url, video });
  if (video)
    el.onseeked = () => {
      if (!rendering && !playing && movie() === el) draw();
    };
  S.bg = 'media';
  S.media = file.name;
  mode = 'bg';
  if (!relink) S.trim = 0;
  if (video) S.trim = Math.min(S.trim, Math.max(0, el.duration - 0.02));
  refresh(true);
  seekTo(frame);
}
async function importFiles(list) {
  if (rendering) return;
  let first = true;
  for (const f of list) {
    const font = /\.(ttf|otf|woff2?)$/i.test(f.name);
    try {
      if (font) {
        const name = await loadFont(
          f,
          first && !S.items.some((l) => l.font === f.name.replace(/\.[^.]+$/, ''))
        );
        first = false;
        tip(msg('loadedFont', { name }));
      } else {
        await loadMedia(f);
        tip(msg('loadedFile', { name: f.name }));
      }
    } catch {
      message('Nie udało się odczytać pliku', font ? '@checkThatTheFontIsA' : '@chooseAnImageOrAVideo');
    }
  }
}
for (const id of ['localFont', 'localMedia'])
  $(id).onchange = (e) => {
    const list = Array.from(e.target.files);
    e.target.value = '';
    importFiles(list);
  };
window.ondragover = (e) => e.preventDefault();
window.ondrop = (e) => {
  e.preventDefault();
  if (!dlg.open) importFiles([...e.dataTransfer.files]);
};

function presentOutput(blob, name, kind, details = '') {
  const url = URL.createObjectURL(blob);
  modal(
    'Plik gotowy',
    `<p><b>${esc(name)}</b> · ${formatNum(+(blob.size / 1048576).toFixed(2))} MB</p>` +
      (kind === 'image'
        ? `<img alt="Zapisana klatka" src="${url}">`
        : kind === 'video'
          ? `<video id="resultVideo" src="${url}" muted controls playsinline preload="auto"></video>`
          : '') +
      `<p id="resultInfo" class="sub">${esc(details)}</p><div class="btnrow"><a class="primary" id="downloadResult" href="${url}" download="${esc(name)}">Pobierz plik</a></div>`
  );
  if ($('resultVideo'))
    $('resultVideo').onerror = () => {
      $('resultVideo').hidden = true;
      $('resultInfo').textContent += ' ' + msg('noPreview');
    };
  cleanupDialog = () => {
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  };
}
async function snap(alpha = false) {
  pause();
  let b;
  try {
    rendering = true;
    if (movie() && !alpha) await accurateSeek(movie(), frame / fps());
    b = await asBlob(draw(frame, alpha, true));
  } catch (e) {
    message('Błąd eksportu', t(e.message));
    return;
  } finally {
    rendering = false;
    draw();
  }
  presentOutput(
    b,
    `${basename()}-${frame}${alpha ? '-alpha' : ''}.png`,
    'image',
    `${spec().w} × ${spec().h} px` + (alpha ? ' · ' + msg('transparentTitles') : '')
  );
}

$('export').onclick = async () => {
  if (rendering) return;
  pause();
  const sz = spec(),
    f = await available(sz);
  const missing = layerFilesMissing();
  modal(
    'Eksportuj',
    `<div class="stack"><label for="format">Format pliku</label>
 <select id="format">${opts(
   f
     .map((k) => [k, formats[k].label])
     .concat([
       ['still', 'PNG · bieżąca klatka'],
       ['alpha', 'PNG · sam napis z alfą'],
     ]),
   f[0]
 )}</select>
 <div class="row"><span class="lab">Wymiary 4:3</span><strong>${sz.w} × ${sz.h} px</strong></div>
 <div class="row" id="filmStats"><span class="lab">${formatNum(S.seconds)} s · ${formatNum(+fps().toFixed(2))} ${esc(msg('fpsUnit'))}</span><strong>${count()} ${esc(frameUnit(count()))}</strong></div></div>
 <p class="sub" id="exportHint"></p>${missing.length ? sub(esc(msg('missingSources', { files: missing.join(', ') }))) : ''}
 <div class="btnrow"><button id="runExport" class="primary">Przygotuj plik</button></div>`
  );
  $('format').onchange = () => {
    const fmt = $('format').value,
      img = ['alpha', 'still'].includes(fmt);
    $('filmStats').hidden = img;
    $('exportHint').textContent = img
      ? msg(fmt === 'still' ? 'saveStill' : 'saveAlpha')
      : msg('saveMovie') +
        ' ' +
        msg(fmt === 'png' ? 'savePngMovie' : fmt === 'jpeg' ? 'saveJpegMovie' : 'saveEncoded');
  };
  $('format').onchange();
  $('runExport').onclick = () => {
    const fmt = $('format').value;
    if (fmt === 'still' || fmt === 'alpha') snap(fmt === 'alpha');
    else runExport(fmt);
  };
};
function layerFilesMissing() {
  const res = S.items
    .filter((l) => l.visible)
    .flatMap((l) => (l.roles ? [l.font, l.roleFont] : [l.font]))
    .filter((name) => !availableFont(name));
  if (S.bg === 'media' && !sourceFile()) res.push(S.media || t('Tło'));
  return [...new Set(res)];
}
async function runExport(fmt, n = count(), label = '') {
  if (rendering) return;
  rendering = true;
  job = { cancel: false };
  modal(
    'Eksportowanie',
    `<progress id="ratio" max="${n}" value="0"></progress><p id="encoding">Przygotowuję klatki…</p>${sub('Pozostaw kartę otwartą do zakończenia eksportu.')}<div class="btnrow"><button id="abort" class="normal">Anuluj</button></div>`,
    true
  );
  $('abort').onclick = () => {
    job.cancel = true;
    $('abort').disabled = true;
    $('encoding').textContent = t('Anulowanie…');
  };
  try {
    const blob = await encodeFilm(
      fmt,
      (done, total, used) => {
        $('ratio').value = done;
        $('encoding').textContent =
          `${done} / ${total} ${frameUnit(total)} · ${Math.floor((done / total) * 100)}% · ${formatNum(+(used / 1048576).toFixed(1))} MB`;
      },
      job,
      n
    );
    if (job.cancel || !blob) {
      closeDialog();
      tip('Przerwano eksport');
      return;
    }
    const ext = formats[fmt].ext;
    presentOutput(
      blob,
      `${basename()}${label}-${S.system.toUpperCase()}${fmt === 'png' ? '-alpha' : ''}.${ext}`,
      ext === 'mov' ? 'mov' : 'video',
      `${spec().w} × ${spec().h} px · ${n} ${frameUnit(n)} · ${formatNum(+fps().toFixed(2))} ${msg('fpsUnit')} · ${msg('noAudio')}${ext === 'mov' ? ' · ' + msg('movForEditing') : ''}`
    );
  } catch (err) {
    message('Błąd eksportu', t(err.message));
  } finally {
    rendering = false;
    job = null;
    seekTo(frame);
  }
}
// Some browsers make file URLs opaque origins. Probe a disposable canvas,
// never the real preview, before accepting a JPEG for compositing.
async function openSample(id) {
  const el = $(id);
  await el.decode();
  try {
    const probe = canvas(1, 1).getContext('2d');
    probe.drawImage(el, 0, 0, 1, 1);
    probe.getImageData(0, 0, 1, 1);
  } catch (error) {
    if (location.protocol !== 'file:' || error.name !== 'SecurityError') throw error;
    await new Promise((ok, fail) => {
      const script = document.createElement('script');
      script.src = 'compat/' + id + '.js';
      script.onload = ok;
      script.onerror = fail;
      document.head.appendChild(script);
    });
    await el.decode();
    if (!el.src.startsWith('data:image/jpeg;')) throw Error('Image fallback failed');
  }
}
const loadFaces = (names) =>
  Promise.allSettled(
    names.flatMap((face) => {
      const weights = singleWeightFonts.has(face) ? [400] : [400, 700];
      return weights.map((w) => document.fonts.load(w + ' 24px "' + face + '"', 'ŁąźH'));
    })
  );
async function boot() {
  const pictures = await Promise.allSettled(Object.keys(photos).map(openSample));
  const faces = await loadFaces(fonts);
  // A bad local asset must not poison a later export.
  pictures.forEach((v, i) => {
    if (v.status === 'rejected') $(Object.keys(photos)[i]).removeAttribute('src');
  });
  initSamples();
  initUI();
  document.body.dataset.ready = 'true';
  if (
    pictures.some((v) => v.status === 'rejected') ||
    faces.some((v) => v.status === 'rejected' || !v.value.length)
  )
    message(msg('missingAssets'), msg('extractFolder'));
}
boot();
