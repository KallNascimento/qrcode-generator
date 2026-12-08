import { useRef, useState } from 'react';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const MAX_BYTES = 5 * 1024 * 1024;

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function measure(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1, ok: true });
    img.onerror = () => resolve({ ok: false });
    img.src = src;
  });
}

export default function LogoPicker({ logo, onChange, style, onStyleChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file) {
    setError('');
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setError('Use uma imagem PNG, JPG, WEBP ou SVG.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('A imagem precisa ter no máximo 5 MB.');
      return;
    }
    try {
      const src = await readFile(file);
      const { ok, width, height } = await measure(src);
      if (!ok) {
        setError('Não conseguimos abrir essa imagem. Tente outro arquivo.');
        return;
      }
      onChange({ src, width, height, name: file.name });
    } catch {
      setError('Não conseguimos ler o arquivo. Tente novamente.');
    }
  }

  return (
    <>
      <div className="section-head">
        <h2>Logo</h2>
        {logo && (
          <button type="button" className="link-button" onClick={() => onChange(null)}>
            Remover logo
          </button>
        )}
      </div>

      <div
        className={`dropzone${dragging ? ' is-dragging' : ''}${logo ? ' has-logo' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        {logo ? (
          <div className="logo-current">
            <img src={logo.src} alt="" />
            <div>
              <p className="logo-name">{logo.name}</p>
              <button type="button" className="button button-secondary button-small" onClick={() => inputRef.current?.click()}>
                Trocar imagem
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="dropzone-button" onClick={() => inputRef.current?.click()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>
              <strong>Escolha uma imagem</strong> ou arraste aqui
            </span>
            <span className="hint">PNG, JPG, WEBP ou SVG, até 5 MB. Logos quadrados ficam melhores.</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          hidden
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {logo && (
        <div className="logo-options">
          <div className="slider">
            <div className="slider-head">
              <label htmlFor="logo-size">Tamanho do logo</label>
              <output htmlFor="logo-size">{Math.round(style.logoSize * 100)}%</output>
            </div>
            <input
              id="logo-size"
              type="range"
              min={0.12}
              max={0.3}
              step={0.01}
              value={style.logoSize}
              onChange={(e) => onStyleChange({ logoSize: Number(e.target.value) })}
            />
          </div>
          <label className="check">
            <input type="checkbox" checked={style.logoClearArea} onChange={(e) => onStyleChange({ logoClearArea: e.target.checked })} />
            Limpar os módulos atrás do logo
          </label>
        </div>
      )}
    </>
  );
}
