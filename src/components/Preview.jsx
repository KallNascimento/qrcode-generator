import { useEffect, useRef, useState } from 'react';
import { contrastRatio, isLighter, svgToPngBlob } from '../lib/renderQr.js';

const PNG_SIZES = [512, 1024, 2048];
const canCopyImage = typeof window !== 'undefined' && 'ClipboardItem' in window && !!navigator.clipboard?.write;

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getWarnings(style, ecc) {
  const warnings = [];
  const bg = style.transparentBackground ? '#ffffff' : style.background;
  const colors = [style.foreground];
  if (style.useGradient) colors.push(style.gradientColor);
  if (style.useCornerColor) colors.push(style.cornerColor);

  const worst = Math.min(...colors.map((c) => contrastRatio(c, bg)));
  if (worst < 3) {
    warnings.push('Pouco contraste entre o código e o fundo. Alguns celulares podem não conseguir ler.');
  } else if (colors.some((c) => isLighter(c, bg))) {
    warnings.push('O código está mais claro que o fundo. Muitos leitores só funcionam com o código escuro sobre fundo claro.');
  }
  if (style.transparentBackground) {
    warnings.push('Com fundo transparente, use o código sobre uma superfície clara.');
  }
  if (style.margin < 2) {
    warnings.push('Margens pequenas dificultam a leitura quando o código fica perto de outros elementos.');
  }
  if (ecc === 'H' && style.logoSize > 0.26 && !style.logoClearArea) {
    warnings.push('Logo grande sem limpar o fundo pode impedir a leitura. Teste antes de imprimir.');
  }
  return warnings;
}

export default function Preview({ result, isEmpty, style, ecc }) {
  const [pngSize, setPngSize] = useState(1024);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const statusTimer = useRef(null);

  useEffect(() => () => clearTimeout(statusTimer.current), []);

  const flash = (message) => {
    setStatus(message);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(''), 2500);
  };

  const disabled = isEmpty || !result.svg || busy;
  const warnings = isEmpty || !result.svg ? [] : getWarnings(style, ecc);

  async function run(action) {
    setBusy(true);
    try {
      await action();
    } catch {
      flash('Algo deu errado. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  const downloadPng = () =>
    run(async () => {
      downloadBlob(await svgToPngBlob(result.svg, pngSize), 'qrcode.png');
      flash('PNG baixado.');
    });

  const downloadSvg = () =>
    run(async () => {
      downloadBlob(new Blob([result.svg], { type: 'image/svg+xml' }), 'qrcode.svg');
      flash('SVG baixado.');
    });

  const copyPng = () =>
    run(async () => {
      // Passing a promise keeps Safari's user-gesture requirement satisfied.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': svgToPngBlob(result.svg, pngSize) })]);
      flash('Imagem copiada.');
    });

  return (
    <aside className="preview" aria-label="Pré-visualização">
      <div className="preview-sticky">
        <div className={`preview-stage${style.transparentBackground ? ' is-transparent' : ''}${isEmpty ? ' is-empty' : ''}`}>
          {result.svg ? (
            <div className="preview-code" role="img" aria-label={isEmpty ? 'Exemplo de QR Code' : 'Seu QR Code'} dangerouslySetInnerHTML={{ __html: result.svg }} />
          ) : (
            <p className="error" role="alert">
              {result.error}
            </p>
          )}
          {isEmpty && result.svg && <p className="preview-empty">Preencha o conteúdo para gerar o seu QR Code</p>}
        </div>

        {!isEmpty && result.svg && (
          <p className="preview-meta">
            Versão {result.version} · {result.size}×{result.size} módulos · Correção {ecc}
          </p>
        )}

        {warnings.length > 0 && (
          <ul className="warnings">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}

        <div className="actions">
          <div className="size-select">
            <label htmlFor="png-size">Tamanho do PNG</label>
            <select id="png-size" value={pngSize} onChange={(e) => setPngSize(Number(e.target.value))}>
              {PNG_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s} × {s} px
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="button button-primary" onClick={downloadPng} disabled={disabled}>
            Baixar PNG
          </button>
          <div className="actions-row">
            <button type="button" className="button button-secondary" onClick={downloadSvg} disabled={disabled}>
              Baixar SVG
            </button>
            {canCopyImage && (
              <button type="button" className="button button-secondary" onClick={copyPng} disabled={disabled}>
                Copiar imagem
              </button>
            )}
          </div>
          <p className="status" role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </aside>
  );
}
