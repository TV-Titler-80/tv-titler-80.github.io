// Bibliography titles stay in their publication language across UI locales.
const sources = [
  [
    'https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.471-1-198607-I!!PDF-E.pdf',
    'ITU-R BT.471-1 · Nomenclature and description of colour bar signals, fig. 1b',
  ],
  ['https://download.tek.com/document/tv_ntsc_sys_2.pdf#page=5', 'Tektronix · NTSC, SMPTE bars, fig. 6'],
  [
    'https://primary.telestream.net/pdfs/user-guides/SPG9000-User-Manual-D00013571B.pdf#page=181',
    'Telestream SPG9000 · SMPTE EG 1 Color Bars',
  ],
  [
    'https://doi.org/10.1049/iet-ipr.2018.5859',
    'Song et al. · Structural pattern-based approach for Betacam dropout detection in degraded archived media, IET Image Processing, 2019, §2',
  ],
  [
    'https://www.worldradiohistory.com/Archive-DX/VHF-Communications/VHF-COMM.1987.1.pdf#page=34',
    'VHF Communications 1/1987 · Threshold Extension Demodulators, §7',
  ],
  [
    'https://tech.ebu.ch/docs/r/r092.pdf',
    'EBU R92-1999 · Active picture area and picture centring in 625/50 TV systems',
  ],
  ['https://pub.smpte.org/latest/rp187/rp0187-1995.PDF#page=5', 'SMPTE RP 187-1995 · 525/59.94, table 2'],
  [
    'https://www.farnell.com/datasheets/1972909.pdf#page=25',
    'Texas Instruments · NTSC/PAL/SECAM/Component Digital Video Decoder',
  ],
  [
    'https://www.avartifactatlas.com/artifacts/subcarrier_phase_error.html',
    'AV Artifact Atlas · Subcarrier Phase Error',
  ],
  [
    'https://www.tvnt.net/forum/pas-encore-mort-le-secam-t34547-30.html',
    'TVNT · Pas encore mort le SECAM (VHS, forum, FR)',
  ],
  ['https://journals.uc.edu/index.php/vl/article/view/5097', 'R. Bass, The Development of Vidifont (1971)'],
  [
    'https://downloads.bbc.co.uk/rd/pubs/reports/1984-14.pdf',
    'N. E. Tanton, BBC RD 1984/14, Electronic Generation of Text for Television',
  ],
  [
    'https://www.worldradiohistory.com/Archive-All-BC-Engineering/BME/80s/BME-1982-02.pdf#page=30',
    'Chyron IV, BM/E, February 1982, p. 30',
  ],
  [
    'https://www.worldradiohistory.com/Archive-Catalogs/Distributors/Bill-Daniels-Video%20Equipment-Buyers-Guide-1988-89.pdf#page=92',
    'Aston 4, Video Equipment Buyers Guide 1988–89, p. 92',
  ],
  [
    'https://www.worldradiohistory.com/Archive-Channels-of-Communication/Channels-1988-12.pdf#page=120',
    'Ampex Alex, Channels, December 1988',
  ],
  [
    'https://betamax.palsite.com/betacam/bvw75spec.shtml',
    'Sony BVW-75P, metal tape specifications, Betacam PALsite',
  ],
  [
    'https://betacam.palsite.com/pvw2800feat.shtml',
    'Sony PVW-2800P, CTDM, time base correction and dropout compensation',
  ],
  [
    'https://www.bbceng.info/Technical%20Reviews/World-tv-standards/World%20Analogue%20Television%20Standards%20and%20Waveforms.html',
    'World Analogue Television Standards and Waveforms, chapter SECAM',
  ],
  [
    'https://www.worldradiohistory.com/Archive-Catalogs/Distributors/Video-Images-1988.pdf#page=294',
    'Video Images 1988, Quanta QCG-38, typefaces Helvetica',
  ],
  [
    'https://ilovetypography.com/2013/04/06/socialist-tv-typeface-videtur-finally-freed/',
    'I Love Typography, the story of TV typeface Videtur',
  ],
  ['https://www.itu.int/rec/R-REC-BT.470/', 'ITU-R BT.470 · analogue television systems'],
  ['https://www.itu.int/rec/R-REC-BT.601/', 'ITU-R BT.601 · digital SD sampling'],
  ['https://download.tek.com/document/25W_7009_2_0.pdf', 'Tektronix, Solving the Component Puzzle'],
  [
    'https://www.worldradiohistory.com/Archive-All-Cable/LPTV-Report/LPTV-Report-1987-09.pdf#page=9',
    'LPTV Report, September 1987, titler survey, p. 9–12',
  ],
  [
    'https://decode-orc.github.io/analogue-video-specifications/vhs/JVC-Video-Technical-Guide-VTG82063/section-1/',
    'JVC Video Technical Guide VTG82063, sec. 1.1 and 1.2, VHS and S-VHS',
  ],
  ['https://www.avartifactatlas.com/artifacts/time_base_error.html', 'AV Artifact Atlas, Time Base Error'],
  ['https://www.avartifactatlas.com/artifacts/yc_delay_error.html', 'AV Artifact Atlas, Y/C Delay Error'],
  [
    'https://www.avartifactatlas.com/artifacts/head_switching_noise.html',
    'AV Artifact Atlas, Head Switching Noise',
  ],
  ['https://www.avartifactatlas.com/artifacts/video_dropout.html', 'AV Artifact Atlas, Video Dropout'],
  [
    'https://www.avartifactatlas.com/artifacts/chrominance_noise.html',
    'AV Artifact Atlas, Chrominance Noise',
  ],
  ['https://www.avartifactatlas.com/artifacts/ringing.html', 'AV Artifact Atlas, Ringing'],
  ['https://adamwilt.com/Tidbits.html', 'Adam Wilt, Character Generators & Titling'],
];

// An intentionally small, escaped text format shared by the two dialogs.
function paragraphs(text) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((part) => '<p>' + esc(part.trim()).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') + '</p>')
    .join('');
}

function section(name, body, open = false) {
  return `<details ${open ? 'open' : ''}><summary>${esc(name)}</summary>${body}</details>`;
}

function helpContent(privacy) {
  const block = (id) => languages.get(lang)[id]?.trim() || languages.get('en')[id].trim();
  const rights =
    section(msg('privacyHeading'), paragraphs(block('privacy')), privacy) +
    section(msg('creditsHeading'), paragraphs(block('credits')), privacy);
  if (privacy) return rights;
  const [intro, ...parts] = block('help').split(/^## +/m);
  const guide = parts
    .map((part, i) => {
      const [title, ...body] = part.split('\n');
      return section(title.trim(), paragraphs(body.join('\n')), i === 0);
    })
    .join('');
  const bibliography =
    '<ul>' +
    sources
      .map(
        ([url, label]) =>
          '<li><a target="_blank" rel="noopener noreferrer" href="' +
          esc(url) +
          '">' +
          esc(label) +
          '</a></li>'
      )
      .join('') +
    '</ul>';
  return (
    '<div translate="no">' +
    paragraphs(intro) +
    guide +
    rights +
    section(msg('sourcesHeading'), bibliography) +
    '</div>'
  );
}

for (const id of ['help', 'privacy']) {
  $(id).onclick = (e) => {
    e.preventDefault();
    pause();
    modal(id === 'help' ? 'TV Titler 80 · 1.0.0' : msg('privacyAndLicences'), helpContent(id === 'privacy'));
  };
}
