// Apps com endereço próprio saídos deste repositório: na raiz do endereço, abre a página do app.
// Whatch (whatch.madeinbr.app e os endereços de teste) → /telas; Inv (inv.madeinbr.app) → /inv;
// Estudos (estudos.madeinbr.app) → /estudos (estante particular: a página é só a porta, o conteúdo é cifrado).
// Egito (egito.madeinbr.app) → /egito (estudo público, de hoje para trás).
// Aprendiz (aprendiz.madeinbr.app) → /aprendiz (trilha e atlas de estudos; troca também o manifesto, que no endereço próprio começa em "/").
// A regra de reescrita do vercel.json não basta: na raiz, o index.html do mochilão vence. Aqui roda antes dos arquivos.
// O HTML sai com o título, a descrição e a imagem do app já no código, para a prévia do link (WhatsApp, iMessage),
// que não roda o JavaScript da página. Nos outros endereços (mochilao.madeinbr.app), não faz nada.
export const config = { matcher: ['/'] };

const APPS = [
  {
    re: /^(whatch|whattowatch)/, path: '/telas', interno: 'x-whatch-interno',
    titulo: 'Whatch · filmes e séries do seu jeito',
    desc: 'Diga do que você gosta (ou cole o que a sua IA já sabe) e o Whatch monta a sua lista de filmes e séries, com onde assistir no Brasil.',
    icone: '/whatch/icone.svg', apple: '/whatch/icone-180.png', og: '/whatch/icone-512.png'
  },
  {
    re: /^inv(\.|-|$)/, path: '/inv', interno: 'x-inv-interno',
    titulo: 'Inv · indicadores e ações',
    desc: 'IPCA, Selic, CDI e as maiores empresas de cada bolsa, com metas, projeções e gráficos para escolher o que ver.',
    icone: '/inv/icone.svg', apple: '/inv/icone-180.png', og: '/inv/icone-512.png'
  },
  {
    re: /^estudos(\.|-|$)/, path: '/estudos', interno: 'x-estudos-interno',
    titulo: 'Estudos',
    desc: 'Estante particular.',
    icone: '/estudos/icone.svg', apple: '/estudos/icone-180.png', og: '/estudos/icone-512.png',
    // cabeçalhos a mais na resposta: fora dos buscadores, sem poder ser embutida em outro site, sem mandar o endereço adiante
    cab: { 'x-robots-tag': 'noindex, nofollow', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' }
  },
  {
    re: /^egito(\.|-|$)/, path: '/egito', interno: 'x-egito-interno',
    titulo: 'Egito, de hoje para trás',
    desc: 'O Egito lido como se escava: de 2026 até antes de existir o Nilo, camada por camada, com fotos, mapas e fontes.',
    icone: '/egito/icone.svg', apple: '/egito/icone-180.png', og: '/egito/og.jpg',
    cab: { 'x-robots-tag': 'noindex' }
  },
  {
    re: /^aprendiz(\.|-|$)/, path: '/aprendiz', interno: 'x-aprendiz-interno',
    titulo: 'Aprendiz',
    desc: 'Filosofia, fé, arte, história e línguas no mesmo mapa: uma trilha para seguir e um atlas para brincar.',
    icone: '/aprendiz/icone.svg', apple: '/aprendiz/icone-180.png', og: '/aprendiz/og.jpg',
    manifest: '/aprendiz/manifest-app.webmanifest',
    // a mesma política do <meta> de aprendiz.html, mais a que impede embutir (frame-ancestors só vale no cabeçalho)
    cab: {
      'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY',
      'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'"
    }
  }
];

export default async function middleware(request) {
  const url = new URL(request.url);
  const A = APPS.find(a => a.re.test(url.hostname));
  if (!A) return new Response(null, { headers: { 'x-middleware-next': '1' } });
  const app = new URL(A.path, url.origin);
  try {
    // o cabeçalho pula o redirecionamento da página para / (senão a busca voltava para cá, em laço)
    const r = await fetch(app, { headers: { accept: 'text/html', [A.interno]: '1' }, redirect: 'manual' });
    if (!r.ok) throw new Error(String(r.status));
    const img = url.origin + A.og;
    const meta = `<meta property="og:title" content="${A.titulo}"><meta property="og:description" content="${A.desc}"><meta property="og:image" content="${img}">` +
      `<meta property="og:type" content="website"><meta property="og:url" content="${url.origin}/"><meta name="twitter:card" content="summary">` +
      `<meta name="description" content="${A.desc}">`;
    const html = (await r.text())
      .replace(/<meta name="description"[^>]*>/, '')
      .replace(/<title>[^<]*<\/title>/, `<title>${A.titulo}</title>${meta}`)
      .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/svg+xml" href="${A.icone}">`)
      .replace(/<link rel="apple-touch-icon" href="[^"]*">/, `<link rel="apple-touch-icon" href="${A.apple}">`)
      .replace(/<link rel="manifest" href="[^"]*">/, m => A.manifest ? `<link rel="manifest" href="${A.manifest}">` : m);
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', ...(A.cab || {}) } });
  } catch {
    // se a busca falhar, o app abre do mesmo jeito (sem a prévia certa)
    return new Response(null, { headers: { 'x-middleware-rewrite': app.toString() } });
  }
}
