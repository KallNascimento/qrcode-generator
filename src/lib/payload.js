/** Turns the form values of each content type into the text encoded in the QR code. */

// Wi-Fi QR syntax requires escaping of \ ; , : and "
const escapeWifi = (value) => value.replace(/([\\;,:"])/g, '\\$1');

export const CONTENT_TYPES = [
  { id: 'link', label: 'Link' },
  { id: 'text', label: 'Texto' },
  { id: 'wifi', label: 'Wi‑Fi' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'E-mail' },
];

export const EMPTY_CONTENT = {
  link: { url: '' },
  text: { text: '' },
  wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
  whatsapp: { phone: '', message: '' },
  email: { to: '', subject: '', body: '' },
};

export function buildPayload(type, values) {
  switch (type) {
    case 'link': {
      const url = values.url.trim();
      if (!url) return '';
      // Bare domains like "example.com" become tappable links on phones.
      return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
    }
    case 'text':
      return values.text;
    case 'wifi': {
      if (!values.ssid) return '';
      const security = values.security === 'nopass' ? 'nopass' : values.security;
      const password = security === 'nopass' ? '' : `P:${escapeWifi(values.password)};`;
      return `WIFI:T:${security};S:${escapeWifi(values.ssid)};${password}${values.hidden ? 'H:true;' : ''};`;
    }
    case 'whatsapp': {
      const phone = values.phone.replace(/\D/g, '');
      if (!phone) return '';
      const msg = values.message.trim();
      return `https://wa.me/${phone}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
    }
    case 'email': {
      const to = values.to.trim();
      if (!to) return '';
      const params = new URLSearchParams();
      if (values.subject) params.set('subject', values.subject);
      if (values.body) params.set('body', values.body);
      const query = params.toString().replace(/\+/g, '%20');
      return `mailto:${to}${query ? `?${query}` : ''}`;
    }
    default:
      return '';
  }
}
