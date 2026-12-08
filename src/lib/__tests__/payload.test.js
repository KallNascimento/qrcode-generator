import { describe, expect, it } from 'vitest';
import { buildPayload } from '../payload.js';
import { contrastRatio, renderQrSvg } from '../renderQr.js';

describe('buildPayload', () => {
  it('adds https:// to bare domains and keeps existing schemes', () => {
    expect(buildPayload('link', { url: ' example.com ' })).toBe('https://example.com');
    expect(buildPayload('link', { url: 'http://a.b' })).toBe('http://a.b');
    expect(buildPayload('link', { url: '' })).toBe('');
  });

  it('builds and escapes Wi-Fi payloads', () => {
    expect(buildPayload('wifi', { ssid: 'Casa;1', password: 'a:b"c', security: 'WPA', hidden: false })).toBe(
      String.raw`WIFI:T:WPA;S:Casa\;1;P:a\:b\"c;;`,
    );
    expect(buildPayload('wifi', { ssid: 'Aberta', password: 'x', security: 'nopass', hidden: true })).toBe(
      'WIFI:T:nopass;S:Aberta;H:true;;',
    );
  });

  it('builds WhatsApp and e-mail links', () => {
    expect(buildPayload('whatsapp', { phone: '+55 (11) 91234-5678', message: 'Oi tudo bem?' })).toBe(
      'https://wa.me/5511912345678?text=Oi%20tudo%20bem%3F',
    );
    expect(buildPayload('email', { to: 'a@b.com', subject: 'Olá mundo', body: '' })).toBe(
      'mailto:a@b.com?subject=Ol%C3%A1%20mundo',
    );
  });
});

describe('renderQrSvg', () => {
  const styles = ['square', 'rounded', 'dots', 'classy'];
  it.each(styles)('renders %s modules into a valid SVG', (moduleStyle) => {
    const { svg, size } = renderQrSvg('https://example.com', { moduleStyle, margin: 2 });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain(`viewBox="0 0 ${size + 4} ${size + 4}"`);
    expect(svg).not.toMatch(/NaN|undefined/);
  });

  it('escapes attribute values coming from user input', () => {
    const { svg } = renderQrSvg('x', { logo: { src: 'data:image/png;base64,"><script>', width: 1, height: 1 } });
    expect(svg).not.toContain('<script>');
  });

  it('throws when the content does not fit', () => {
    expect(() => renderQrSvg('a'.repeat(5000), { errorCorrectionLevel: 'H' })).toThrow();
  });

  it('computes WCAG contrast', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
  });
});
