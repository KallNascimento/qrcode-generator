import { useId } from 'react';

function Field({ label, hint, children }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export default function ContentForm({ type, values, onChange }) {
  const bind = (key) => ({
    value: values[key],
    onChange: (e) => onChange({ [key]: e.target.value }),
  });

  switch (type) {
    case 'link':
      return (
        <Field label="Endereço" hint="Se faltar o https://, a gente adiciona para você.">
          {(id) => (
            <input id={id} type="url" inputMode="url" autoComplete="url" placeholder="exemplo.com.br/cardapio" autoFocus {...bind('url')} />
          )}
        </Field>
      );
    case 'text':
      return (
        <Field label="Texto" hint={`${values.text.length} caracteres`}>
          {(id) => <textarea id={id} rows={4} placeholder="Qualquer texto que você queira compartilhar" {...bind('text')} />}
        </Field>
      );
    case 'wifi':
      return (
        <div className="field-grid">
          <Field label="Nome da rede (SSID)">
            {(id) => <input id={id} type="text" autoComplete="off" placeholder="MinhaCasa_5G" {...bind('ssid')} />}
          </Field>
          <Field label="Segurança">
            {(id) => (
              <select id={id} {...bind('security')}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Sem senha</option>
              </select>
            )}
          </Field>
          {values.security !== 'nopass' && (
            <Field label="Senha" hint="A senha fica só no seu navegador e não é salva.">
              {(id) => <input id={id} type="text" autoComplete="off" spellCheck={false} {...bind('password')} />}
            </Field>
          )}
          <label className="check">
            <input type="checkbox" checked={values.hidden} onChange={(e) => onChange({ hidden: e.target.checked })} />
            Rede oculta
          </label>
        </div>
      );
    case 'whatsapp':
      return (
        <div className="field-grid">
          <Field label="Número com DDI e DDD" hint="Ex.: 55 11 91234-5678">
            {(id) => <input id={id} type="tel" inputMode="tel" autoComplete="tel" placeholder="55 11 91234-5678" {...bind('phone')} />}
          </Field>
          <Field label="Mensagem inicial (opcional)">
            {(id) => <textarea id={id} rows={3} placeholder="Olá! Vi seu QR Code e…" {...bind('message')} />}
          </Field>
        </div>
      );
    case 'email':
      return (
        <div className="field-grid">
          <Field label="Para">
            {(id) => <input id={id} type="email" inputMode="email" autoComplete="email" placeholder="contato@empresa.com" {...bind('to')} />}
          </Field>
          <Field label="Assunto (opcional)">{(id) => <input id={id} type="text" {...bind('subject')} />}</Field>
          <Field label="Mensagem (opcional)">{(id) => <textarea id={id} rows={3} {...bind('body')} />}</Field>
        </div>
      );
    default:
      return null;
  }
}
