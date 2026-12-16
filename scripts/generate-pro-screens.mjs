// Draws the Convertit Pro screens from its current UI: the strings, sizes,
// fonts and Gold theme come from the app's Compose source. Writes the bare
// screens in src/assets/apps/convertit-pro/screens/ and puts the same screens
// into the phone frames of the store artwork next to them.
// Run with `npm run screens:pro` after the app's UI changes; the outputs are
// committed. Needs Chrome (set CHROME to its path if it is not found) and a
// connection, because the fonts come from Google Fonts.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Hct, MaterialDynamicColors, SchemeTonalSpot, argbFromHex, hexFromArgb } from '@material/material-color-utilities';
import sharp from 'sharp';

const chrome = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path));
if (!chrome) throw new Error('Chrome not found. Set CHROME to its path.');

// One screen is 412dp wide and lands on 618x1372, the screen of the store template.
const SCALE = 1.5;
const W = 412;
const H = 1372 / SCALE;
const FRAME = { left: 231, top: 469, width: 618, height: 1372, radius: 62 };

/* ---------- theme ---------- */

const scheme = new SchemeTonalSpot(Hct.fromInt(argbFromHex('#DAA520')), false, 0); // ThemeColor.Gold
const roles = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer', 'secondaryContainer', 'onSecondaryContainer',
  'tertiaryContainer', 'onTertiaryContainer', 'surface', 'onSurface', 'onSurfaceVariant', 'surfaceContainerLow',
  'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest', 'outline', 'outlineVariant',
];
const vars = roles.map((role) => `--${role}:${hexFromArgb(MaterialDynamicColors[role].getArgb(scheme))}`).join(';');

/** A scalloped circle: MaterialShapes' cookies and the slider thumb. */
function scallop(points, depth) {
  const steps = points * 12;
  return Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * 2 * Math.PI;
    const r = 50 - depth + depth * Math.cos(points * a);
    return `${(50 + r * Math.sin(a)).toFixed(2)}% ${(50 - r * Math.cos(a)).toFixed(2)}%`;
  }).join(',');
}

/* ---------- components, named after the app's composables ---------- */

const icon = (name, size = 24, fill = 0) =>
  `<i class="icon" style="font-size:${size}px;font-variation-settings:'FILL' ${fill}">${name}</i>`;
const badge = (name, size = 36, tone = 'primary') =>
  `<span class="badge ${tone}" style="width:${size}px;height:${size}px">${icon(name, size / 2)}</span>`;
const chevron = icon('chevron_right');

const settingRow = (name, title, text, trailing = chevron, container = '') =>
  `<div class="row ${container}">${badge(name)}<div class="grow"><div class="body-l">${title}</div>${text ? `<div class="body-m soft">${text}</div>` : ''}</div>${trailing}</div>`;
const group = (...rows) => `<div class="group">${rows.join('')}</div>`;
const toggle = (on) => `<span class="switch ${on ? 'on' : ''}">${icon(on ? 'check' : 'close', 16)}</span>`;
const files = (count, text) => group(settingRow('attach_file', `${count} file${count === 1 ? '' : 's'} selected`, text));
const folder = (path) => group(settingRow('folder_open', 'Output folder', `Default from settings: ${path}`));
const card = (name, title, text, on, content = '') =>
  `<div class="card">${settingRow(name, title, text, toggle(on))}${on ? `<hr><div class="card-body">${content}</div>` : ''}</div>`;

const field = (label, value, { info = false, arrow = true } = {}) =>
  `<div class="field"><div class="grow"><div class="label-m soft">${label}</div><div class="body-l clip">${value}</div></div>${arrow ? icon('keyboard_arrow_down') : ''}${info ? `<span class="info">${icon('info', 18)}</span>` : ''}</div>`;
const pair = (...items) => `<div class="pair">${items.join('')}</div>`;

/** Connected toggle buttons. `*` marks the selected option, `-` a disabled one. */
const toggles = (...rows) =>
  `<div class="toggles">${rows
    .map(
      (row) =>
        `<div>${row
          .map((o) => `<span class="${o[0] === '*' ? 'on' : o[0] === '-' ? 'off' : ''}">${o.replace(/^[*-]/, '')}</span>`)
          .join('')}</div>`,
    )
    .join('')}</div>`;
const section = (title, content, hint) =>
  `<div class="section"><div class="body-l">${title}</div>${content}${hint ? `<div class="body-s soft">${hint}</div>` : ''}</div>`;

/** `from` and `to` are fractions of the range; a plain slider starts at 0. */
function track(to, { from = null, ticks = 0 } = {}) {
  const at = (f) => `calc(19px + (100% - 38px) * ${f})`;
  const dots = Array.from({ length: ticks }, (_, i) => i / (ticks - 1))
    .map((f) => `<b class="${f <= to ? 'in' : ''}" style="left:${at(f)}"></b>`)
    .join('');
  const start = from === null ? '0px' : `calc((100% - 38px) * ${from})`;
  const thumbs = (from === null ? [to] : [from, to]).map((f) => `<u style="left:${at(f)}"></u>`).join('');
  return `<div class="track"><s style="left:${start};right:calc((100% - 38px) * ${1 - to})"></s>${dots}${thumbs}</div>`;
}
const slider = (label, value, to, { hint, info = false, ticks } = {}) =>
  `<div class="slider"><div class="slider-top"><span class="body-l">${label}</span>${info ? `<span class="info">${icon('info', 18)}</span>` : ''}<span class="value">${value}</span></div>${track(to, { ticks })}${hint ? `<div class="body-s soft">${hint}</div>` : ''}</div>`;

const header = (name, title) =>
  `<div class="head"><span class="badge hex">${icon(name, 16)}</span><span class="title-s soft">${title}</span></div>`;
const tile = (name, label, beta = false) =>
  `<div class="tile"><div class="tile-top">${badge(name, 44)}${beta ? '<span class="beta">Beta</span>' : ''}</div><div class="title-m">${label}</div></div>`;
const media = (name, title, format, size) =>
  `<div class="media">${badge(name, 48)}<div class="grow"><div class="title-m">${title}</div><div class="media-meta"><span>${format}</span><span class="body-s soft">${size}</span></div></div></div>`;
const glance = (name, label, value, tone) =>
  `<div class="glance">${badge(name, 36, tone)}<div><div class="label-l soft">${label}</div><div class="title-m">${value}</div></div></div>`;
const fact = (label, value, info = false) =>
  `<div class="fact"><span class="body-m soft">${label}</span><span class="body-l">${value}</span>${info ? icon('info', 18) : '<i style="width:18px"></i>'}</div>`;

const status = `<div class="status"><span>9:41</span><span class="status-icons">${icon('signal_cellular_alt', 17, 1)}${icon('wifi', 17)}${icon('battery_full', 17, 1)}</span></div><div class="camera"></div>`;
const actions = (confirm, dismiss) =>
  `<div class="actions">${dismiss ? `<span class="button outline">${dismiss}</span>` : ''}<span class="button">${confirm}</span></div>`;

/** A full-screen tool page. `scroll` is how far down it is, in dp. */
const tool = (title, content, bar, scroll = 0) =>
  `<div class="top"><span class="icon-soft">${icon('arrow_back')}</span><span class="title-l">${title}</span></div><div class="view"><div class="page" style="margin-top:-${scroll}px">${content.join('')}</div></div>${bar}`;

/* ---------- screens ---------- */

const compress = (count, compression, ...rest) => [
  files(count, count === 1 ? 'trip_2026.mov' : 'Review, remove, or add files'),
  folder('Movies/Convertit Pro'),
  section('Codec', toggles(['H.264 (AVC)', '*H.265 (HEVC)', 'VP9', 'AV1'])),
  section(
    'Output format',
    toggles(['*MP4', 'MKV', '-AVI', 'MOV'], ['-WEBM', '-3GP', '-FLV', '-WMV']),
    'H.265 needs MP4, MKV, or MOV. AVI, FLV, 3GP, and WMV cannot store it.',
  ),
  `<div class="body-s soft">Output resolution: ${count === 1 ? '1280×720' : 'Various'}</div>`,
  section('Compression', toggles(...compression)),
  ...rest,
];
const audioPolicy = section('Audio', toggles(['Keep original', '*128 kbps AAC', 'Remove audio']));
const keep = `<div class="group big">${[
  settingRow('sell', 'Preserve metadata', 'Keep title and other tags from the source', toggle(true), 'high'),
  settingRow('hdr_on', 'Preserve HDR', 'HDR10/HLG colour, 10-bit depth', toggle(true), 'high'),
  settingRow('hdr_auto', 'Preserve HDR10+ (per‑frame metadata)', 'Per-frame HDR10+ metadata, 10-bit depth', toggle(true), 'high'),
].join('')}</div>`;
const batch = compress(3, [['Small', '*Medium', 'Large'], ['Custom', 'Lossy Compression (Faster)']], audioPolicy, keep);

const preview = `<div class="preview"><svg viewBox="0 0 348 200" preserveAspectRatio="xMidYMid slice"><rect width="348" height="200" fill="#f4c98a"/><circle cx="252" cy="70" r="26" fill="#fff0cf"/><path d="M0 128 70 74l54 42 62-58 76 66 34-24 52 36v76H0z" fill="#b98454"/><path d="M0 156c60-28 110-22 174-4s120 10 174-12v60H0z" fill="#6b5a35"/></svg><span class="play">${icon('play_arrow', 36, 1)}</span><div class="preview-bar"><span>00:24</span>${track(0.24)}<span class="soft-white">01:04</span></div></div>`;

const screens = {
  tools: `<div class="tabs"><span class="on">Audio</span><span>Video</span><span>Image</span><span>Metadata</span></div>
    <div class="view"><div class="page tools">${header('music_note', 'Audio')}<div class="tiles">${[
      tile('music_note', 'Convert audio'),
      tile('folder_open', 'Convert audio folder', true),
      tile('mic', 'Reduce noise'),
      tile('equalizer', 'Equalizer'),
      tile('graphic_eq', 'Level volume', true),
      tile('notifications_active', 'Ringtone maker'),
    ].join('')}</div></div></div>
    <div class="bar"><span>${icon('arrow_back')}</span><b class="title-m">Tools</b></div>`,
  'compress-video': tool('Compress video', batch, actions('Compress')),
  // The same form further down, where the HDR switches are.
  'compress-hdr': tool('Compress video', batch, actions('Compress'), 356),
  'compress-custom': tool(
    'Compress video',
    compress(
      1,
      [['Small', 'Medium', 'Large'], ['*Custom', 'Lossy Compression (Faster)']],
      `<div class="panel">${section('Resolution', toggles(['2160p', '1440p', '1080p', '960p'], ['*720p', '640p', '480p'], ['360p', '320p', '240p']))}${section('Quality', toggles(['Low', '*Medium', 'High']))}${section('Frame rate', toggles(['*Keep original', '60', '48', '30'], ['29.97', '24', '23.976'], ['15', '14.985', '12.45']))}</div>`,
    ),
    actions('Compress'),
    404,
  ),
  'reduce-noise': tool(
    'Reduce noise',
    [
      files(1, 'interview_raw.wav'),
      field('Preset', 'Strong noise'),
      slider('Noise attenuation', '55', 0.55, { info: true, hint: 'Higher values remove more background noise (may affect voice).' }),
      card('auto_fix_high', 'Extra suppression', 'Over-attenuates very noisy moments. Can sound more processed; try off first.', true, slider('Post-filter strength', '0.10', 0.444, { info: true })),
      folder('Music/Convertit Pro'),
    ],
    actions('Reduce noise', 'Save as preset'),
  ),
  'convert-audio-flac': tool(
    'Convert audio',
    [
      files(1, 'live_at_the_roundhouse.wav'),
      field('Preset', 'Custom'),
      `<div class="stack">${pair(field('Format', '.flac', { info: true }), `<div class="dim">${field('Bitrate', 'Lossless', { info: true, arrow: false })}</div>`)}
      <div class="gap">${slider('FLAC compression level', '5', 5 / 12, { ticks: 13, hint: '0 is fastest, 12 is smallest. Quality is the same at every level.' })}</div>
      ${pair(field('Sample Rate', '44.1 kHz', { info: true }), field('Channels', 'Auto', { info: true }))}</div>`,
      `<div class="stack">${card('library_music', 'Track splitting', 'Split into individual tracks', true, group(settingRow('check_circle', 'live_at_the_roundhouse.cue', '', chevron, 'high')))}<div class="body-s soft">Trim is off while track splitting is on.</div></div>`,
      folder('Music/Convertit Pro'),
    ],
    actions('Convert', 'Save as preset'),
  ),
  trim: tool(
    'Convert video',
    [
      files(1, 'trip_2026.mov'),
      field('Preset', 'WebM VP9'),
      `<div class="stack">${pair(field('Format', '.webm', { info: true }), field('Bitrate', '128k', { info: true }))}${field('Bitrate mode', 'ABR', { info: true })}${pair(field('Sample Rate', '44.1 kHz', { info: true }), field('Channels', 'Stereo', { info: true }))}<div class="gap">${slider('Playback speed', '1.00x', 1 / 3, { info: true })}</div></div>`,
      `<div class="stack">${card('content_cut', 'Trim', 'Keep only part of the file', true, `${preview}<div class="stack trim"><div class="body-s soft">Drag the handles to choose the part of the video to keep.</div>${track(0.52, { from: 0.1 })}<div class="pair">${field('Start', '00:12', { arrow: false })}${field('End', '01:04', { arrow: false })}${field('Duration', '00:52', { arrow: false })}</div></div>`)}${card('graphic_eq', 'Normalize loudness', 'Consistent volume for the audio track', false)}</div>`,
      folder('Movies/Convertit Pro'),
    ],
    actions('Convert', 'Save as preset'),
    272,
  ),
  'convert-image': tool(
    'Convert image',
    [
      files(4, 'Review, remove, or add files'),
      field('Preset', 'Web Optimized WebP'),
      field('Image Format', '.webp', { info: true }),
      slider('Quality', '80%', 79 / 99, { info: true, hint: 'Lower quality = smaller file size' }),
      folder('Pictures/Convertit Pro'),
    ],
    actions('Convert', 'Save as preset'),
  ),
  'media-info': tool(
    'Media info',
    [
      `<div class="stack">${media('movie', 'trip_2026.mov', 'MOV', '212 MB')}
      <div class="glances">${glance('workspace_premium', 'Quality', 'Full HD HDR', 'primary')}${glance('schedule', 'Length', '2 min 4 sec', 'secondary')}${glance('smartphone', 'Plays on', 'Newer phones', 'tertiary')}</div>
      <div class="notice">${icon('hdr_on', 20)}<span class="body-m">HDR video. Looks best on an HDR screen and can look dull on others.</span></div>
      ${header('description', 'File')}${group(fact('Format', 'QuickTime MOV', true), fact('Duration', '2 min 4 sec'), fact('Bit rate', '13.7 Mb/s', true))}
      ${header('movie', 'Video')}${group(fact('Codec', 'H.265', true), fact('Resolution', '1920×1080 · Full HD'), fact('Frame rate', '30 fps', true), fact('HDR', 'HDR10+', true))}</div>`,
    ],
    actions('Copy summary', 'Full report'),
  ),
};

const css = `
*{box-sizing:border-box;margin:0}
body{${vars};width:max-content;background:var(--surface);color:var(--onSurface);font-family:Inter}
main{display:flex}
.screen{position:relative;display:flex;flex-direction:column;width:${W}px;height:${H}px;overflow:hidden;background:var(--surface)}
.icon{font:normal 24px/1 'Material Symbols Rounded';flex:none;display:block;overflow:hidden;width:1em}
.status{display:flex;justify-content:space-between;align-items:center;flex:none;height:46px;padding:4px 24px 0;font-size:14px;font-weight:500}
.status-icons{display:flex;gap:4px}
.camera{position:absolute;top:13px;left:50%;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#000}
.title-l{font:600 22px/28px Outfit}.title-m{font:500 16px/24px Outfit;letter-spacing:.15px}.title-s{font:500 14px/20px Outfit;letter-spacing:.1px}
.body-l{font-size:16px;line-height:24px;letter-spacing:.5px}.body-m{font-size:14px;line-height:20px;letter-spacing:.2px}
.body-s{font-size:12px;line-height:16px;letter-spacing:.1px}.label-m{font-size:12px;line-height:16px;font-weight:500;letter-spacing:.2px}
.label-l{font-size:14px;line-height:20px;font-weight:500;letter-spacing:.1px}
.soft,.row>.icon,.field>.icon,.info,.icon-soft,.fact>.icon{color:var(--onSurfaceVariant)}
.grow{flex:1;min-width:0}.clip{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.top{display:flex;align-items:center;gap:16px;flex:none;height:64px;padding:0 16px}
.view{flex:1;min-height:0;overflow:hidden}
.page{display:flex;flex-direction:column;gap:16px;padding:8px 16px 24px}
.stack{display:flex;flex-direction:column;gap:8px}.gap{padding:8px 0}.trim{gap:12px}
.group,.group.big{display:flex;flex-direction:column;gap:2px;border-radius:24px;overflow:hidden}.group.big{border-radius:28px}
.row{display:flex;align-items:center;gap:16px;min-height:72px;padding:12px 16px;border-radius:4px;background:var(--surfaceContainer)}
.row.high{background:var(--surfaceContainerHigh)}
.badge{display:grid;place-items:center;flex:none;clip-path:polygon(${scallop(9, 3)})}
.badge.hex{width:28px;height:28px;clip-path:polygon(${scallop(6, 4)})}
.badge,.badge.primary{background:var(--primaryContainer);color:var(--onPrimaryContainer)}
.badge.secondary{background:var(--secondaryContainer);color:var(--onSecondaryContainer)}
.badge.tertiary{background:var(--tertiaryContainer);color:var(--onTertiaryContainer)}
.switch{position:relative;flex:none;width:52px;height:32px;border:2px solid var(--outline);border-radius:16px;background:var(--surfaceContainerHighest)}
.switch .icon{position:absolute;top:2px;left:2px;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--outline);color:var(--surfaceContainerHighest)}
.switch.on{border-color:var(--primary);background:var(--primary)}
.switch.on .icon{left:22px;background:var(--onPrimary);color:var(--onPrimaryContainer)}
.card{border-radius:28px;overflow:hidden;background:var(--surfaceContainer)}
.card hr{margin:0 16px;border:0;border-top:1px solid var(--outlineVariant);opacity:.5}
.card-body{display:flex;flex-direction:column;gap:16px;padding:0 16px 16px}.card-body>.slider{padding-top:8px}.card-body>.group{padding-top:0}
.field{display:flex;align-items:center;gap:8px;flex:1;min-width:0;min-height:56px;padding:8px 16px;border:1px solid color-mix(in srgb,var(--outlineVariant) 55%,transparent);border-radius:28px;background:var(--surfaceContainerHighest)}
.page>.field,.stack>.field{flex:none}.field:has(.info){padding-right:8px}
.pair{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}.dim{opacity:.5;display:flex}
.info{display:grid;place-items:center;width:32px;height:32px;flex:none;margin:-4px 0}
.section{display:flex;flex-direction:column;gap:8px}
.toggles{display:flex;flex-direction:column;gap:10px}.toggles div{display:flex;gap:2px}
.toggles span{flex:1;display:grid;place-items:center;height:40px;border-radius:8px;background:var(--surfaceContainer);color:var(--onSurfaceVariant);font-size:12px;font-weight:500;letter-spacing:.1px;white-space:nowrap}
.toggles span:first-child{border-radius:20px 8px 8px 20px}.toggles span:last-child{border-radius:8px 20px 20px 8px}
.toggles .on,.toggles .on:first-child,.toggles .on:last-child{border-radius:20px;background:var(--primary);color:var(--onPrimary)}
.toggles .off{background:color-mix(in srgb,var(--onSurface) 10%,transparent);color:color-mix(in srgb,var(--onSurface) 38%,transparent)}
.panel{display:flex;flex-direction:column;gap:16px;padding:16px;border-radius:28px;background:var(--surfaceContainerLow)}
.slider{display:flex;flex-direction:column;gap:4px}.slider-top{display:flex;align-items:center;min-height:24px}
.value{margin-left:auto;padding:4px 10px;border-radius:12px;background:var(--primaryContainer);color:var(--onPrimaryContainer);font-size:12px;line-height:16px;font-weight:500}
.track{position:relative;height:38px;border-radius:19px;background:color-mix(in srgb,var(--onSurface) 12%,var(--surface));box-shadow:0 1px 1px rgb(0 0 0/.12);flex:1}
.page .track{flex:none}.preview-bar .track{flex:1}
.track s{position:absolute;inset-block:0;border-radius:19px;background:var(--primaryContainer)}
.track u{position:absolute;top:6px;width:26px;height:26px;margin-left:-13px;background:var(--onPrimaryContainer);clip-path:polygon(${scallop(12, 2)})}
.track b{position:absolute;top:18px;width:2px;height:2px;margin-left:-1px;border-radius:50%;background:var(--surface)}.track b.in{background:var(--onSurface)}
.actions{display:flex;gap:8px;flex:none;padding:12px 16px 36px;background:var(--surfaceContainer)}
.button{flex:1;display:grid;place-items:center;height:56px;border-radius:28px;background:var(--primary);color:var(--onPrimary);font:500 16px/24px Outfit}
.button.outline{background:none;border:1px solid var(--outlineVariant);color:var(--onSurfaceVariant)}
.screen::after{content:'';position:absolute;bottom:10px;left:50%;width:108px;height:4px;margin-left:-54px;border-radius:2px;background:var(--onSurface)}
.tabs{display:flex;flex:none;height:56px;border-bottom:1px solid var(--outlineVariant)}
.tabs span{position:relative;flex:1;display:grid;place-items:center;font:500 16px/24px Outfit;color:var(--onSurfaceVariant)}
.tabs .on{color:var(--primary)}.tabs .on::after{content:'';position:absolute;bottom:-1px;width:42px;height:3px;border-radius:3px 3px 0 0;background:var(--primary)}
.page.tools{gap:0;padding-top:12px}.head{display:flex;align-items:center;gap:8px;padding:24px 4px 8px}.stack>.head{padding:16px 4px 0}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tile{display:flex;flex-direction:column;justify-content:space-between;min-height:120px;padding:16px;border-radius:28px;background:var(--surfaceContainer)}
.tile-top{display:flex;justify-content:space-between;align-items:flex-start}.tile .title-m{padding-top:12px}
.beta{padding:2px 8px;border-radius:10px;background:var(--secondaryContainer);color:var(--onSecondaryContainer);font-size:11px;line-height:16px;font-weight:500;letter-spacing:.3px}
.bar{position:absolute;bottom:32px;left:50%;translate:-50% 0;display:flex;align-items:center;height:64px;padding:4px;border-radius:32px;background:var(--primary);color:var(--onPrimary);box-shadow:0 3px 8px rgb(0 0 0/.2)}
.bar span{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--primaryContainer);color:var(--onPrimaryContainer)}.bar b{padding:0 24px 0 16px}
.media{display:flex;align-items:center;gap:16px;padding:12px;border-radius:24px;background:var(--surfaceContainer)}
.media-meta{display:flex;align-items:center;gap:8px;margin-top:4px}.media-meta span:first-child{padding:2px 8px;border-radius:10px;background:var(--tertiaryContainer);color:var(--onTertiaryContainer);font-size:11px;line-height:16px;font-weight:500;letter-spacing:.3px}
.glances{display:flex;gap:8px}.glance{flex:1;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:24px;background:var(--surfaceContainer)}
.notice{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:24px;background:var(--tertiaryContainer);color:var(--onTertiaryContainer)}
.fact{display:flex;align-items:center;gap:12px;min-height:56px;padding:12px 12px 12px 16px;border-radius:4px;background:var(--surfaceContainer)}
.fact span:first-child{flex:.4}.fact span:nth-child(2){flex:.6;text-align:right;white-space:nowrap}
.preview{position:relative;height:190px;border-radius:16px;overflow:hidden}.preview svg{width:100%;height:100%}
.play{position:absolute;top:50%;left:50%;display:grid;place-items:center;width:64px;height:64px;margin:-44px -32px;border-radius:50%;background:var(--primary);color:var(--onPrimary)}
.preview-bar{position:absolute;inset:auto 0 0;display:flex;align-items:center;gap:8px;padding:24px 12px 8px;background:linear-gradient(transparent,rgb(0 0 0/.55) 33%,rgb(0 0 0/.75));color:#fff;font:500 13px ui-monospace,monospace}.soft-white{opacity:.7}
.caption{display:grid;place-items:center;width:${W}px;height:40px;background:#2a2110;color:#d9c7a3;font-size:25.4px;letter-spacing:0}
`;

// The old line promised CRF and target size, which the app no longer offers.
const caption = 'Pick resolution and quality';

const names = Object.keys(screens);
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@500;600;700&family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0..1,0&display=block"><style>${css}</style><body><main>${names.map((name) => `<div class="screen">${status}${screens[name]}</div>`).join('')}</main><div class="caption">${caption}</div></body>`;

const dir = mkdtempSync(join(tmpdir(), 'pro-screens-'));
const page = join(dir, 'page.html');
const sheet = join(dir, 'sheet.png');
writeFileSync(page, html);
execFileSync(
  chrome,
  ['--headless=new', '--hide-scrollbars', `--force-device-scale-factor=${SCALE}`, `--window-size=${W * names.length},${Math.ceil(H) + 60}`, '--virtual-time-budget=15000', `--user-data-dir=${join(dir, 'profile')}`, `--screenshot=${sheet}`, `file://${page}`],
  { stdio: 'ignore', timeout: 90_000 },
);

const assets = new URL('../src/assets/apps/convertit-pro/', import.meta.url).pathname;
mkdirSync(join(assets, 'screens'), { recursive: true });
const { width, height } = FRAME;
const cut = (i) => sharp(sheet).extract({ left: i * width, top: 0, width, height });
const mask = Buffer.from(`<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${FRAME.radius}"/></svg>`);
const captionImage = await sharp(sheet).extract({ left: 0, top: height, width, height: 58 }).toBuffer();

for (const [i, name] of names.entries()) {
  if (name !== 'compress-hdr') await cut(i).png({ palette: true, quality: 95 }).toFile(join(assets, 'screens', `${name}.png`));
  // The store image about HDR shows the scrolled form.
  if (name === 'compress-video') continue;
  const store = join(assets, `${name === 'compress-hdr' ? 'compress-video' : name}.png`);
  const rounded = await cut(i).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const layers = [{ input: rounded, left: FRAME.left, top: FRAME.top }];
  if (name === 'compress-custom') layers.push({ input: captionImage, left: 231, top: 316 });
  const out = await sharp(readFileSync(store)).composite(layers).png({ compressionLevel: 9 }).toBuffer();
  writeFileSync(store, out);
  console.log(`screens: convertit-pro/${name}`);
}
rmSync(dir, { recursive: true, force: true });
