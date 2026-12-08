// Os args das quatro peças genéricas do verbete (volta 4 do Aprendiz, frente D, 08/12/2026), conferidos contra o
// contrato do verbete (rascunho/aprendiz-v4/CONTRATO.md, seção 3.8) e contra o formato documentado no começo de cada
// aprendiz/pecas/<peça>.js. No padrão de scripts/aprendiz-cenas.mjs: não confere texto (isso é do gerador) nem a regra
// de molde (isso é do conferidor do verbete, scripts/aprendiz-verbete.mjs); confere forma, contagem e referências.
//
// conferePecaV4(nome, args, ctx) devolve a lista de problemas (texto). ctx (todos opcionais; o que faltar não é
// conferido):
//   nos:        Set com os ids de ponto do atlas
//   afirmacoes: Map id -> afirmação do verbete ({ tipo, ... })
//   blocos:     Map id -> { t, secao } com os blocos do verbete (t = tipo do bloco, secao = id da seção)
//   imagens:    Set com os ids de imagem que o verbete pode usar
//   conexoes:   Map id -> conexão ({ base, de, para, ... }) ou Set com os ids
//   secao:      id da seção em que o bloco da peça está (cinco-cenas aponta só blocos da mesma seção)
// ctxDoVerbete(verbete, { nos, imagens, conexoes }) monta o ctx a partir de um verbete.
const s = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;
const int = v => Number.isInteger(v);
const lista = v => Array.isArray(v) ? v : [];
const obj = v => v != null && typeof v === 'object' && !Array.isArray(v);

export const PECAS_V4 = ['cinco-cenas', 'quem-e-quem', 'uma-linha-por-povo', 'linha-do-episodio'];
export const CONTATOS = ['provado', 'leitura', 'nao-se-sabe'];

export function ctxDoVerbete(v, extra = {}) {
  const afirmacoes = new Map(), blocos = new Map();
  for (const a of lista(v && v.afirmacoes)) if (a && a.id) afirmacoes.set(a.id, a);
  for (const sec of lista(v && v.secoes)) for (const b of lista(sec && sec.blocos)) if (b && b.id) blocos.set(b.id, { t: b.t, secao: sec.id });
  return { afirmacoes, blocos, nos: extra.nos, imagens: extra.imagens, conexoes: extra.conexoes };
}

export function conferePecaV4(nome, a, ctx = {}) {
  const P = [];
  const p = m => P.push(nome + ': ' + m);
  const has = (c, x) => !c || (c instanceof Map ? c.has(x) : c.has(x));
  const N = (x, onde) => { if (x == null) return; if (!s(x)) p(onde + ': no é id de ponto'); else if (!has(ctx.nos, x)) p(onde + ': ponto ' + x + ' não existe'); };
  const AF = (x, onde) => {
    if (!s(x)) { p(onde + ': afirma é id de afirmação'); return null; }
    if (ctx.afirmacoes && !ctx.afirmacoes.has(x)) { p(onde + ': afirmação ' + x + ' não existe no verbete'); return null; }
    return ctx.afirmacoes ? ctx.afirmacoes.get(x) : null;
  };
  const conta = (arr, min, max, onde) => { const n = lista(arr).length; if (!Array.isArray(arr) || n < min || n > max) p(onde + ': ' + n + ' (pede ' + min + ' a ' + max + ')'); };
  if (!obj(a)) { p('args é objeto'); return P; }
  switch (nome) {
    case 'cinco-cenas': {
      // exatamente 5, na ordem da história; cada uma aponta um bloco de texto da seção cinco-cenas
      conta(a.cenas, 5, 5, 'cenas');
      const vistos = new Set();
      lista(a.cenas).forEach((c, i) => {
        const q = 'cenas[' + i + ']';
        if (!obj(c)) { p(q + ': objeto { bloco, titulo, img? }'); return; }
        if (!s(c.titulo)) p(q + ': titulo'); else if (c.titulo.trim().length > 40) p(q + ': titulo com até 40 letras (' + c.titulo.trim().length + ')');
        if (!s(c.bloco)) p(q + ': bloco');
        else {
          if (vistos.has(c.bloco)) p(q + ': o bloco ' + c.bloco + ' já é de outra cena'); vistos.add(c.bloco);
          if (ctx.blocos) {
            const b = ctx.blocos.get(c.bloco);
            if (!b) p(q + ': bloco ' + c.bloco + ' não existe no verbete');
            else {
              if (b.t !== 'texto') p(q + ': o bloco ' + c.bloco + ' é de texto');
              if (ctx.secao && b.secao !== ctx.secao) p(q + ': o bloco ' + c.bloco + ' é da seção ' + b.secao + ', não da seção da peça (' + ctx.secao + ')');
            }
          }
        }
        if (c.img != null && (!s(c.img) || !has(ctx.imagens, c.img))) p(q + ': img ' + c.img + ' não é imagem do verbete');
        for (const k of Object.keys(c)) if (!['bloco', 'titulo', 'img'].includes(k)) p(q + ': campo desconhecido ' + k);
      });
      break;
    }
    case 'quem-e-quem': {
      conta(a.pessoas, 2, 16, 'pessoas');
      const nomes = new Set();
      lista(a.pessoas).forEach((g, i) => {
        const q = 'pessoas[' + i + ']';
        if (!obj(g)) { p(q + ': objeto { nome, linha, outros_nomes?, no?, afirma? }'); return; }
        if (!s(g.nome)) p(q + ': nome'); else { if (nomes.has(g.nome.trim())) p(q + ': ' + g.nome + ' aparece duas vezes'); nomes.add(g.nome.trim()); }
        if (!s(g.linha)) p(q + ': linha'); else if (g.linha.trim().length > 140) p(q + ': linha com até 140 letras (' + g.linha.trim().length + ')');
        if (g.outros_nomes != null && (!Array.isArray(g.outros_nomes) || !g.outros_nomes.every(x => s(x)))) p(q + ': outros_nomes é lista de textos');
        N(g.no, q);
        if (g.afirma != null) AF(g.afirma, q);
        for (const k of Object.keys(g)) if (!['nome', 'outros_nomes', 'linha', 'no', 'afirma'].includes(k)) p(q + ': campo desconhecido ' + k);
      });
      break;
    }
    case 'uma-linha-por-povo': {
      if (!s(a.pergunta)) p('pergunta obrigatória');
      conta(a.linhas, 2, 12, 'linhas');
      lista(a.linhas).forEach((l, i) => {
        const q = 'linhas[' + i + ']';
        if (!obj(l)) { p(q + ': objeto { povo, afirma, contato, no?, parecido?, diferente?, conexao? }'); return; }
        if (!s(l.povo)) p(q + ': povo');
        N(l.no, q);
        // cada linha começa pela voz de dentro: o que o povo diz de si é uma afirmação do tipo tradicao
        const x = AF(l.afirma, q);
        if (x && x.tipo !== 'tradicao') p(q + ': a afirmação ' + l.afirma + ' é do tipo ' + x.tipo + '; a linha começa pela voz de dentro (tradicao)');
        for (const k of ['parecido', 'diferente']) if (l[k] != null && !s(l[k])) p(q + '.' + k + ': texto');
        if (!CONTATOS.includes(l.contato)) p(q + ': contato é provado, leitura ou nao-se-sabe');
        if (l.contato === 'provado') {
          // contato provado aponta a conexão documentada
          if (!s(l.conexao)) p(q + ': contato provado aponta a conexão documentada (conexao)');
          else if (ctx.conexoes) {
            if (!has(ctx.conexoes, l.conexao)) p(q + ': conexão ' + l.conexao + ' não existe');
            else if (ctx.conexoes instanceof Map) { const c = ctx.conexoes.get(l.conexao); if (c && c.base && c.base !== 'documentada') p(q + ': contato provado pede uma conexão documentada (' + l.conexao + ' é ' + c.base + ')'); }
          }
        } else if (l.conexao != null) {
          if (!s(l.conexao) || !has(ctx.conexoes, l.conexao)) p(q + ': conexão ' + l.conexao + ' não existe');
        }
        for (const k of Object.keys(l)) if (!['povo', 'no', 'afirma', 'parecido', 'diferente', 'contato', 'conexao'].includes(k)) p(q + ': campo desconhecido ' + k);
      });
      break;
    }
    case 'linha-do-episodio': {
      if (!int(a.de) || !int(a.ate)) p('de e ate são anos inteiros (com sinal: -44 é 44 a.C.)');
      else if (a.de > a.ate) p('de (' + a.de + ') depois de ate (' + a.ate + ')');
      conta(a.marcos, 3, 12, 'marcos');
      let ant = -Infinity;
      lista(a.marcos).forEach((m, i) => {
        const q = 'marcos[' + i + ']';
        if (!obj(m)) { p(q + ': objeto { ano, titulo, data?, afirma?, no? }'); return; }
        if (!int(m.ano)) p(q + ': ano inteiro');
        else {
          if (m.ano < ant) p(q + ': fora de ordem (' + m.ano + ' antes de ' + ant + ')'); ant = m.ano;
          if (int(a.de) && int(a.ate) && (m.ano < a.de || m.ano > a.ate)) p(q + ': ano ' + m.ano + ' fora de de..ate');
        }
        if (!s(m.titulo)) p(q + ': titulo'); else if (m.titulo.trim().length > 60) p(q + ': titulo com até 60 letras (' + m.titulo.trim().length + ')');
        if (m.data != null && !s(m.data)) p(q + ': data é texto');
        if (m.afirma != null) AF(m.afirma, q);
        N(m.no, q);
        for (const k of Object.keys(m)) if (!['ano', 'data', 'titulo', 'afirma', 'no'].includes(k)) p(q + ': campo desconhecido ' + k);
      });
      if (a.lados != null) {
        if (!Array.isArray(a.lados)) p('lados é lista');
        lista(a.lados).forEach((l, i) => {
          const q = 'lados[' + i + ']';
          if (!obj(l) || !s(l.titulo)) { p(q + ': { titulo, afirma: [ids] }'); return; }
          if (!Array.isArray(l.afirma) || !l.afirma.length) p(q + ': afirma é lista não vazia de ids');
          else l.afirma.forEach((x, j) => AF(x, q + '.afirma[' + j + ']'));
        });
      }
      break;
    }
    default:
      p('não é uma das peças do verbete (' + PECAS_V4.join(', ') + ')');
  }
  return P;
}
