// Os args das 17 cenas da volta 2 do Aprendiz, conferidos contra o formato documentado no começo de cada
// aprendiz/pecas/<cena>.js (frente F1 da volta 2, 07/12/2026). Usado por scripts/aprendiz.teste.mjs.
// A volta 3 (frente F1 da volta 3, 08/12/2026) juntou aqui as regras das 8 cenas novas, escritas pelas frentes D5
// (frase-inteira, elos, efervescencia, limiar) e D6 (piscadela, conta-da-vaca, quase-comum, tabela-lentes).
// confereCena(nome, args, ctx) devolve a lista de problemas (texto); ctx = { fontes: Set, nos: Set, imagens: Set }
// com os ids de fonte e de imagem da unidade e os ids de nó do atlas. Não confere texto (isso é do gerador).
const s = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;
const num = v => typeof v === 'number' && isFinite(v);
const int = v => Number.isInteger(v);
const lista = v => Array.isArray(v) ? v : [];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export function confereCena(nome, a, ctx) {
  if (CENAS_D5.includes(nome)) return confereCenaD5(nome, a, ctx);
  if (CENAS_D6.includes(nome)) return confereCenaD6(nome, a, ctx);
  const P = [];
  const p = m => P.push(nome + ': ' + m);
  const F = (x, onde) => { if (!ctx.fontes.has(x)) p(onde + ': fonte ' + JSON.stringify(x) + ' não é fonte da unidade'); };
  const N = (x, onde) => { if (x != null && !ctx.nos.has(x)) p(onde + ': nó ' + x + ' não existe'); };
  const conta = (arr, min, max, onde) => { const n = lista(arr).length; if (n < min || n > max) p(onde + ': ' + n + ' (pede ' + min + ' a ' + max + ')'); };
  a = a || {};
  switch (nome) {
    case 'porta-fechada': {
      conta(a.tradicoes, 1, 6, 'tradicoes');
      lista(a.tradicoes).forEach((t, i) => {
        const q = 'tradicoes[' + i + ']';
        if (!s(t.id) || !s(t.nome)) p(q + ': id e nome'); N(t.no, q);
        conta(t.soleiras, 0, 2, q + '.soleiras');
        lista(t.soleiras).forEach((so, j) => { if (!['rua', 'patio'].includes(so.onde) || !s(so.rotulo) || !s(so.texto)) p(q + '.soleiras[' + j + ']: onde (rua|patio), rotulo e texto'); F(so.fonte, q + '.soleiras[' + j + ']'); });
        const ond = lista(t.soleiras).map(x => x.onde); if (ond.join() === 'patio,rua' || new Set(ond).size !== ond.length) p(q + ': soleiras em ordem, uma rua e um pátio');
        // guardado sem fonte = frase do próprio Aprendiz (ex.: "o fundamento não é descrito aqui"); com fonte, a fonte existe
        if (!t.guardado || !s(t.guardado.texto)) p(q + ': guardado.texto obrigatório'); else if (t.guardado.fonte != null) F(t.guardado.fonte, q + '.guardado');
        for (const k of ['motivo', 'de_dentro']) if (t[k] != null) { if (!s(t[k].texto)) p(q + '.' + k + ': texto'); F(t[k].fonte, q + '.' + k); }
      });
      break;
    }
    case 'regra-do-dia': {
      const tipos = a.tipos != null ? lista(a.tipos).map(t => t.id) : ['oracao', 'trabalho', 'estudo', 'refeicao', 'descanso', 'silencio'];
      if (a.tipos != null) { conta(a.tipos, 1, 6, 'tipos'); lista(a.tipos).forEach((t, i) => { if (!s(t.id) || !s(t.nome)) p('tipos[' + i + ']: id e nome'); }); }
      conta(a.dias, 1, 5, 'dias');
      lista(a.dias).forEach((d, i) => {
        const q = 'dias[' + i + ']';
        if (!s(d.id) || !s(d.nome)) p(q + ': id e nome'); N(d.no, q); F(d.fonte, q);
        if (!lista(d.blocos).length) p(q + ': blocos');
        const rel = lista(d.blocos).filter(b => b.de != null || b.ate != null), ord = lista(d.blocos).filter(b => b.ordem != null);
        if (rel.length && ord.length) p(q + ': mistura blocos de relógio e de ordem');
        lista(d.blocos).forEach((b, j) => {
          const qb = q + '.blocos[' + j + ']';
          if (!tipos.includes(b.tipo) || !s(b.rotulo)) p(qb + ': tipo conhecido e rotulo');
          if (b.ordem != null) { if (!int(b.ordem)) p(qb + ': ordem inteira'); }
          else if (!HHMM.test(b.de || '') || !HHMM.test(b.ate || '')) p(qb + ': de e ate em HH:MM');
        });
      });
      if (a.meu != null && typeof a.meu !== 'boolean') p('meu é true ou false');
      break;
    }
    case 'livro-viaja': {
      conta(a.obras, 1, 5, 'obras');
      lista(a.obras).forEach((o, i) => {
        const q = 'obras[' + i + ']';
        if (!s(o.obra)) p(q + ': obra'); N(o.no, q); F(o.fonte, q);
        conta(o.paradas, 2, 7, q + '.paradas');
        let ult = -Infinity;
        lista(o.paradas).forEach((pa, j) => {
          const qp = q + '.paradas[' + j + ']';
          if (!s(pa.lingua) || !['grega', 'siriaca', 'arabe', 'hebraica', 'latina', 'outra'].includes(pa.escrita) || !s(pa.lugar)) p(qp + ': lingua, escrita conhecida e lugar');
          if ((pa.lat != null || pa.lon != null) && !(num(pa.lat) && num(pa.lon))) p(qp + ': lat e lon juntos');
          if (pa.ano != null) { if (!int(pa.ano)) p(qp + ': ano inteiro'); else { if (pa.ano < ult) p(qp + ': fora de ordem'); ult = pa.ano; } }
        });
      });
      break;
    }
    case 'buda-muda': {
      conta(a.paradas, 2, 8, 'paradas');
      lista(a.paradas).forEach((pa, i) => {
        const q = 'paradas[' + i + ']';
        if (!s(pa.id) || !s(pa.lugar) || !s(pa.o_que_mudou)) p(q + ': id, lugar e o_que_mudou'); N(pa.no, q); F(pa.fonte, q);
        if (pa.forma === 'sinais') { if (!lista(pa.sinais).length || !lista(pa.sinais).every(x => ['pegadas', 'roda', 'arvore', 'trono'].includes(x))) p(q + ': sinais em pegadas, roda, arvore, trono'); }
        else if (pa.forma === 'figura') {
          if (pa.img != null && !ctx.imagens.has(pa.img)) p(q + ': img ' + pa.img + ' não é imagem da unidade');
          if (pa.img != null) { conta(pa.olhe, 1, 4, q + '.olhe'); lista(pa.olhe).forEach((o, j) => { if (!(num(o.x) && o.x >= 0 && o.x <= 1 && num(o.y) && o.y >= 0 && o.y <= 1 && s(o.titulo) && s(o.texto))) p(q + '.olhe[' + j + ']: x, y de 0 a 1, titulo e texto'); }); }
        } else p(q + ': forma sinais ou figura');
      });
      lista(a.nomes).forEach((n, i) => { if (!s(n.figura) || !lista(n.formas).length) p('nomes[' + i + ']: figura e formas'); lista(n.formas).forEach((f, j) => { if (!s(f.lingua) || !s(f.nome)) p('nomes[' + i + '].formas[' + j + ']: lingua e nome'); F(f.fonte, 'nomes[' + i + '].formas[' + j + ']'); }); });
      break;
    }
    case 'tres-respostas': {
      conta(a.casos, 1, 4, 'casos');
      lista(a.casos).forEach((c, i) => {
        const q = 'casos[' + i + ']';
        if (!s(c.id) || !s(c.pergunta)) p(q + ': id e pergunta');
        conta(c.respostas, 2, 5, q + '.respostas');
        let validas = 0;
        lista(c.respostas).forEach((r, j) => {
          const qr = q + '.respostas[' + j + ']';
          if (!s(r.escola)) p(qr + ': escola'); N(r.no, qr);
          if (r.cala === true) { if (r.fonte != null) F(r.fonte, qr); }
          else { if (!s(r.diz) || !s(r.onde)) p(qr + ': diz e onde (ou cala: true)'); F(r.fonte, qr); validas++; }
        });
        if (validas < 2) p(q + ': menos de duas cartas que falam');
      });
      break;
    }
    case 'o-que-depende': {
      if (!lista(a.exemplos).length && !a.manual && !lista(a.vozes).length) p('sem exemplos, manual e vozes');
      if (lista(a.exemplos).length > 8) p('exemplos: até 8');
      if (a.manual) { if (!s(a.manual.onde) || !lista(a.manual.meu).length || !lista(a.manual.nao_meu).length) p('manual: onde, meu e nao_meu'); F(a.manual.fonte, 'manual'); }
      conta(a.vozes || [], 0, 5, 'vozes');
      lista(a.vozes).forEach((v, i) => {
        const q = 'vozes[' + i + ']';
        if (!s(v.nome) || !s(v.condicao)) p(q + ': nome e condicao'); N(v.no, q); F(v.fonte, q);
        lista(v.sobre).forEach((x, j) => { if (!s(x.item) || !s(x.diz) || !s(x.onde)) p(q + '.sobre[' + j + ']: item, diz e onde'); F(x.fonte, q + '.sobre[' + j + ']'); });
      });
      break;
    }
    case 'seita-a-imperio': {
      if (!int(a.de) || !int(a.ate) || !(a.de < a.ate)) p('de < ate');
      if (a.ano != null && !(int(a.ano) && a.ano >= a.de && a.ano <= a.ate)) p('ano dentro da régua');
      conta(a.lugares, 3, 30, 'lugares');
      lista(a.lugares).forEach((l, i) => { const q = 'lugares[' + i + ']'; if (!s(l.nome) || !num(l.lat) || !num(l.lon) || !int(l.desde)) p(q + ': nome, lat, lon e desde'); else if (l.desde < a.de || l.desde > a.ate) p(q + ': desde fora da régua'); F(l.fonte, q); });
      conta(a.marcos || [], 0, 12, 'marcos');
      lista(a.marcos).forEach((m, i) => { const q = 'marcos[' + i + ']'; if (!int(m.ano) || !s(m.titulo) || !s(m.texto)) p(q + ': ano, titulo e texto'); F(m.fonte, q); });
      conta(a.fases || [], 0, 5, 'fases');
      lista(a.fases).forEach((f, i) => { if (!int(f.de) || !int(f.ate) || !s(f.nome)) p('fases[' + i + ']: de, ate e nome'); });
      lista(a.estimativas).forEach((e, i) => { if (!s(e.valor) || !s(e.de_quem)) p('estimativas[' + i + ']: valor e de_quem'); F(e.fonte, 'estimativas[' + i + ']'); });
      break;
    }
    case 'pedra-e-barro': {
      const FORM = { esquerda: ['arco-redondo', 'ogiva', 'arcobotante', 'vitral'], direita: ['caravana', 'mesquita-barro', 'manuscrito', 'griot', 'ouro'] };
      for (const lado of ['esquerda', 'direita']) {
        const L = a[lado] || {};
        conta(L.etapas, 2, 6, lado + '.etapas');
        lista(L.etapas).forEach((e, i) => { const q = lado + '.etapas[' + i + ']'; if (!int(e.ano) || !FORM[lado].includes(e.forma) || !s(e.titulo)) p(q + ': ano, forma conhecida e titulo'); N(e.no, q); F(e.fonte, q); if (int(a.de) && int(a.ate) && int(e.ano) && (e.ano < a.de || e.ano > a.ate)) p(q + ': ano fora da régua'); });
      }
      break;
    }
    case 'prensa': {
      if (a.cidades != null) { conta(a.cidades, 2, 60, 'cidades'); lista(a.cidades).forEach((c, i) => { const q = 'cidades[' + i + ']'; if (!s(c.nome) || !num(c.lat) || !num(c.lon) || !int(c.ano)) p(q + ': nome, lat, lon e ano'); F(c.fonte, q); }); }
      conta(a.marcos || [], 0, 12, 'marcos');
      lista(a.marcos).forEach((m, i) => { const q = 'marcos[' + i + ']'; if (!int(m.ano) || !s(m.titulo) || !s(m.texto)) p(q + ': ano, titulo e texto'); F(m.fonte, q); });
      lista(a.numeros).forEach((n, i) => { if (!s(n.rotulo) || !s(String(n.valor == null ? '' : n.valor))) p('numeros[' + i + ']: rotulo e valor'); F(n.fonte, 'numeros[' + i + ']'); });
      if (a.frase != null && (!s(a.frase) || a.frase.length > 40)) p('frase de até 40 letras');
      break;
    }
    case 'troca-1492': {
      conta(a.itens, 4, 20, 'itens');
      lista(a.itens).forEach((it, i) => { const q = 'itens[' + i + ']'; if (!s(it.nome) || !['planta', 'animal', 'doenca', 'tecnica', 'palavra'].includes(it.tipo) || !['oeste', 'leste', 'disputa'].includes(it.de)) p(q + ': nome, tipo e de conhecidos'); if (it.de === 'disputa' && !s(it.nota)) p(q + ': disputa pede nota'); F(it.fonte, q); });
      break;
    }
    case 'lampioes': {
      conta(a.luzes, 3, 9, 'luzes');
      const ids = new Set(lista(a.luzes).map(l => l.id));
      lista(a.luzes).forEach((l, i) => { const q = 'luzes[' + i + ']'; if (!s(l.id) || !s(l.nome) || !s(l.ideia)) p(q + ': id, nome e ideia'); N(l.no, q); F(l.fonte, q); if (l.sombra) { if (!s(l.sombra.texto)) p(q + '.sombra: texto'); F(l.sombra.fonte, q + '.sombra'); } if (l.responde_a != null && (!ids.has(l.responde_a) || l.responde_a === l.id)) p(q + ': responde_a ' + l.responde_a + ' não é outra luz'); });
      const cobra = lista(a.luzes).filter(l => l.responde_a).length; if (cobra < 2) p('pelo menos duas luzes de quem cobrou a conta (responde_a): ' + cobra);
      break;
    }
    case 'claro-escuro': {
      const ids = lista(a.modos).map(m => m.id);
      const luz = ids.includes('igual') && ids.includes('teatro');
      lista(a.modos).forEach((m, i) => { if (!['igual', 'teatro'].includes(m.id) || !s(m.titulo) || !s(m.texto)) p('modos[' + i + ']: id igual|teatro, titulo e texto'); });
      if (a.fonte != null) F(a.fonte, 'fonte');
      const TR = ['frontao', 'colunas', 'volutas', 'parede-curva', 'torres-redondas', 'pedra-sabao', 'madeira-dourada', 'portada-esculpida'];
      conta(a.viagem, luz ? 0 : 2, 5, 'viagem');
      lista(a.viagem).forEach((v, i) => { const q = 'viagem[' + i + ']'; if (!s(v.lugar) || !s(v.o_que_mudou)) p(q + ': lugar e o_que_mudou'); if (v.forma != null && !['pedra-reta', 'pedra-curva'].includes(v.forma)) p(q + ': forma'); if (!lista(v.tracos).every(t => TR.includes(t))) p(q + ': tracos fora da lista'); N(v.no, q); F(v.fonte, q); });
      break;
    }
    case 'devorar': {
      conta(a.de_fora, 2, 6, 'de_fora'); conta(a.de_dentro, 2, 6, 'de_dentro'); conta(a.pratos, 1, 8, 'pratos');
      const fo = new Set(lista(a.de_fora).map(x => x.id)), de = new Set(lista(a.de_dentro).map(x => x.id));
      for (const k of ['de_fora', 'de_dentro']) lista(a[k]).forEach((x, i) => { if (!s(x.id) || !s(x.nome)) p(k + '[' + i + ']: id e nome'); });
      lista(a.pratos).forEach((x, i) => { const q = 'pratos[' + i + ']'; if (!fo.has(x.fora) || !de.has(x.dentro)) p(q + ': fora e dentro que existem'); if (!x.virou || !s(x.virou.obra)) p(q + ': virou.obra'); else if (x.virou.link != null && !/^https:\/\//.test(x.virou.link)) p(q + ': link só https'); F(x.fonte, q); });
      break;
    }
    case 'tres-roupas': {
      conta(a.paradas, 2, 6, 'paradas');
      lista(a.paradas).forEach((x, i) => { const q = 'paradas[' + i + ']'; if (!s(x.lugar) || !['casa', 'salao', 'gabinete', 'centro', 'livraria', 'hospital'].includes(x.roupa) || !(s(x.chamavam_de) || s(x.fazia_se))) p(q + ': lugar, roupa conhecida e chamavam_de ou fazia_se'); N(x.no, q); F(x.fonte, q); });
      if (a.comparar) { if (!s(a.comparar.la) || !s(a.comparar.aqui)) p('comparar: la e aqui'); lista(a.comparar.linhas).forEach((l, i) => { if (!s(l.pergunta) || !s(l.la) || !s(l.aqui)) p('comparar.linhas[' + i + ']: pergunta, la e aqui'); F(l.fonte, 'comparar.linhas[' + i + ']'); }); }
      lista(a.numeros).forEach((n, i) => { if (!s(n.rotulo) || !s(String(n.valor == null ? '' : n.valor))) p('numeros[' + i + ']: rotulo e valor'); F(n.fonte, 'numeros[' + i + ']'); });
      break;
    }
    case 'fazer-nacao': {
      conta(a.nacoes, 1, 4, 'nacoes');
      lista(a.nacoes).forEach((n, i) => {
        const q = 'nacoes[' + i + ']'; if (!s(n.id) || !s(n.nome)) p(q + ': id e nome'); N(n.no, q);
        const vistos = new Set();
        lista(n.itens).forEach((it, j) => { const qi = q + '.itens[' + j + ']'; if (!['lingua', 'livro', 'heroi', 'hino', 'bandeira', 'paisagem', 'data'].includes(it.tipo) || !s(it.titulo)) p(qi + ': tipo conhecido e titulo'); if (vistos.has(it.tipo)) p(qi + ': tipo repetido ' + it.tipo); vistos.add(it.tipo); if (it.ano != null && !int(it.ano)) p(qi + ': ano inteiro'); F(it.fonte, qi); });
        if (!lista(n.itens).length) p(q + ': sem itens');
      });
      break;
    }
    case 'exilios': {
      if (!int(a.de) || !int(a.ate) || !(a.de < a.ate)) p('de < ate');
      conta(a.pessoas, 2, 10, 'pessoas');
      lista(a.pessoas).forEach((x, i) => {
        const q = 'pessoas[' + i + ']'; if (!s(x.nome)) p(q + ': nome'); N(x.no, q); F(x.fonte, q);
        conta(x.paradas, 2, 7, q + '.paradas');
        let ult = -Infinity;
        lista(x.paradas).forEach((pa, j) => { const qp = q + '.paradas[' + j + ']'; if (!s(pa.lugar) || !num(pa.lat) || !num(pa.lon) || !int(pa.ano)) p(qp + ': lugar, lat, lon e ano'); else { if (pa.ano < ult) p(qp + ': fora de ordem'); ult = pa.ano; } });
        if (typeof x.chegou !== 'boolean' || typeof x.brasil !== 'boolean') p(q + ': chegou e brasil são true ou false');
        lista(x.escreveu).forEach((e, j) => { if (!s(e.obra)) p(q + '.escreveu[' + j + ']: obra'); });
      });
      if (a.nota_brasil) { if (!s(a.nota_brasil.texto)) p('nota_brasil: texto'); F(a.nota_brasil.fonte, 'nota_brasil'); }
      break;
    }
    case 'roda': {
      const pergs = a.perguntas != null ? lista(a.perguntas).map(x => x.id) : null;
      if (a.perguntas != null) { conta(a.perguntas, 2, 6, 'perguntas'); lista(a.perguntas).forEach((x, i) => { if (!s(x.id) || !s(x.texto)) p('perguntas[' + i + ']: id e texto'); }); }
      conta(a.vozes, 3, 10, 'vozes');
      lista(a.vozes).forEach((v, i) => {
        const q = 'vozes[' + i + ']'; if (!s(v.id) || !s(v.nome)) p(q + ': id e nome'); N(v.no, q);
        lista(v.raizes).forEach((r, j) => { if (!s(r.rotulo)) p(q + '.raizes[' + j + ']: rotulo'); N(r.no, q + '.raizes[' + j + ']'); });
        if (!lista(v.falas).length) p(q + ': sem falas');
        lista(v.falas).forEach((f, j) => { const qf = q + '.falas[' + j + ']'; if (!s(f.pergunta) || !s(f.texto) || !s(f.obra)) p(qf + ': pergunta, texto e obra'); if (pergs && !pergs.includes(f.pergunta)) p(qf + ': pergunta ' + f.pergunta + ' não está em perguntas'); F(f.fonte, qf); });
      });
      if (pergs) { const com = new Set(lista(a.vozes).flatMap(v => lista(v.falas).map(f => f.pergunta))); for (const id of pergs) if (!com.has(id)) p('pergunta ' + id + ' sem nenhuma fala'); }
      break;
    }
    default: break;
  }
  return P;
}
export const CENAS_V2 = ['porta-fechada', 'regra-do-dia', 'livro-viaja', 'buda-muda', 'tres-respostas', 'o-que-depende', 'seita-a-imperio', 'pedra-e-barro', 'prensa', 'troca-1492', 'claro-escuro', 'lampioes', 'fazer-nacao', 'devorar', 'tres-roupas', 'exilios', 'roda'];

// ---------- volta 3 ----------
const ID = /^[a-z0-9][a-z0-9-]*$/;
const CENAS_D5 = ['frase-inteira', 'elos', 'efervescencia', 'limiar'];
const CENAS_D6 = ['piscadela', 'conta-da-vaca', 'quase-comum', 'tabela-lentes'];
export const CENAS_V3 = CENAS_D5.concat(CENAS_D6);

// D5 (U28 a U31)
function confereCenaD5(nome, a, ctx) {
  const P = [];
  const p = m => P.push(nome + ': ' + m);
  const F = (x, onde) => { if (!ctx.fontes.has(x)) p(onde + ': fonte ' + JSON.stringify(x) + ' não é fonte da unidade'); };
  const N = (x, onde) => { if (x != null && !ctx.nos.has(x)) p(onde + ': nó ' + x + ' não existe'); };
  const conta = (arr, min, max, onde) => { const n = lista(arr).length; if (n < min || n > max) p(onde + ': ' + n + ' (pede ' + min + ' a ' + max + ')'); };
  a = a || {};
  if (a.titulo != null && !s(a.titulo)) p('titulo');
  switch (nome) {
    case 'frase-inteira': {
      // U28: o parágrafo de 1844, frase a frase, na tradução citada; a famosa nunca anda sozinha
      conta(a.frases, 3, 8, 'frases');
      const n = lista(a.frases).length;
      lista(a.frases).forEach((f, i) => {
        const q = 'frases[' + i + ']';
        if (!f || typeof f !== 'object' || !s(f.texto)) p(q + ': objeto com texto');
        else if (f.nota != null && !s(f.nota)) p(q + '.nota');
      });
      if (!Number.isInteger(a.famosa) || a.famosa < 0 || a.famosa >= n) p('famosa: índice de uma frase de "frases"');
      for (const k of ['obra', 'onde', 'tradutor']) if (!s(a[k])) p(k + ' obrigatório (obra, parte e ano, tradutor)');
      F(a.fonte, 'fonte');
      if (a.perguntas != null) { conta(a.perguntas, 1, 3, 'perguntas'); lista(a.perguntas).forEach((x, i) => { if (!s(x)) p('perguntas[' + i + ']'); }); }
      if (a.ordem != null) {
        const o = lista(a.ordem), esp = [...Array(n).keys()].filter(i => i !== a.famosa);
        if (o.length !== esp.length || new Set(o).size !== o.length || !o.every(i => esp.includes(i))) p('ordem: todas as frases menos a famosa, uma vez cada (índices de "frases")');
      }
      // a frase do ópio nunca sem o suspiro (regra da U28): se alguma frase tem "ópio", alguma tem "suspiro"
      const todas = lista(a.frases).map(f => (f && f.texto) || '').join(' ');
      if (/ópio/i.test(todas) && !/suspiro/i.test(todas)) p('frases: tem "ópio" e não tem "suspiro"');
      break;
    }
    case 'elos': {
      // U29: a corrente da doutrina ao escritório; cada junta é a objeção a um passo
      conta(a.elos, 4, 6, 'elos');
      const ids = [];
      lista(a.elos).forEach((e, i) => {
        const q = 'elos[' + i + ']';
        if (!s(e.id) || !ID.test(e.id) || ids.includes(e.id)) p(q + ': id único em [a-z0-9-]');
        ids.push(e.id);
        if (!s(e.titulo) || !s(e.texto)) p(q + ': titulo e texto');
        F(e.fonte, q);
      });
      conta(a.juntas, 1, 10, 'juntas');
      lista(a.juntas).forEach((j, i) => {
        const q = 'juntas[' + i + ']', e = lista(j.entre);
        const x = ids.indexOf(e[0]), y = ids.indexOf(e[1]);
        if (e.length !== 2 || x < 0 || y < 0 || Math.abs(x - y) !== 1) p(q + ': entre = dois ids de elos vizinhos');
        if (!s(j.objecao) || !s(j.de_quem)) p(q + ': objecao e de_quem');
        F(j.fonte, q);
      });
      if (a.fim != null && !s(a.fim)) p('fim');
      if (a.id != null && (!s(a.id) || !ID.test(a.id))) p('id em [a-z0-9-]');
      break;
    }
    case 'efervescencia': {
      // U30: os três momentos, cada um uma vez; "gente" só diz quantas figuras desenhar
      conta(a.estados, 3, 3, 'estados');
      const vistos = new Set();
      lista(a.estados).forEach((e, i) => {
        const q = 'estados[' + i + ']';
        if (!['disperso', 'junto', 'depois'].includes(e.id) || vistos.has(e.id)) p(q + ': id disperso, junto ou depois, cada um uma vez');
        vistos.add(e.id);
        if (!s(e.titulo) || !s(e.texto)) p(q + ': titulo e texto');
        F(e.fonte, q);
      });
      if (a.gente != null && (!Number.isInteger(a.gente) || a.gente < 20 || a.gente > 60)) p('gente: inteiro de 20 a 60');
      if (a.pergunta != null && !s(a.pergunta)) p('pergunta');
      break;
    }
    case 'limiar': {
      // U31: os dois polos de Otto (que não se anulam), as partes do lugar de Eliade e exemplos que só trocam rótulos
      const po = a.polos || {};
      for (const k of ['tremendum', 'fascinans']) if (!po[k] || !s(po[k].titulo) || !s(po[k].texto)) p('polos.' + k + ': titulo e texto');
      F(po.fonte, 'polos');
      conta(a.partes, 2, 4, 'partes');
      const ps = new Set();
      lista(a.partes).forEach((x, i) => {
        const q = 'partes[' + i + ']';
        if (!['fora', 'limiar', 'dentro', 'centro'].includes(x.id) || ps.has(x.id)) p(q + ': id fora, limiar, dentro ou centro, cada um uma vez');
        ps.add(x.id);
        if (!s(x.titulo) || !s(x.texto)) p(q + ': titulo e texto');
        F(x.fonte, q);
      });
      if (a.exemplos != null) {
        conta(a.exemplos, 1, 4, 'exemplos');
        const es = new Set();
        lista(a.exemplos).forEach((x, i) => {
          const q = 'exemplos[' + i + ']', r = x.rotulos || {};
          if (!s(x.id) || !ID.test(x.id) || es.has(x.id)) p(q + ': id único em [a-z0-9-]');
          es.add(x.id);
          if (!s(x.nome)) p(q + ': nome');
          if (!s(r.limiar) && !s(r.centro)) p(q + ': rotulos.limiar ou rotulos.centro');
          if ((r.limiar != null && !s(r.limiar)) || (r.centro != null && !s(r.centro))) p(q + ': rótulo vazio');
          N(x.no, q); F(x.fonte, q);
        });
      }
      break;
    }
    default: p('cena desconhecida');
  }
  return P;
}

// D6 (U32 a U34)
function confereCenaD6(nome, a, ctx) {
  const P = [];
  const p = m => P.push(nome + ': ' + m);
  const F = (x, onde) => { if (!ctx.fontes.has(x)) p(onde + ': fonte ' + JSON.stringify(x) + ' não é fonte da unidade'); };
  const N = (x, onde) => { if (x != null && !ctx.nos.has(x)) p(onde + ': nó ' + x + ' não existe'); };
  const conta = (arr, min, max, onde) => { const n = lista(arr).length; if (n < min || n > max) p(onde + ': ' + n + ' (pede ' + min + ' a ' + max + ')'); };
  a = a || {};
  switch (nome) {
    case 'piscadela': {
      if (a.titulo != null && !s(a.titulo)) p('titulo');
      if (a.fino != null && !s(a.fino)) p('fino');
      if (a.camadas != null) { conta(a.camadas, 1, 4, 'camadas'); lista(a.camadas).forEach((c, i) => { if (!s(c)) p('camadas[' + i + ']'); }); }
      F(a.fonte, 'fonte');
      conta(a.leituras, 3, 5, 'leituras');
      const ids = new Set();
      lista(a.leituras).forEach((l, i) => {
        const q = 'leituras[' + i + ']';
        if (!s(l.id) || !ID.test(l.id) || ids.has(l.id)) p(q + ': id único em [a-z0-9-]'); ids.add(l.id);
        if (!s(l.nome) || !s(l.texto)) p(q + ': nome e texto');
        conta(l.contexto, 1, 4, q + '.contexto'); lista(l.contexto).forEach((c, j) => { if (!s(c)) p(q + '.contexto[' + j + ']'); });
        if (a.camadas != null && lista(l.contexto).length > lista(a.camadas).length) p(q + ': mais contexto que camadas');
        if (l.fonte != null) F(l.fonte, q);
      });
      if (a.depois != null) {
        if (!s(a.depois.gesto)) p('depois.gesto');
        conta(a.depois.leituras, 2, 6, 'depois.leituras');
        lista(a.depois.leituras).forEach((x, i) => { const q = 'depois.leituras[' + i + ']'; if (!s(x.onde) || !s(x.quer_dizer)) p(q + ': onde e quer_dizer'); F(x.fonte, q); });
      }
      break;
    }
    case 'conta-da-vaca': {
      if (a.titulo != null && !s(a.titulo)) p('titulo');
      const anos = lista(a.anos);
      conta(anos, 0, 2, 'anos');
      const idsAno = new Set();
      anos.forEach((y, i) => { const q = 'anos[' + i + ']'; if (!['chuva', 'seca'].includes(y.id) || idsAno.has(y.id)) p(q + ': id chuva ou seca, sem repetir'); idsAno.add(y.id); if (!s(y.titulo) || !s(y.texto)) p(q + ': titulo e texto'); F(y.fonte, q); });
      const item = (x, q) => {
        if (!s(x.rotulo) || !s(x.texto)) p(q + ': rotulo e texto'); F(x.fonte, q);
        if (x.valor != null && (!num(x.valor) || !s(x.unidade))) p(q + ': valor é número e pede unidade');
        if (x.unidade != null && x.valor == null) p(q + ': unidade sem valor');
        if (x.por_ano != null) Object.keys(x.por_ano).forEach(k => { if (!idsAno.has(k) || !s(x.por_ano[k])) p(q + '.por_ano.' + k + ': ano que existe em anos, com texto'); });
      };
      conta(a.viva, 1, 6, 'viva'); lista(a.viva).forEach((x, i) => item(x, 'viva[' + i + ']'));
      conta(a.morta, 1, 4, 'morta'); lista(a.morta).forEach((x, i) => item(x, 'morta[' + i + ']'));
      for (const k of ['fora_da_conta', 'critica']) {
        const x = a[k];
        if (x == null) { if (k === 'fora_da_conta') p('fora_da_conta obrigatório'); continue; }
        if (!s(x.texto) || !s(x.de_quem)) p(k + ': texto e de_quem'); F(x.fonte, k);
      }
      break;
    }
    case 'quase-comum': {
      if (a.titulo != null && !s(a.titulo)) p('titulo');
      F(a.fonte, 'fonte');
      const fx = a.faixas || {};
      for (const k of ['zero', 'uma', 'muitas']) if (!s(fx[k])) p('faixas.' + k);
      if (fx.duas != null && !s(fx.duas)) p('faixas.duas');
      conta(a.tipos, 1, 6, 'tipos');
      const tipos = {};
      lista(a.tipos).forEach((t, i) => {
        const q = 'tipos[' + i + ']';
        if (!s(t.id) || !ID.test(t.id) || tipos[t.id]) p(q + ': id único'); if (!s(t.nome)) p(q + ': nome');
        conta(t.regras, 1, 6, q + '.regras');
        const rs = new Set(); lista(t.regras).forEach((r, j) => { if (!s(r.id) || !ID.test(r.id) || rs.has(r.id) || !s(r.texto)) p(q + '.regras[' + j + ']: id único e texto'); rs.add(r.id); });
        tipos[t.id] = rs;
      });
      if (a.exemplos != null) conta(a.exemplos, 0, 6, 'exemplos');
      lista(a.exemplos).forEach((e, i) => {
        const q = 'exemplos[' + i + ']';
        if (!s(e.id) || !s(e.nome) || !s(e.texto)) p(q + ': id, nome e texto');
        if (!tipos[e.tipo]) p(q + ': tipo ' + e.tipo + ' não existe');
        else lista(e.quebra).forEach(r => { if (!tipos[e.tipo].has(r)) p(q + ': regra ' + r + ' não é do tipo ' + e.tipo); });
        N(e.no, q); F(e.fonte, q);
      });
      break;
    }
    case 'tabela-lentes': {
      if (a.titulo != null && !s(a.titulo)) p('titulo');
      if (a.id !== 'tabela') p('id "tabela"');
      if (a.abre != null && !['marx', 'weber', 'durkheim', 'otto-eliade', 'geertz', 'harris', 'boyer'].includes(a.abre)) p('abre: id de teoria');
      break;
    }
    default: p('cena desconhecida');
  }
  return P;
}
