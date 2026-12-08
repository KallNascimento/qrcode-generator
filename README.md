# Gerador de QR Code

Gerador de QR Code gratuito que roda inteiro no navegador. Nenhum dado é enviado para servidor.

**Recursos**

- Conteúdo: link, texto, Wi‑Fi, WhatsApp e e-mail
- Estilos dos módulos (quadrado, fluido, pontos, folha) e dos cantos (moldura e centro)
- Cores, degradê, cor separada para os cantos e fundo transparente
- Logo no centro (PNG, JPG, WEBP ou SVG), com tamanho ajustável e limpeza do fundo
- Correção de erros e margem configuráveis (com logo, a correção fica sempre no máximo)
- Download em PNG (512, 1024 ou 2048 px) e SVG, e cópia da imagem para a área de transferência
- Avisos de contraste e legibilidade
- As preferências de estilo ficam salvas no navegador

## Desenvolvimento

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev       # servidor de desenvolvimento
npm test          # testes unitários (Vitest)
npm run build     # build de produção em dist/
npm run deploy    # publica dist/ no GitHub Pages
```

Feito com React 19, Vite e a biblioteca [`qrcode`](https://github.com/soldair/node-qrcode). A renderização estilizada (SVG) é própria e fica em `src/lib/renderQr.js`.
