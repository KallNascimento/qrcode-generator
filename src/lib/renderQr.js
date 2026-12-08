import QRCode from 'qrcode';

/**
 * Builds a styled QR code as an SVG string.
 * Everything is drawn in "module units" (1 unit = 1 QR module) and scaled by the viewBox,
 * so the same markup serves the on-screen preview, the SVG download and the PNG export.
 */

const FINDER = 7;

const escapeAttr = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const round = (n) => Math.round(n * 1000) / 1000;

function isFinderModule(row, col, size) {
  const inTop = row < FINDER;
  const inLeft = col < FINDER;
  const inRight = col >= size - FINDER;
  const inBottom = row >= size - FINDER;
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft);
}

/** Path for a rectangle with an independent radius on each corner (tl, tr, br, bl). */
function roundedRectPath(x, y, w, h, [tl, tr, br, bl]) {
  return (
    `M${round(x + tl)} ${round(y)}` +
    `H${round(x + w - tr)}` +
    (tr ? `A${tr} ${tr} 0 0 1 ${round(x + w)} ${round(y + tr)}` : '') +
    `V${round(y + h - br)}` +
    (br ? `A${br} ${br} 0 0 1 ${round(x + w - br)} ${round(y + h)}` : '') +
    `H${round(x + bl)}` +
    (bl ? `A${bl} ${bl} 0 0 1 ${round(x)} ${round(y + h - bl)}` : '') +
    `V${round(y + tl)}` +
    (tl ? `A${tl} ${tl} 0 0 1 ${round(x + tl)} ${round(y)}` : '') +
    'Z'
  );
}

function circlePath(cx, cy, r) {
  return (
    `M${round(cx - r)} ${round(cy)}` +
    `a${r} ${r} 0 1 0 ${round(r * 2)} 0` +
    `a${r} ${r} 0 1 0 ${round(-r * 2)} 0Z`
  );
}

export function modulePath(style, x, y, has) {
  const up = has(-1, 0);
  const down = has(1, 0);
  const left = has(0, -1);
  const right = has(0, 1);

  switch (style) {
    case 'dots':
      return circlePath(x + 0.5, y + 0.5, 0.45);
    case 'rounded': {
      // Round only the corners that face empty space, so neighbours fuse into smooth blobs.
      const r = 0.5;
      return roundedRectPath(x, y, 1, 1, [
        !up && !left ? r : 0,
        !up && !right ? r : 0,
        !down && !right ? r : 0,
        !down && !left ? r : 0,
      ]);
    }
    case 'classy': {
      const r = 0.5;
      return roundedRectPath(x, y, 1, 1, [
        !up && !left ? r : 0,
        0,
        !down && !right ? r : 0,
        0,
      ]);
    }
    case 'square':
    default:
      return `M${x} ${y}h1v1h-1Z`;
  }
}

export function finderFramePath(style, x, y) {
  // 7x7 outer shape minus 5x5 inner shape, drawn with the even-odd fill rule.
  if (style === 'circle') {
    return circlePath(x + 3.5, y + 3.5, 3.5) + circlePath(x + 3.5, y + 3.5, 2.5);
  }
  if (style === 'rounded') {
    return (
      roundedRectPath(x, y, 7, 7, [2.2, 2.2, 2.2, 2.2]) +
      roundedRectPath(x + 1, y + 1, 5, 5, [1.3, 1.3, 1.3, 1.3])
    );
  }
  return `M${x} ${y}h7v7h-7Z` + `M${x + 1} ${y + 1}h5v5h-5Z`;
}

export function finderDotPath(style, x, y) {
  if (style === 'circle') return circlePath(x + 3.5, y + 3.5, 1.5);
  if (style === 'rounded') return roundedRectPath(x + 2, y + 2, 3, 3, [1, 1, 1, 1]);
  return `M${x + 2} ${y + 2}h3v3h-3Z`;
}

/** Returns the QR matrix for `text`, or throws if the text does not fit. */
export function createMatrix(text, errorCorrectionLevel) {
  const qr = QRCode.create(text, { errorCorrectionLevel });
  return { size: qr.modules.size, data: qr.modules.data, version: qr.version };
}

export function renderQrSvg(text, options) {
  const {
    errorCorrectionLevel = 'M',
    margin = 2,
    moduleStyle = 'square',
    cornerFrameStyle = 'square',
    cornerDotStyle = 'square',
    foreground = '#000000',
    background = '#ffffff',
    transparentBackground = false,
    useGradient = false,
    gradientColor = '#000000',
    gradientAngle = 45,
    useCornerColor = false,
    cornerColor = '#000000',
    logo = null, // { src, width, height }
    logoSize = 0.22, // fraction of the code width
    logoClearArea = true,
  } = options;

  const { size, data, version } = createMatrix(text, errorCorrectionLevel);
  const total = size + margin * 2;

  // Logo box, in module coordinates relative to the code (not counting the margin).
  let logoBox = null;
  if (logo) {
    const aspect = logo.width && logo.height ? logo.width / logo.height : 1;
    const maxSide = size * logoSize;
    const w = aspect >= 1 ? maxSide : maxSide * aspect;
    const h = aspect >= 1 ? maxSide / aspect : maxSide;
    logoBox = { x: (size - w) / 2, y: (size - h) / 2, w, h };
  }

  const pad = 0.6;
  const hiddenByLogo = (row, col) =>
    logoBox &&
    logoClearArea &&
    col + 1 > logoBox.x - pad &&
    col < logoBox.x + logoBox.w + pad &&
    row + 1 > logoBox.y - pad &&
    row < logoBox.y + logoBox.h + pad;

  const isDark = (row, col) =>
    row >= 0 && col >= 0 && row < size && col < size && data[row * size + col] === 1;

  let body = '';
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!isDark(row, col) || isFinderModule(row, col, size) || hiddenByLogo(row, col)) continue;
      const has = (dr, dc) =>
        isDark(row + dr, col + dc) &&
        !isFinderModule(row + dr, col + dc, size) &&
        !hiddenByLogo(row + dr, col + dc);
      body += modulePath(moduleStyle, col + margin, row + margin, has);
    }
  }

  const finderOrigins = [
    [margin, margin],
    [margin + size - FINDER, margin],
    [margin, margin + size - FINDER],
  ];
  const frames = finderOrigins.map(([x, y]) => finderFramePath(cornerFrameStyle, x, y)).join('');
  const dots = finderOrigins.map(([x, y]) => finderDotPath(cornerDotStyle, x, y)).join('');

  const defs = [];
  let mainFill = escapeAttr(foreground);
  if (useGradient) {
    const rad = (gradientAngle * Math.PI) / 180;
    const c = total / 2;
    const dx = (Math.cos(rad) * size) / 2;
    const dy = (Math.sin(rad) * size) / 2;
    defs.push(
      `<linearGradient id="qr-grad" gradientUnits="userSpaceOnUse" x1="${round(c - dx)}" y1="${round(c - dy)}" x2="${round(c + dx)}" y2="${round(c + dy)}">` +
        `<stop offset="0" stop-color="${escapeAttr(foreground)}"/>` +
        `<stop offset="1" stop-color="${escapeAttr(gradientColor)}"/>` +
        '</linearGradient>',
    );
    mainFill = 'url(#qr-grad)';
  }
  const cornerFill = useCornerColor ? escapeAttr(cornerColor) : mainFill;

  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * 10}" height="${total * 10}"${moduleStyle === 'square' ? ' shape-rendering="crispEdges"' : ''}>`,
    defs.length ? `<defs>${defs.join('')}</defs>` : '',
    transparentBackground ? '' : `<rect width="${total}" height="${total}" fill="${escapeAttr(background)}"/>`,
    body ? `<path fill="${mainFill}" d="${body}"/>` : '',
    `<path fill="${cornerFill}" fill-rule="evenodd" d="${frames}"/>`,
    `<path fill="${cornerFill}" d="${dots}"/>`,
  ];

  if (logoBox) {
    parts.push(
      `<image href="${escapeAttr(logo.src)}" x="${round(logoBox.x + margin)}" y="${round(logoBox.y + margin)}" width="${round(logoBox.w)}" height="${round(logoBox.h)}" preserveAspectRatio="xMidYMid meet"/>`,
    );
  }

  parts.push('</svg>');
  return { svg: parts.join(''), size, version, total };
}

/** Rasterizes an SVG string into a PNG Blob of `pixels` x `pixels`. */
export async function svgToPngBlob(svg, pixels) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = pixels;
    canvas.height = pixels;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, pixels, pixels);
    return await new Promise((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** WCAG relative luminance contrast ratio between two hex colors. */
export function contrastRatio(hexA, hexB) {
  const lum = (hex) => {
    const n = hex.replace('#', '');
    const full = n.length === 3 ? n.split('').map((c) => c + c).join('') : n;
    const [r, g, b] = [0, 2, 4].map((i) => {
      const v = parseInt(full.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = lum(hexA);
  const b = lum(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** True when `a` is lighter than `b`. */
export function isLighter(a, b) {
  return contrastRatio(a, '#000000') > contrastRatio(b, '#000000');
}
