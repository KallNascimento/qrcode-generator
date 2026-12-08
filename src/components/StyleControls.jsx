import { useId } from 'react';
import { finderDotPath, finderFramePath, modulePath } from '../lib/renderQr.js';

const MODULE_STYLES = [
  { id: 'square', label: 'Quadrado' },
  { id: 'rounded', label: 'Fluido' },
  { id: 'dots', label: 'Pontos' },
  { id: 'classy', label: 'Folha' },
];

const CORNER_STYLES = [
  { id: 'square', label: 'Quadrado' },
  { id: 'rounded', label: 'Arredondado' },
  { id: 'circle', label: 'Círculo' },
];

const PALETTES = [
  { name: 'Clássico', foreground: '#000000', background: '#ffffff', useGradient: false, useCornerColor: false },
  { name: 'Marinho', foreground: '#1b2a4a', background: '#ffffff', useGradient: false, useCornerColor: true, cornerColor: '#2f5fa8' },
  { name: 'Oceano', foreground: '#1d4ed8', background: '#ffffff', useGradient: true, gradientColor: '#0e7490', useCornerColor: false },
  { name: 'Floresta', foreground: '#14532d', background: '#f2f8f3', useGradient: false, useCornerColor: true, cornerColor: '#15803d' },
  { name: 'Vinho', foreground: '#5b1033', background: '#ffffff', useGradient: true, gradientColor: '#9d174d', useCornerColor: false },
  { name: 'Grafite', foreground: '#27272a', background: '#f4f4f5', useGradient: false, useCornerColor: true, cornerColor: '#ea580c' },
];

const SAMPLE = [
  [1, 1, 0, 1],
  [1, 0, 0, 1],
  [0, 1, 1, 1],
  [1, 1, 0, 0],
];

function ModuleIcon({ style }) {
  let d = '';
  SAMPLE.forEach((row, r) =>
    row.forEach((on, c) => {
      if (!on) return;
      d += modulePath(style, c, r, (dr, dc) => SAMPLE[r + dr]?.[c + dc] === 1);
    }),
  );
  return (
    <svg viewBox="-0.3 -0.3 4.6 4.6" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function FrameIcon({ style }) {
  return (
    <svg viewBox="-0.5 -0.5 8 8" aria-hidden="true">
      <path fillRule="evenodd" d={finderFramePath(style, 0, 0)} />
      <path d={finderDotPath('square', 0, 0)} opacity="0.25" />
    </svg>
  );
}

function DotIcon({ style }) {
  return (
    <svg viewBox="-0.5 -0.5 8 8" aria-hidden="true">
      <path fillRule="evenodd" d={finderFramePath('square', 0, 0)} opacity="0.25" />
      <path d={finderDotPath(style, 0, 0)} />
    </svg>
  );
}

function ShapePicker({ label, options, value, onChange, Icon }) {
  return (
    <fieldset className="shape-picker">
      <legend>{label}</legend>
      <div className="shape-options">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="shape-option"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
          >
            <Icon style={o.id} />
            <span>{o.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ColorField({ label, value, onChange, disabled }) {
  const id = useId();
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  return (
    <div className="color-field">
      <label htmlFor={id}>{label}</label>
      <div className="color-input">
        <input type="color" value={valid ? value : '#000000'} onChange={(e) => onChange(e.target.value)} aria-label={`${label}: seletor`} disabled={disabled} />
        <input
          id={id}
          type="text"
          value={value}
          maxLength={7}
          spellCheck={false}
          disabled={disabled}
          aria-invalid={!valid}
          onChange={(e) => {
            const v = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
            onChange(v);
          }}
        />
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, format }) {
  const id = useId();
  return (
    <div className="slider">
      <div className="slider-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format ? format(value) : value}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export default function StyleControls({ style, onChange, onReset, hasLogo }) {
  // Hex fields may be mid-edit; only push complete colors to the renderer.
  const setColor = (key) => (v) => onChange({ [key]: v.slice(0, 7) });

  return (
    <>
      <div className="section-head">
        <h2>Estilo</h2>
        <button type="button" className="link-button" onClick={onReset}>
          Restaurar padrão
        </button>
      </div>

      <ShapePicker label="Módulos" options={MODULE_STYLES} value={style.moduleStyle} onChange={(v) => onChange({ moduleStyle: v })} Icon={ModuleIcon} />
      <div className="two-col">
        <ShapePicker label="Moldura dos cantos" options={CORNER_STYLES} value={style.cornerFrameStyle} onChange={(v) => onChange({ cornerFrameStyle: v })} Icon={FrameIcon} />
        <ShapePicker label="Centro dos cantos" options={CORNER_STYLES} value={style.cornerDotStyle} onChange={(v) => onChange({ cornerDotStyle: v })} Icon={DotIcon} />
      </div>

      <div className="section-head">
        <h2>Cores</h2>
      </div>
      <div className="palettes" role="group" aria-label="Combinações prontas">
        {PALETTES.map((p) => (
          <button
            key={p.name}
            type="button"
            className="palette"
            title={p.name}
            onClick={() => {
              const { name: _name, ...colors } = p;
              onChange({ ...colors, transparentBackground: false });
            }}
          >
            <span
              className="palette-swatch"
              style={{
                background: p.background,
                '--fg': p.useGradient ? `linear-gradient(135deg, ${p.foreground}, ${p.gradientColor})` : p.foreground,
                '--corner': p.useCornerColor ? p.cornerColor : p.foreground,
              }}
            />
            <span className="palette-name">{p.name}</span>
          </button>
        ))}
      </div>

      <div className="color-grid">
        <ColorField label={style.useGradient ? 'Cor inicial' : 'Cor do código'} value={style.foreground} onChange={setColor('foreground')} />
        <ColorField label="Fundo" value={style.background} onChange={setColor('background')} disabled={style.transparentBackground} />
        {style.useGradient && <ColorField label="Cor final" value={style.gradientColor} onChange={setColor('gradientColor')} />}
        {style.useCornerColor && <ColorField label="Cor dos cantos" value={style.cornerColor} onChange={setColor('cornerColor')} />}
      </div>

      <div className="checks">
        <label className="check">
          <input type="checkbox" checked={style.useGradient} onChange={(e) => onChange({ useGradient: e.target.checked })} />
          Degradê
        </label>
        <label className="check">
          <input type="checkbox" checked={style.useCornerColor} onChange={(e) => onChange({ useCornerColor: e.target.checked })} />
          Cor diferente nos cantos
        </label>
        <label className="check">
          <input type="checkbox" checked={style.transparentBackground} onChange={(e) => onChange({ transparentBackground: e.target.checked })} />
          Fundo transparente
        </label>
      </div>

      {style.useGradient && (
        <Slider label="Ângulo do degradê" value={style.gradientAngle} min={0} max={360} step={15} onChange={(v) => onChange({ gradientAngle: v })} format={(v) => `${v}°`} />
      )}

      <details className="advanced">
        <summary>Avançado</summary>
        <div className="advanced-body">
          <div className="field">
            <label htmlFor="ecc">Correção de erros</label>
            <select
              id="ecc"
              value={hasLogo ? 'H' : style.errorCorrectionLevel}
              disabled={hasLogo}
              onChange={(e) => onChange({ errorCorrectionLevel: e.target.value })}
            >
              <option value="L">Baixa (7%): código mais simples</option>
              <option value="M">Média (15%): recomendado</option>
              <option value="Q">Alta (25%)</option>
              <option value="H">Máxima (30%)</option>
            </select>
            <p className="hint">
              {hasLogo
                ? 'Com logo, usamos sempre a correção máxima para o código continuar legível.'
                : 'Quanto maior, mais o código resiste a sujeira e danos, mas fica mais denso.'}
            </p>
          </div>
          <Slider label="Margem" value={style.margin} min={0} max={8} step={1} onChange={(v) => onChange({ margin: v })} format={(v) => `${v} módulos`} />
        </div>
      </details>
    </>
  );
}
