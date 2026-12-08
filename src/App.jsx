import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { CONTENT_TYPES, EMPTY_CONTENT, buildPayload } from './lib/payload.js';
import { renderQrSvg } from './lib/renderQr.js';
import ContentForm from './components/ContentForm.jsx';
import StyleControls from './components/StyleControls.jsx';
import LogoPicker from './components/LogoPicker.jsx';
import Preview from './components/Preview.jsx';

export const DEFAULT_STYLE = {
  moduleStyle: 'rounded',
  cornerFrameStyle: 'rounded',
  cornerDotStyle: 'rounded',
  foreground: '#1b2a4a',
  background: '#ffffff',
  transparentBackground: false,
  useGradient: false,
  gradientColor: '#2f5fa8',
  gradientAngle: 45,
  useCornerColor: false,
  cornerColor: '#2f5fa8',
  errorCorrectionLevel: 'M',
  margin: 3,
  logoSize: 0.22,
  logoClearArea: true,
};

const STORAGE_KEY = 'qr-style-v1';
const SAMPLE_PAYLOAD = 'https://kallnascimento.github.io/qrcode-generator/';

const COLOR_KEYS = ['foreground', 'background', 'gradientColor', 'cornerColor'];
const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v);

/** Color fields can be mid-edit (e.g. "#1b2"); fall back to the default until they are complete. */
function sanitize(style) {
  const clean = { ...style };
  for (const key of COLOR_KEYS) if (!isHex(clean[key])) clean[key] = DEFAULT_STYLE[key];
  return clean;
}

function loadStyle() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...DEFAULT_STYLE, ...saved } : DEFAULT_STYLE;
  } catch {
    return DEFAULT_STYLE;
  }
}

export default function App() {
  const [type, setType] = useState('link');
  const [content, setContent] = useState(EMPTY_CONTENT);
  const [style, setStyle] = useState(loadStyle);
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(style));
    } catch {
      // Storage can be unavailable (private mode); the app works without it.
    }
  }, [style]);

  const payload = buildPayload(type, content[type]);
  const deferredPayload = useDeferredValue(payload);
  const deferredStyle = useDeferredValue(useMemo(() => sanitize(style), [style]));
  const isEmpty = deferredPayload.length === 0;

  // A logo covers modules, so the highest error correction is required to keep the code readable.
  const effectiveEcc = logo ? 'H' : deferredStyle.errorCorrectionLevel;

  const result = useMemo(() => {
    try {
      const qr = renderQrSvg(isEmpty ? SAMPLE_PAYLOAD : deferredPayload, {
        ...deferredStyle,
        errorCorrectionLevel: effectiveEcc,
        logo,
      });
      return { ...qr, error: null };
    } catch {
      return { svg: null, error: 'O conteúdo é longo demais para caber em um QR Code. Tente encurtar o texto ou reduzir a correção de erros.' };
    }
  }, [deferredPayload, deferredStyle, effectiveEcc, logo, isEmpty]);

  const updateStyle = (patch) => setStyle((prev) => ({ ...prev, ...patch }));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="28" height="28" />
          <span>Gerador de QR Code</span>
        </div>
        <p className="topbar-note">Grátis, sem cadastro. Tudo é gerado no seu navegador.</p>
      </header>

      <main className="layout">
        <section className="panel panel-content" aria-labelledby="content-heading">
          <h2 id="content-heading">O que o QR Code vai abrir?</h2>
          <div className="segmented" role="group" aria-label="Tipo de conteúdo">
            {CONTENT_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={type === t.id}
                className={type === t.id ? 'is-active' : ''}
                onClick={() => setType(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <ContentForm
            type={type}
            values={content[type]}
            onChange={(patch) => setContent((prev) => ({ ...prev, [type]: { ...prev[type], ...patch } }))}
          />
        </section>

        <Preview result={result} isEmpty={isEmpty} style={deferredStyle} ecc={effectiveEcc} />

        <section className="panel panel-custom" aria-label="Personalização">
          <StyleControls style={style} onChange={updateStyle} onReset={() => setStyle(DEFAULT_STYLE)} hasLogo={!!logo} />
          <LogoPicker logo={logo} onChange={setLogo} style={style} onStyleChange={updateStyle} />
        </section>
      </main>

      <footer className="footer">
        Feito por Kauê · <a href="https://github.com/kallnascimento/qrcode-generator">código no GitHub</a>
      </footer>
    </div>
  );
}
