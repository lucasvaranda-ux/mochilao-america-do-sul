# Aprendiz: contrato de encaixe entre as frentes

Escrito pela frente A em 06/12/2026. Vale para B (casca, trilha, unidade, guarda), C (atlas e brincar), D (cenas e peças), E1, E2 e E3 (pesquisa) e F (conferência e entrega). O esquema dos dados (seções 9 e 10) está **congelado**: mudança só pela frente F. Regras da casa: JS puro, um IIFE por arquivo, try/catch por bloco e por item de lista, pt-BR, texto na página só por `textContent`, frases curtas, sem travessão, "no computador, web é web".

## 1. Quem escreve o quê

| Arquivo | Frente |
|---|---|
| `aprendiz/aprendiz.css` (tokens, base, utilidades) | A (só F mexe depois) |
| `aprendiz/css/b.css`, `aprendiz/css/c.css`, `aprendiz/css/d.css` | B, C, D (uma por frente; a casca carrega as três depois de `aprendiz.css`) |
| `aprendiz/css/d2.css`, `d3.css`, `d4.css` (volta 2) | D2, D3, D4 (as cenas da volta 2; a casca, o banco de prova e o service worker carregam os três depois de `d.css`) |
| `aprendiz/base.js` | A (só F mexe depois) |
| `aprendiz.html`, `aprendiz/app.js`, `guarda.js`, `revisao.js`, `modos/trilha.js`, `unidade.js`, `casa.js`, `revisar.js`, `caderno.js`, `sobre.js` | B |
| `modos/atlas.js`, `modos/brincar.js`, `pecas/mapa-mundo.js`, `pecas/linha-local.js`, `pecas/rede.js`, **`pecas/regua.js`** | C |
| as 9 cenas e as genéricas `lentes`, `dois-lados`, `arvore`, `passo-a-passo` em `aprendiz/pecas/`, e `pecas/teste.html` | D |
| `fonte/u/<id>.json`, `fonte/conexoes/<id>.json`, `fonte/midias/<id>.json`, `aprendiz/img/<id>-640.webp` e `-1280.webp` | E1, E2, E3 (cada uma só os ids do seu grupo; os nós que abriram foram juntados em `nos.json` pela F) |
| `fonte/nos.json` (depois da A), `fonte/conexoes/fortes.json`, `fonte/conexoes/fios.json`, `aprendiz/sw.js`, ícones, manifesto, `middleware.js`, `vercel.json`, `scripts/aprendiz-filmes.mjs`, o resto do teste | F |
| `fonte/base.json`, `fonte/trilha.json`, `scripts/aprendiz-atlas.mjs`, `scripts/aprendiz-mapa.mjs`, `mapa/mundo.json` | A (só F mexe depois) |
| volta 4: `app.js`, `base.js`, `guarda.js`, `modos/caderno.js`, `revisar.js`, `trilha.js`, `casa.js`, `brincar.js` (a entrada livre), `css/b4.css` | B da expansão (seção 13.9) |
| volta 4: `modos/ponto.js` (novo), `modos/atlas.js`, `css/c4.css` | C da expansão (seção 13.10) |
| volta 4: `pecas/cinco-cenas.js`, `quem-e-quem.js`, `uma-linha-por-povo.js`, `linha-do-episodio.js`, `css/d7.css`, `pecas/teste/banco5.js`, `scripts/aprendiz-cenas-v4.mjs` | D da expansão (seção 13.11) |
| volta 4: `aprendiz/sw.js` (v4), `scripts/aprendiz.pw.mjs` (seção K) | F da expansão (seções 13.12 e 13.13) |
| `aprendiz/dados/` | **ninguém à mão**: sai de `node scripts/aprendiz-atlas.mjs` |

A unidade de exemplo (`u00-exemplo`, com `pecas/exemplo.js` e as imagens `img/i-u00-*`) serviu de modelo enquanto a pesquisa não chegava e saiu antes da publicação (frente F, 06/12/2026). O campo `exemplo` e o `?exemplo=1` continuam aceitos, para uma unidade de prova futura.

## 2. Como rodar

```bash
node scripts/aprendiz-atlas.mjs            # valida fonte/ e gera dados/ (não grava se houver erro)
node scripts/aprendiz-atlas.mjs --conferir # só diz se dados/ está em dia
node scripts/aprendiz.teste.mjs            # o teste (sem rede); unidade planejada e falta de conteúdo só avisam
node scripts/aprendiz.teste.mjs --estrito  # para a entrega (F): os avisos viram falha
python3 -m http.server 8000                # e abrir http://localhost:8000/aprendiz.html
```

Toda frente roda o gerador depois de mexer em `fonte/` e o teste antes de dizer que terminou.

## 3. Nomes globais (`window.APRENDIZ`, de `aprendiz/base.js`)

`base.js` vem antes de tudo na casca e não desenha nada. Tudo o que ele publica:

| Nome | O que é |
|---|---|
| `APRENDIZ.raiz` | `'/aprendiz/'` (os arquivos do app; vale em aprendiz.madeinbr.app e em mochilao.madeinbr.app/aprendiz) |
| `APRENDIZ.util` (= `U`) | utilidades, abaixo |
| `APRENDIZ.dados(nome)` | Promise do JSON. Nomes: `'atlas'`, `'conexoes'`, `'midias'`, `'busca'`, `'filmes-onde'`, `'mundo'`, `'lentes'` (volta 3), `'u/<id>'`. Fica na memória; se falhar, sai da memória (o próximo pedido tenta de novo). O erro traz `e.status` (404, 500...). Quem chama mostra "Tentar de novo". |
| `APRENDIZ.peca(nome, fn)` | registra uma peça |
| `APRENDIZ.carregaPeca(nome)` | Promise; carrega `aprendiz/pecas/<nome>.js` se ainda não registrada |
| `APRENDIZ.montaPeca(el, nome, args, ctx)` | carrega e monta; nunca lança; se der erro ou a peça deixar `el` vazio, `el` ganha `.vazia` (some) |
| `APRENDIZ.vigiaPeca(el, nome, args, ctx)` | igual, mas só quando `el` chega perto da tela |
| `APRENDIZ.modo(nome, def)` | registra um modo (seção 5) |
| `APRENDIZ.carregaModo(nome)` | Promise; carrega `aprendiz/modos/<nome>.js` se preciso |
| `APRENDIZ.carregaScript(src)` | injeta `<script src>` do próprio site uma vez (a CSP só aceita `'self'`) |
| `APRENDIZ.foco` | `{ no, unidade, anos: [a, b] ou null, dominios: [] }`; `null`/vazio = sem filtro. **Só leitura**: para mudar, `focar`. |
| `APRENDIZ.focar(parte, origem)` | muda só os campos passados, limpa e, se algo mudou, emite `aprendiz:foco`. Devolve `true` se mudou. |
| `APRENDIZ.limpaFoco(f)`, `noRecorte(inicio, fim, foco?)`, `domLigado(dominio, foco?)` | ajudas do foco |
| `APRENDIZ.ir(rota)` | navega: `'atlas?v=mapa'`, `'#/u/u05-caverna'` ou `{ modo, partes, q }`. Emite `aprendiz:ir` (cancelável); se ninguém cancelar, troca o `#`. |
| `APRENDIZ.lerRota(hash?)`, `montaRota(r, foco?)`, `focoDaConsulta(q)` | ler e escrever o `#` (seção 4) |
| `APRENDIZ.emite(nome, detalhe, cancelavel)` | dispara um evento no `window` |

Utilidades (`U`): `h(tag, attrs, ...filhos)` e `s(tag, attrs, ...filhos)` (HTML e SVG; `attrs.text` põe texto; `attrs.style` é objeto, aplicado por `setProperty`; `on<evento>` liga função), `limpa(el)`, `link(texto, url)` (só https), `urlOk`, `idOk`, `ytOk`, `int`, `dec`, `compacto`, `ano(n)` ("428 a.C."), `atras(n)`, `anosAtras(n)`, `xTempo(ano, escala?)` (0 = mais antigo, 1 = agora; a mesma conta do robô), `anoDeX(x)`, `eraDe(ano, eras)`, `hoje()` ("AAAA-MM-DD" local), `projeta(lat, lon, mundo.proj?)` (Equal Earth, no viewBox de `mundo.json`), `norm(texto)` (minúsculas sem acento), `sorteio(semente)` (função de 0 a 1, reproduzível), `glifo(dominioOuGlifo, titulo?)` (`<svg class="glifo">`), `cor(el, 'acento')`, `reduz` (movimento reduzido), `aoVer(el, fn, {uma, margem})`, `aoMedir(el, fn)` (largura real, com ResizeObserver), `tabela(titulo, colunas, linhas)` ("Ver os números"), `fonte(texto, url)`, `botoes(opcoes, valor, aoMudar, rotulo)`, `escala`, `escalaLog`, `anuncia(texto)` (escreve em `#ao-vivo`), `HOJE` (2026), `ESCALA`, `PROJ`.

`APRENDIZ.guarda` (de `guarda.js`, frente B) é o único que mexe no `localStorage` (`aprendiz_v1` e `aprendiz_notas_v1`). As outras frentes usam só isto, sempre dentro de try/catch e conferindo se existe:

- `APRENDIZ.guarda.ui(chave)` / `ui(chave, valor)`: preferência de tela (ex.: `ui('atlas')` = `'tres'|'tempo'|'mapa'|'fios'`).
- `APRENDIZ.guarda.resposta(chave)` / `resposta(chave, texto)`: texto da pessoa. Chaves: `"<unidade>.<id do bloco>"` nas unidades; `"brincar.<algo>"` no Brincar.
- `APRENDIZ.guarda.fiosMeus()` (lista `{id, de, para, texto, em}`) e `fioMeu({de, para, texto})`.
- `APRENDIZ.guarda.feitas()` (objeto `{<unidade>: {sessoes: [...], em}}`).
- Depois de gravar, emite `aprendiz:guarda` com `{ o_que }`.

## 4. Rotas (`#`) e foco

Forma: `#/<modo>[/<parte>...][?chave=valor&...]`. O `#` vence o que está guardado.

| Rota | Modo (arquivo) | Consulta |
|---|---|---|
| `#/trilha` (padrão) | `trilha` (B) | |
| `#/atlas` | `atlas` (C) | `v=tres|tempo|mapa|fios` (sem `v`: no computador `tres`, no celular o último usado), `fio=<id de fio pronto>` |
| `#/u/<unidade>[/<sessão>]` | `unidade` (B) | |
| `#/brincar` | `brincar` (C) | `j=acaso|dois|ano|surpresa|linha|lente|advogado`, `a=`, `b=` (nós), `ano=`, `s=` (semente); no `lente`, `m=sete|seis` e `f=1` (fácil); no `advogado`, `p=<unidade>.<debate>` ou `v=lentes&p=<caso>.<teoria>.<teoria>` |
| `#/casa`, `#/revisar`, `#/caderno`, `#/sobre` | `casa`, `revisar`, `caderno`, `sobre` (B) | `casa`: `item=<id>`; `caderno`: `s=notas|respostas|viagens|lentes|fios|progresso|guardar` |

O foco vai na mesma consulta, em qualquer modo: `no=<id>`, `u=<id>`, `anos=<a>..<b>` (anos com sinal), `dom=<id>,<id>`. `lerRota` devolve `{ modo, partes, q, foco }`; `montaRota({modo, partes, q}, foco)` escreve.

Quem cuida do `#` é o `app.js` (B): ouve `hashchange`, chama `APRENDIZ.focar(rota.foco, 'rota')` e troca o modo; ouve `aprendiz:foco` e reescreve o `#` com `history.replaceState` (sem entrar no histórico); abrir uma unidade entra no histórico (`#/u/...`) e o Voltar fecha. C e D nunca escrevem no `#`: chamam `APRENDIZ.focar(...)` para mudar o foco e `APRENDIZ.ir(...)` para mudar de tela.

## 5. Eventos (no `window`)

| Evento | Quem emite | `detail` |
|---|---|---|
| `aprendiz:foco` | `APRENDIZ.focar` | `{ foco, antes, origem }` (`origem`: `'rota'`, `'regua'`, `'tempo'`, `'mapa'`, `'fios'`, `'brincar'`, `'unidade'`...) |
| `aprendiz:ir` | `APRENDIZ.ir` | `{ rota }` (cancelável: o `app.js` pode cancelar e navegar do jeito dele) |
| `aprendiz:modo` | `app.js` (B), depois de trocar de modo | `{ modo, antes }` |
| `aprendiz:tema` | `app.js` (B), ao trocar o tema ou o sistema mudar | `{ tema: 'claro' | 'escuro' }` (peças em SVG com `var(--...)` não precisam ouvir; quem desenha em canvas relê as cores) |
| `aprendiz:dados` | `app.js` (B), quando o `atlas.json` chega | `{ atlas }` |
| `aprendiz:guarda` | `guarda.js` (B) | `{ o_que }` |
| `aprendiz:modo-registrado` | `APRENDIZ.modo` | `{ modo }` |
| `aprendiz:acende` | `modos/trilha.js` (volta 2, F2), ao passar o ponteiro ou o foco numa unidade da Trilha | `{ unidade }` (id, ou `null` ao sair). A régua acende o trecho dessa unidade sem mudar o foco nem o `#`; sem ele, acende a `foco.unidade` (a unidade aberta). |

## 6. Elementos da casca (B cria; C e D usam)

| id | O que é |
|---|---|
| `#topo` | cabeçalho: nome, destinos (no computador), busca, tema, "guardar sem internet" |
| `#busca` | o campo de busca (B; usa `dados('busca')`) |
| `#conteudo` | `<main>`: dentro dele, um `<section id="modo-<nome>" class="modo" data-modo="<nome>">` por modo, criado pelo `app.js` na primeira visita |
| `#painel` | `<aside>` da unidade aberta ao lado, no computador (B) |
| `#regua` | a régua do tempo global: fixa embaixo, na largura inteira, no computador; recolhida no celular. B cria o `<div id="regua">` vazio e monta nele a peça `regua` (C) ao abrir o app: `APRENDIZ.montaPeca(document.getElementById('regua'), 'regua', {}, { atlas })` |
| `#barra` | a barra de baixo no celular (B) |
| `#ao-vivo` | região `aria-live="polite"` (`U.anuncia`) |

`<html>` ganha `data-theme="light"|"dark"` só quando a pessoa força um tema, e a classe `ja-dados` quando o atlas chega (o que depende de dados fica `visibility:hidden` até lá).

## 7. Como um modo se registra

```js
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  APRENDIZ.modo('atlas', {
    montar: function (el, ctx) { /* primeira vez: desenha dentro de el */ },
    atualizar: function (el, ctx) { /* rota ou foco mudou com o modo aberto (opcional) */ },
    desmontar: function (el) { /* saiu do modo: pare animações e observadores (opcional) */ }
  });
})();
```

`ctx = { atlas, rota: { modo, partes, q }, foco: APRENDIZ.foco }`. O `app.js` carrega o arquivo com `carregaModo`, chama `montar` na primeira visita e `atualizar` nas outras (sem `atualizar`, ele chama `desmontar` e `montar` de novo). Ao sair, `desmontar` e a seção fica escondida (`hidden`), não apagada. O modo ouve `aprendiz:foco` sozinho se quiser reagir com a tela aberta. O nome registrado é o nome do arquivo (o teste confere).

## 8. Como uma peça recebe os args

```js
// args: { "nos": [ids de nó], "titulo": "texto curto" }   <- documentar os args aqui, no começo do arquivo (o teste confere)
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  APRENDIZ.peca('nome', function (el, dados, U, args) {
    // el    = contêiner vazio; desenha só dentro dele
    // dados = { atlas, unidade } (a unidade aberta, de dados/u/<id>.json; pode faltar fora de uma unidade)
    // U     = APRENDIZ.util
    // args  = o "args" do bloco {"t":"peca","peca":"nome","args":{...},"descricao":"..."}
    // pode devolver uma Promise (ex.: para carregar APRENDIZ.dados('mundo'))
  });
})();
```

Regras: só as variáveis de cor (`--fundo --s1 --s2 --tinta --tinta2 --linha --acento --acento2 --sobre-acento --era` e `--d-<domínio>`), sem biblioteca, sem rede de fora, texto por `textContent` (ou `U.h`/`U.s`), número só dos `args` ou do atlas (a cena não inventa número), `U.reduz` respeitado (com movimento reduzido a peça nasce no estado final e os controles viram botões de passo), "Ver os números" (`U.tabela`) ou a `descricao` do bloco como gêmeo em texto, redesenho por `U.aoMedir`. Se faltar dado, não desenha nada (a casca esconde). Estilo da peça vai em `css/d.css` (ou `c.css`), com classes que começam pelo nome da peça. `pecas/exemplo.js` é o modelo.

Convenção que o gerador confere dentro de qualquer `args`: chave `fonte` ou `fontes` = id(s) de `fontes` da unidade; `no` ou `nos` = id(s) de nó do atlas; `conexoes` = ids de conexão.

### Forma inicial dos args (D implementa, E preenche; D pode acrescentar campos opcionais e documenta a forma final no começo do arquivo)

| Peça | Unidade | args |
|---|---|---|
| `tocha` | U1 | `{ "legenda": texto, "fonte": id }` (a parede e o bicho são desenho nosso) |
| `boi-vira-a` | U2 | `{ "etapas": [{ "escrita": "protossinaítica", "quando_txt": "...", "sentido": "cabeça de boi" }], "letras": { "A": [nomes das etapas] }, "fonte": id }` (só formas com fonte) |
| `cinco-vozes` | U4 | `{ "de": -800, "ate": -200, "faixas": [{ "no": id, "nome": "o Buda", "inicio": -480, "fim": -400, "incerto": true }], "fonte": id }` |
| `caverna` | U5 | `{ "etapas": [{ "id": "sombras|fogo|subida|sol|volta", "texto": "...", "onde": "514a" }], "fonte": id }` |
| `tres-janelas` | U6 | `{ "modos": [{ "id": "icone|perspectiva|rolo", "titulo": "...", "texto": "..." }] }` |
| `palavra-viaja` | U7 | `{ "palavras": [{ "palavra": "noite", "paradas": [{ "forma": "nocte", "lingua": "latim", "lugar": "Roma", "lat": 0, "lon": 0, "quando_txt": "..." }], "fonte": id }] }` (só etimologia com fonte) |
| `correntes` | U8 | `{ "saidas": [{ "nome", "lat", "lon" }], "chegadas": [{ "nome", "lat", "lon" }], "numeros": [{ "rotulo", "valor", "fonte" }], "viajam": [{ "tipo": "palavra|ritmo|nome", "texto" }] }` |
| `tres-raizes` | U9 | `{ "raizes": [{ "id": "congo-angola|paris|mata", "nome", "trouxe": [textos], "fonte" }], "fios": [{ "de": "golfo do Benim|Roma", "trouxe": [textos], "fonte" }] }` |
| `potencia` | U10 | `{ "acontecimentos": [textos], "quadros": 12 }` |
| `lentes` | U9 e as de fé | `{ "ordem": [ids de lente] }` (opcional; lê `dados.unidade.lentes`) |
| `dois-lados` | U3 e outras | `{ "esquerda": { "titulo", "itens": [{ "rotulo", "texto" }] }, "direita": { ... }, "pontes": [textos], "fonte": id }` |
| `arvore` | U7 e outras | `{ "raiz": { "nome", "filhos": [{ "nome", "no"?, "filhos": [...] }] }, "fonte": id }` |
| `passo-a-passo` | várias | `{ "passos": [{ "titulo", "texto" }] }` (de 3 a 5) |
| `mapa-mundo` | várias (C) | `{ "nos": [ids], "conexoes": [ids com rota], "recorte": "mundo|mediterraneo|crescente|ganges|atlantico|brasil" }` |
| `linha-local` | várias (C) | `{ "nos": [ids], "de": ano, "ate": ano }` |
| `rede` | várias (C) | `{ "no": id, "passos": 1 }` |
| `regua` | casca (C) | `{}` (lê e muda `APRENDIZ.foco.anos`) |

### Cenas da volta 2 (07/12/2026)

As 17 cenas da volta 2 seguem as mesmas regras. A forma final dos args está no comentário do começo de cada `aprendiz/pecas/<cena>.js` e é conferida, nos args de verdade de cada unidade, por `scripts/aprendiz-cenas.mjs` (chamado pelo teste). Os exemplos de forma do banco de prova estão em `aprendiz/pecas/teste/banco2.js` (carregado antes de `banco.js`); com `?u=<unidade>`, o banco usa os args de verdade.

| Cena | Unidade | Frente | CSS | Cena | Unidade | Frente | CSS |
|---|---|---|---|---|---|---|---|
| `porta-fechada` | U11 | D2 | d2 | `troca-1492` | U20 | D3 | d3 |
| `regra-do-dia` | U12 | D2 | d2 | `claro-escuro` | U21 | D4 | d4 |
| `livro-viaja` | U13 | D2 | d2 | `lampioes` | U22 | D3 | d3 |
| `buda-muda` | U14 | D2 | d2 | `fazer-nacao` | U23 | D4 | d4 |
| `tres-respostas` | U15 | D2 | d2 | `devorar` | U24 | D4 | d4 |
| `o-que-depende` | U16 | D2 | d2 | `tres-roupas` | U25 | D4 | d4 |
| `seita-a-imperio` | U17 | D3 | d3 | `exilios` | U26 | D4 | d4 |
| `pedra-e-barro` | U18 | D3 | d3 | `roda` | U27 | D4 | d4 |
| `prensa` | U19 | D3 | d3 | | | | |

Item sem `fonte` não entra em nenhuma cena; o `guardado` da `porta-fechada` sem fonte é frase do próprio Aprendiz. Ao acrescentar uma cena: o nome em `base.json > cenas`, em `PECAS` do `sw.js` (com `VERSAO` nova), um exemplo marcado em `banco2.js` e a regra dos args em `scripts/aprendiz-cenas.mjs`.

### Volta 3 (08/12/2026)

O desenho inteiro está em `docs/aprendiz/desenho-volta3.md`; o que ele fixa e a casca usa:

- **Trilha** (`trilha.json`, volta `v3`): `teorias [{ id, nome, unidade, lente (uma das seis), no, pergunta, esconde [palavras] }]` (as sete, na ordem), `casos [{ id (terreiro|reforma|vaca|tanna), nome, no, onde, voz_de }]` e `fecho { unidade: "u34-boyer", volta_a: "u01-mao-na-parede", texto }`. A Trilha mostra "As sete lentes e os quatro casos" (recolhido, `ui('trilha_lentes')`) e o laço da U34 para a U1, na lista e depois dos cartões; a unidade do `fecho` mostra, na porta, a aposta que a pessoa fez na U1 (e o que disse depois dela) e, no fim da última sessão, o texto do fecho e o botão "Voltar à mão na parede".
- **Unidade**: campo `casos [{ caso, voz (afirmação "tradicao"), diz (afirmação "leitura"), origem (autor|herdeiro|aprendiz), nao_ve, nao_ve_de? }]` e, na U33, `vozes_antes`. Último jogo da última sessão: `{ "t": "jogo", "jogo": "escreva", "id": "jl", "texto": "O que esta lente vê, e o que ela não vê?" }`.
- **`dados/lentes.json`** (gerado por `aprendiz-atlas.mjs`; nome `'lentes'` em `APRENDIZ.dados`; em `DADOS_FIXOS` do `sw.js`): `{ v, versao, teorias (com o ano da âncora), casos, tabela: { <caso>: { <unidade>: { voz, diz ({texto, de_quem, certeza, ressalva}), origem, nao_ve, nao_ve_de? } } }, cartas: [{ unidade, lente, teoria|null, diz, quem, objecao, certeza, ressalva }] (as lentes de todas as unidades), posicoes: [{ unidade, debate, antes, midia, posicoes [2] }] (os debates de todas) }`. Nada aqui é texto novo.
- **Guarda** (chaves que já passam em `chaveOk`): `<unidade>.jl`; `u34-boyer.x-<caso>` (a oitava linha da tabela, "E você?") e `u34-boyer.x-volta`; `brincar.advogado.<unidade>.<debate>` e `brincar.advogado.<caso>.<teoria>` (o texto; a escolha do lado em `escolha`); `ui('troque')` = `[vistos, reconhecidos]`.
- **Cenas** (args no começo de cada arquivo, conferidos por `scripts/aprendiz-cenas.mjs`, exemplos em `pecas/teste/banco3.js`): `frase-inteira` (U28), `elos` (U29), `efervescencia` (U30), `limiar` (U31) em `css/d5.css`; `piscadela` (U32), `conta-da-vaca` (U33), `quase-comum` e `tabela-lentes` (U34) em `css/d6.css`. A casca da volta 3 (jl, Caderno › As lentes, os brinquedos, a Trilha, o fecho) está em `css/b3.css`. No computador (painel da unidade com 760 px ou mais), a sessão que tem a `tabela-lentes` ganha `.sessao-larga` na `.un-grade` (`PECA_LARGA` em `unidade.js`): ela usa a largura do painel, a margem desce para depois dela, o texto fica na medida de leitura e só o bloco da tabela (`bl-p-tabela-lentes`) usa a largura toda, para a tabela ser tabela também com a Trilha ao lado.
- **Testes de navegador**: `scripts/aprendiz-srv.mjs` (servidor local que imita a Vercel: `cleanUrls`, cabeçalhos, redirecionamentos e reescritas do `vercel.json`, e o `middleware.js` de verdade em `aprendiz.localhost`) e `scripts/aprendiz.pw.mjs` (Playwright, rede interceptada; capturas em `docs/aprendiz/capturas/v3/`).

## 9. Os dados gerados (`aprendiz/dados/`, leitura)

- **`atlas.json`**: `v, versao, hoje, escala, dominios, eras, continentes, regioes, perguntas, tracos, tipos_conexao, bases_conexao, lentes, graus, tipos_afirmacao, tipos_no, tipos_sessao, jogos, tipos_cartao, vozes, cenas, pecas_genericas`, `trilha: { voltas }`, `unidades: [resumo]` e `nos: [nó]`. Cada nó é o da fonte mais `era`, `continente`, `xy: [x, y]` (0 a 1; x = `U.xTempo(inicio)`, y = raia do domínio na ordem de `dominios`, com sub-raias), `unidades: [ids]` (as que tocam o nó) e `n_conexoes`. Cada resumo de unidade: `id, n, volta, titulo, curto, pergunta, resumo, dominio, dominios2, estado ("pronta" | "rascunho" | "planejada"), curta, exemplo, revisao_externa, ancora {no, lugar, ano, quando_txt, lat, lon}, era, nos, sessoes [{id, tipo, titulo, minutos}], minutos, tem {filmes, livros, videos, imagens, lentes, cenas, pecas, jogos, cartoes, afirmacoes, graus}, n_conexoes, versao`. Unidade sem arquivo aparece como `planejada`, com os dados de `trilha.json`. A de exemplo aparece com `exemplo: true` (a trilha não a lista; quem lista unidades esconde as de exemplo, a não ser com `?exemplo=1` no endereço).
- **`conexoes.json`**: `tipos, tracos, bases, conexoes: [conexão + grupo, era_de, era_para], fios: [fio + grupo]`.
- **`midias.json`**: `filmes, livros, videos, imagens`, cada item com `grupo` e `pedido_por: [unidades]`.
- **`busca.json`**: `itens: [{ k: "no"|"unidade"|"filme"|"livro"|"video"|"fio", id, t (título), s (linha de baixo), d (domínio, quando há), n (texto normalizado: compare com U.norm) }]`.
- **`u/<id>.json`**: a unidade inteira (seção 10) mais `versao`, `midias: {filmes, livros, videos, imagens}` (só as dela, resolvidas) e `conexoes` (as que tocam os nós dela).
- **`filmes-onde.json`** (F, depois): cartaz e onde assistir por `imdb`. Filme em `SEM_CARTAZ` de `scripts/aprendiz-filmes.mjs` (hoje, Dez Canoas) nunca ganha o cartaz do Whatch.
- **`lentes.json`** (volta 3): ver "Volta 3" na seção 8.
- **`../mapa/mundo.json`**: `proj {nome, largura, altura, k, cx, cy}`, `viewBox` ("0 0 1000 486.72"), `recorte {y0, y1}` (faixa útil, da latitude 84 à -58), `terra` (um caminho SVG), `rios: [{id, nome, d}]` (nilo, eufrates, tigre, indo, ganges, amarelo, yangtze, mekong, amazonas, sao_francisco, parana, orinoco, mississippi, niger, congo, zambeze, danubio, reno, volga). Ponto no mapa: `U.projeta(lat, lon, mundo.proj)`. Sem fronteiras e sem a Antártida.

## 10. A fonte (`aprendiz/fonte/`, congelada)

Ids sempre em `[a-z0-9-]`. Graus: `alta` (a fonte confirma; sem marca), `media` (conferido em parte; `ressalva` diz o que faltou), `baixa` (de memória; `ressalva` obrigatória). Datas `AAAA-MM-DD`. Endereços só `https://`. Texto sem travessão, sem `<`; as palavras "de memória" e "conferir" só dentro de `ressalva`.

**`base.json`**: dicionário (domínios com glifo, 8 eras contíguas, continentes, 21 regiões com continente, 10 perguntas, 15 tipos de conexão com `traco` e `sem_contato`, as 6 lentes na ordem fixa, rótulos de graus, tipos de afirmação, de nó, de sessão, jogos, tipos de cartão, vozes, nomes das cenas e das peças genéricas, `escala` do tempo).

**`nos.json`** (`{ v, sobre, nos: [...] }`, um nó por linha): `id, titulo, curto (até 24 letras), dominio, tipo (pessoa|tradicao|escola|periodo|obra|escrita|lingua|evento|lugar|rota|lente), inicio, fim (null = viva), quando_txt, lugar, regiao, lat, lon, resumo, perguntas [ids], unidade (a primeira da trilha que o toca, ou null), estado (aberto|esqueleto), fontes [{titulo, url, visto_em}], certeza, ressalva`, opcional `rota [[lat, lon]]`. Esqueleto: `certeza "baixa"`, `ressalva "De memória, sem fonte conferida."`, `fontes []`. Hoje os 240 são esqueleto.

**Abrir um nó (E)**: hoje se edita direto em `fonte/nos.json` (os remendos de `fonte/nos-abertos/` foram juntados lá pela F e a pasta saiu). Forma antiga do remendo, que o gerador ainda aceita: `fonte/nos-abertos/<grupo>.json` = `{ "v": 1, "nos": [{ "id": "platao", "estado": "aberto", "resumo": "...", "fontes": [...], "certeza": "media", "ressalva": "..." }] }`. Os campos do remendo substituem os do nó (o gerador aplica na hora; F junta em `nos.json` no fim). Nó que não existe: o remendo inteiro, com `"novo": true`. Um nó só pode ser remendado por um grupo.

**`trilha.json`**: `voltas [{id, n, titulo, pergunta, aberta, unidades [ids], previstas [títulos], nota?, jeitos? [{id, nome, texto, unidades [ids da própria volta]}]}]` (a volta 2 tem `nota`, a frase sobre a ordem de U13 a U17, e os oito `jeitos` de viajar, que a Trilha mostra na abertura da volta; o gerador confere) e `unidades [{id, n, volta, titulo, curto, pergunta, dominio, dominios2, ancora (id de nó), curta?}]`. A U1 está como `arte` (com `fe` em `dominios2`) porque a lente da tradição "não se aplica" a ela; U3, U8 e U9 são `fe` e seguem a regra das lentes.

**Unidade (`fonte/u/<id>.json`)**:

```
v: 1, id (= nome do arquivo, "u05-caverna"), n, volta, estado ("pronta" | "rascunho"), curta?, exemplo?,
titulo, curto, pergunta, resumo (uma frase), dominio, dominios2 [ids],
ancora { no, lugar, ano, quando_txt }, nos [ids], enquanto_isso [{ no, texto }] (2 ou mais de outro continente que a âncora),
revisao_externa: null | { pendente: true, texto: "Ainda não lida por alguém de terreiro." },
sessoes [{ id, tipo (porta|chao|ideia|casa|debate|mao|fios), titulo, minutos?, blocos [...] }],
afirmacoes [{ id, tipo (fato|leitura|tradicao|disputa), texto, fonte (id em fontes), certeza, ressalva, de_quem, conferido_em, lados? }],
lentes [{ id (das seis), diz, quem, objecao, fonte, certeza, ressalva }],
principios [{ id, texto, origem, objecao }],
debates [{ id, filme | livro, antes, depois [3 perguntas: de fato, de interpretação, para a vida], posicoes [2 × { titulo, argumento }], principio? }],
eixos { divino, morte, poder, beleza, palavra },
cartoes [{ id, tipo (pergunta|conexao|onde|principio|sua-resposta), ... }],
fontes [{ id, titulo, tipo (primaria|secundaria|museu|dados|imprensa|de-dentro), url?, autor?, ano?, visto_em }]
```

- `leitura`, `tradicao` e `disputa` pedem `de_quem`; `disputa` pede `lados: [{ texto, de_quem, fonte }]` (2 ou mais). `conferido_em` é obrigatório em `alta` e `media`.
- Blocos (`t`): `texto {id, titulo?, texto [parágrafos], afirma [ids], margem? {ao_mesmo_tempo [nós], fios [conexões]}}`, `foto {img}`, `olhe {img, pontos [{x, y (0 a 1), titulo, texto}]}`, `peca {peca, args, descricao, id?}`, `citacao {texto, obra, onde, autor?, tradutor?, fonte}`, `video {video}`, `filme {filme}`, `livro {livro}`, `aposta {id, pergunta, dica?}`, `jogo {id, jogo (aposta|imagine|escreva|cartas|desenhe), ...}` (aposta: `conexao` que tenha `aposta`; imagine: `texto` e `decisao`; cartas: `de`, `para` (nós) e `texto`; escreva e desenhe: `texto`), `lentes {ordem?}`, `debate {debate}`, `exercicio {id, titulo?, texto}`, `enquanto {nos?}`, `fios {conexoes?}` (sem lista: as que tocam os nós da unidade).
- Cartões: `pergunta {frente, verso, img?}`, `onde {frente, no}`, `conexao {conexao}`, `principio {principio}`, `sua-resposta {aposta, dias?}`.
- **Ids de cartão, aposta, jogo, exercício e bloco de texto nunca mudam depois de publicados** (o progresso da pessoa depende deles; mudar a pergunta = id novo).
- Fé (`dominio: "fe"`): 3 lentes ou mais, a primeira é `tradicao`, todas com `objecao`, e o `diz` da tradição com 80% ou mais do tamanho médio das outras; a U9 tem as seis; entre vídeos e livros da unidade, um `de_dentro` e um `de_fora`.
- Toda unidade: 3 conexões ou mais tocando os nós dela, uma entre domínios diferentes e uma entre eras diferentes.
- Mínimo de conteúdo (aviso; falha com `--estrito`): completa 5 a 7 sessões, 10 a 15 afirmações, 1 a 3 princípios, 2 filmes, 2 a 4 livros, 2 a 4 vídeos, 4 a 6 imagens, 1 cena própria, 1 peça genérica, 1 exercício, 6 a 10 cartões, 4 jogos; curta (U3) 1 ou 2 sessões, 3 afirmações, 1 filme, 1 livro, 1 vídeo, 2 imagens, 1 peça, 1 exercício.

**Conexão (`fonte/conexoes/<grupo>.json > conexoes`)**: `id ("c-..."), de, para (nós), tipo (os 15), tipos2? [tipos], base (documentada|leitura), dirigida, titulo, texto, aposta?, passa_por? [nós], rota? [[lat, lon]], fonte? {titulo, url}, certeza, ressalva, de_quem`. `documentada` pede `fonte`; `leitura` nunca é `alta`; `forma`, `mesma-pergunta` e `contemporaneos` documentadas precisam de "sem contato provado" no texto. Mesmo par com o mesmo tipo é duplicata. Grupo = id da unidade, ou `fortes`, ou `fios` (F).

**Fio pronto (`> fios`)**: `id ("fio-..."), titulo, pergunta, passos [{ no, ponte (menos no último), unidade? }]`.

**Mídias (`fonte/midias/<grupo>.json`)**, ids únicos no site todo, com prefixo:

- filme `f-`: `titulo, titulo_original, ano, direcao, minutos, imdb ("tt" + 7 ou 8 dígitos), telas_id, cena {de, ate (H:MM:SS), descricao, versao}, aviso, certeza, ressalva, conferido_em`.
- livro `l-`: `autor, titulo, titulo_original, lingua_original ("pt" dispensa tradutor), trecho, resumo_trecho, minutos, edicao {editora, tradutor, ano, isbn}, texto_livre {url, situacao}, voz, certeza, ressalva, conferido_em`.
- vídeo `v-`: `yt (11 caracteres), titulo (como o oEmbed devolveu), canal, lingua, legendas?, minutos, de, ate (segundos), por_que, observe, resumo, voz (de_dentro|de_fora|neutra), reservas [ids], certeza, ressalva, oembed_em`. Vídeo que não passa no oEmbed não entra.
- imagem `i-`: `arquivo (sem extensão: existem img/<arquivo>-640.webp e -1280.webp), largura, altura (da de 1280), alt, legenda, autor, obra_data, licenca (Domínio público, CC0, CC BY x.x, CC BY-SA x.x), licenca_url, origem (commons|met|aic|museu), pagina, museu?, objeto?, modificada, conferido_em`. Arquivo em `img/` sem ficha é falha (todo arquivo tem crédito).

## 11. Cores e tipografia

Tokens em `aprendiz.css`: tema claro "papel" e escuro "noite" (`:root`, `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])` e `:root[data-theme="dark"]`, os dois escuros iguais). Domínio: `--d-fe --d-filosofia --d-arte --d-historia --d-letras --d-terra --d-lente`; `data-dominio="<id>"` num bloco troca `--acento`. Era: `--e-<era>`; `data-era="<id>"` troca `--era`. As 7 cores foram trocadas em relação ao desenho da experiência (os pares vizinhos verde e azul-petróleo, rosa e ferrugem, ferrugem e verde falhavam no validador da skill dataviz): agora passam nos dois temas, na ordem dos domínios (claro: daltonismo ΔE 8,6 ou mais, visão normal 16,3; escuro: fé, história e lentes baixaram para a faixa de luminosidade do validador na entrega, e Terra e Lentes ficaram com daltonismo ΔE 7,1, aviso aceito porque o glifo vai sempre junto; visão normal 15,6 ou mais), com texto 4,5:1 sobre fundo, s1 e s2 e marca 3:1 sobre os oito tons de era. Todas juntas, par a par, não passam: glifo, rótulo e legenda são obrigatórios; cor nunca sozinha. Texto corrido fica em `--tinta`/`--tinta2`; a cor do domínio vai em glifo, borda, marca e selo. Fontes: `--serifa` (Fraunces) e `--sem` (Plus Jakarta Sans), carregadas pela casca (Google Fonts); sem rede, as do sistema. Utilidades prontas: `.bt`, `.bt.pri`, `.chip`, `.cartao`, `.glifo`, `.dom`, `.selo` (`.media`, `.baixa`, `.leitura`, `.pendente`), `.ressalva`, `.peca` (`.carregando`, `.vazia`), `.pc-tabela`, `.pc-fonte`, `.pc-botoes`, `.pc-desc`, `.erro-carga`, `.so-leitor`, `.pula`, `.leitura`, `.miolo`, `.num`, `.fraco`, `.pequeno`. Medidas: `--gut` 16px, `--topo` 56px, `--barra` 64px, `--regua` 72px, `--leitura` 68ch, `--toque` 44px.

## 12. O que o teste confere (parte da A) e o que falta (F)

Já confere: esquema e referências de toda a fonte, as regras de grau, tipo, fé, conexões e texto, `dados/` igual ao gerado, nada de `innerHTML`/`insertAdjacentHTML`/`document.write`/`eval` em `aprendiz/`, nenhum endereço de fora no código (só Google Fonts, `www.youtube-nocookie.com`, `www.youtube.com` para o link "Abrir no YouTube", `egito.madeinbr.app`), um IIFE por arquivo em base, modos e peças, cada peça e cada modo registrados com o nome do arquivo, peças com os args documentados, nenhum `style=""` ou `<style>` nas páginas, a API de `base.js` (num navegador de mentira), a escala do tempo e a projeção iguais às dos scripts, `mundo.json`, e o contraste das cores nos dois temas. Falta (F): `revisao.js`, `guarda.js`, hospedagem (`APPS`, redirecionamentos, CSP igual no `<meta>` e no cabeçalho, `noindex`, `Service-Worker-Allowed`), e rodar com `--estrito`.

## 13. Volta 4 e verbetes (08/12/2026, frente A da expansão)

O ponto do atlas ganha uma página de estudo própria, o **verbete**. A fonte do verbete está descrita em `rascunho/aprendiz-v4/CONTRATO.md` (seções 3 a 7; é o que os grupos de pesquisa escrevem). Esta seção fixa o que o gerador (`scripts/aprendiz-atlas.mjs`) **entrega** em `aprendiz/dados/`, para as frentes B (casca, rota `#/p/<id>`, busca, Caderno, Revisar, guarda), C (Atlas, painel do ponto, Estante, mapa) e D (as 4 peças novas) trabalharem contra ela. O código tem de funcionar com 2 verbetes, com 300 e com 1.030: nada aqui depende de quantos existem.

### 13.1 Na fonte (o que entra e quem põe)

| Caminho | O que é |
|---|---|
| `fonte/verbetes/<id>.json` | um verbete por ponto (esquema do contrato do verbete, seção 3). O nome do arquivo é o `no` |
| `fonte/nos-abertos/<lote>.json` | os nós dos lotes (`{ v, lote, nos, porta?, pedidos?, sobre? }`), aplicados por cima de `nos.json` como remendo (`"novo": true` acrescenta) |
| `fonte/conexoes/v4-<lote>.json`, `fonte/midias/v4-<lote>.json` | conexões e mídias dos lotes, no formato de sempre (ids `c-v4-…`, `f-v4-…`, `l-v4-…`, `v-v4-…`, `i-v4-…`) |
| `fonte/midias/vozes.json` | (quando vier) os vídeos do painel Ouvir; cada vídeo pode ter `no` (o ponto de que fala) |
| `fonte/previstos.json` | a lista dos pontos previstos da expansão (`{ v, sobre, itens: [{ id, t, dom, reg, est, g, f }] }`), cópia enxuta de `rascunho/aprendiz-v4/lista.json`. Serve para aceitar conexão com um ponto que ainda não chegou e para conferir dono e faixa do verbete |
| `aprendiz/img/i-v4-…-640.webp` e `-1280.webp` | as imagens dos lotes |

Quem copia do rascunho para a fonte é `node scripts/aprendiz-v4-junta.mjs` (seção 13.8). Ninguém edita `dados/` à mão.

**Conexão pendente.** Uma conexão cuja ponta ainda não existe no atlas, mas está em `previstos.json`, não é erro: fica **pendente**. Ela não entra em `conexoes.json` (o Atlas só desenha o que tem as duas pontas) e aparece no verbete da ponta que existe, com `pendente: true` (seção 13.3). Quando o outro ponto chega, ela passa sozinha para `conexoes.json`. Ponta que não existe nem nos previstos continua sendo erro.

### 13.2 O que muda em `base.json` (e, por ele, no topo de `atlas.json`)

`atlas.json` leva `base.json` inteira (menos `v` e `sobre`), então tudo abaixo chega à casca na primeira carga:

- `tipos_no`: mais `divindade` ("deus ou ser"), `historia` ("grande história"), `povo` ("povo"), `tema` ("tema que corta o mundo").
- `regioes`: mais `{ "id": "artico", "nome": "Ártico", "continente": "mundo" }`.
- `moldes`: `{ <molde>: { nome, prateleira, tipos: [tipos de nó], secoes: [{ id, titulo, curto: "miolo" | "escolha" | null }] } }`, os 7 (`cosmovisao`, `deus`, `historia`, `episodio`, `pessoa`, `povo`, `convergencia`), na ordem da Estante. `titulo` é o título fixo da seção (a casca mostra este, não o do arquivo; são iguais, o conferidor garante). `prateleira` é o nome no plural ("Deuses e seres"). Em fé viva ou refeita, `hoje` também é miolo (`moldes_hoje_no_miolo: ["cosmovisao", "deus"]`).
- `molde_do_tipo`: `{ <tipo de nó>: <molde> }`, a prateleira de um ponto que ainda não tem verbete.
- `tamanhos_verbete`: `{ completo: { nome, minutos }, curto: { nome, minutos } }` ("verbete completo", "15 a 20"; "verbete curto", "5 a 8").
- `fe_hoje`: `{ viva: "fé viva", refeita: "culto refeito", extinta: "sem culto hoje" }`.
- `papeis_voz`: `{ de_dentro, ao_publico, de_fora }` com o rótulo do painel Ouvir, nessa ordem.
- `blocos_verbete`: os tipos de bloco que o verbete aceita: `texto, foto, olhe, peca, citacao, video, filme, livro, lentes, debate, fios`.
- `bloco_unidade_verbete`: o bloco novo da unidade, `{ "t": "verbete", "no": <id>, "secao": <id da seção> }`, que mostra uma seção de um verbete dentro de uma sessão. A casca busca `dados/v/<no>.json` e desenha só aquela seção (com as afirmações, mídias e cartões que ela cita). O gerador confere que o verbete e a seção existem.
- `pecas_genericas`: mais `cinco-cenas`, `quem-e-quem`, `uma-linha-por-povo`, `linha-do-episodio` (args no contrato do verbete, seção 3.8). Enquanto o arquivo da peça não existir, a casca esconde o quadro e mostra a `descricao`.
- `tipos_cartao`: os mesmos (o verbete usa `pergunta`, `onde`, `conexao`, `principio`).

### 13.3 `dados/v/<id>.json` (um por verbete; carregado só quando a pessoa abre o ponto)

Uma linha de JSON. Campos, nesta ordem:

```
{
  "v": 1,
  "versao": "<8 hex>",                 // muda quando o verbete, as mídias, as conexões ou os fios dele mudam
  "no": "hecate",
  "molde": "deus", "tamanho": "completo" | "curto", "fe_hoje": "viva" | "refeita" | "extinta" | null,
  "nomes": ["Hekate", "Ἑκάτη", ...],
  "secoes": [{ "id", "titulo", "blocos": [...] }],     // como na fonte, na ordem do molde
  "afirmacoes": [...], "cartoes": [...], "vozes": [...], "ver_e_ler": [...],
  "perguntas": [...], "revisao_externa": null | { "pendente", "texto" }, "fontes": [...],
  "lentes": [...], "principios": [...], "debates": [...],   // [] quando o verbete não tem
  "sem_imagem": null | "motivo",
  "midias": { "filmes": [], "livros": [], "videos": [], "imagens": [] },   // as fichas inteiras de tudo o que o verbete cita
  "conexoes": [ { ...a conexão como em conexoes.json, "outro": <id da outra ponta>, "outro_titulo": <título>, "pendente": false | true } ],
  "fios": [ { "id", "titulo", "pergunta", "passo": <índice, 0 é o primeiro>, "total", "antes": null | { "no", "titulo", "ponte" }, "depois": null | { "no", "titulo", "ponte" } } ],
  "daqui": { "documentadas": [ids de conexão], "leituras": [ids], "fios": [ids de fio], "ao_mesmo_tempo": [2 ids de ponto], "unidades": [ids de unidade] }
}
```

- `lote` e `sobre` da fonte não saem. O resto sai como está na fonte (blocos, afirmações com `certeza`, `tipo`, `de_quem`, `ressalva`, `conferido_em`; cartões com `id` `v-<no>-c<n>`).
- `midias`: o que os blocos (`foto`, `olhe`, `video`, `filme`, `livro`), os `img` dos cartões e dos args das peças, as `vozes`, o `ver_e_ler` e os `debates` citam, já resolvido (ordem por id). Tudo isso também está em `midias.json` (com `pedido_por_verbete: [ids]`).
- `conexoes`: todas as que têm o ponto numa ponta, ordenadas por id. `outro_titulo` vem do atlas ou, na pendente, do título de `previstos.json`. A pendente não tem `era_de`/`era_para`; a outra tem, como em `conexoes.json`.
- `fios`: os fios prontos que passam pelo ponto. `antes.ponte` é a ponte do passo anterior para este; `depois.ponte`, a deste para o próximo.
- `daqui` é o "Daqui para onde" (contrato do verbete, 3.10) já separado: `documentadas` e `leituras` (só as não pendentes, por `base`), `fios`, `ao_mesmo_tempo` (dois pontos abertos de outro continente, nunca `mundo`, os de início mais perto do início deste; com verbete primeiro no empate; os dois de continentes diferentes quando dá) e `unidades` (as que listam o ponto, igual a `unidades` do nó no atlas). As pendentes ficam só em `conexoes` (a casca pode mostrar "ainda por abrir").
- O ponto em si (título, data, lugar, resumo, região, era, `lat`/`lon`) vem do nó em `atlas.json`, que está sempre carregado.

### 13.4 Os nós em `atlas.json`

Só o leve. O nó **com verbete** ganha três campos, depois de `n_conexoes`:

```
"verbete": "completo" | "curto", "molde": "deus", "nomes": ["Hekate", ...]
```

O nó sem verbete não ganha nada (o campo não existe; a casca testa `n.verbete`). O ponto de faixa B (só resumo) é um nó aberto sem verbete. A Estante chama "principal" o ponto com `verbete: "completo"` ou que uma unidade lista (`unidades.length`).

### 13.5 A busca: dois arquivos

Com 1.260 pontos, a busca se parte em dois:

**`dados/busca.json`** (na carga, como hoje; o mesmo formato de item, com campos a mais no ponto):

```
{ "v": 1, "versao", "itens": [
  { "k": "no", "id", "t": título, "s": "Domínio · quando · lugar", "d": domínio, "tp": tipo do nó,
    "m"?: molde, "vb"?: "completo" | "curto", "o"?: [nomes],            // só nos pontos com verbete
    "c"?: nome curto, quando é diferente do título,                       // vale como o título na ordem
    "n": texto normalizado: título, curto, nomes, lugar, quando },
  { "k": "unidade", ..., "c"?: nome curto, como no ponto },
  { "k": "filme" | "livro" | "video" | "fio", ... como antes }
]}
```

`n` é minúsculo, sem acento, só `a-z0-9` e espaço (a função `norm` de sempre). O resumo **saiu** do `n` do ponto: está no arquivo abaixo. A busca de hoje continua funcionando (acha por título, nome, lugar e ano). Na ordem dos resultados (25/12/2026), o nome curto (`c`) conta como o título no ponto ("Cruzadas" traz primeiro o ponto das Cruzadas); o da unidade vem logo depois do título exato de um ponto ("Umbanda" traz o ponto e depois a unidade) e antes de filmes e livros de mesmo título, e aparece como "Também" quando o título não tem o que se buscou. Uma busca com uma letra errada que casa no título, no nome curto ou num outro nome vem antes da que casa só no resto do texto, e a palavra inteira vem antes do começo de uma palavra mais longa ("taihti" traz o Taiti em 1º: pelo nome Tahiti, antes da Guerra do Pacífico, que casa só o começo de Taiheiyō, e das unidades que falam do Taiti). Isso só reordena os resultados com letra errada entre si: nenhum deles passa na frente de um que casa sem erro.

**`dados/busca-texto.json`** (sob demanda, quando a busca por nome não basta):

```
{ "v": 1, "versao", "itens": [ { "id": <id do ponto>, "n": texto normalizado } ] }
```

Um item por ponto do atlas (aberto ou esqueleto): o resumo e, se houver verbete, os títulos dos blocos e o texto da seção de abertura (`em-uma-frase` ou `pergunta`), até 600 letras. Nos dois arquivos o `n` não repete palavra. A casca junta os dois pelo `id` (item `k: "no"` de `busca.json`).

### 13.6 `dados/estante.json` (a vista Estante, `#/atlas?v=estante`)

```
{ "v": 1, "versao",
  "prateleiras": [ { "id": <molde>, "nome": <prateleira>, "n", "completos", "curtos", "sem_verbete" } ],   // na ordem de base.moldes
  "continentes": [ { "id", "nome", "n" } ],                                                                 // na ordem de base.continentes
  "eras": [ { "id", "nome", "n" } ],                                                                        // na ordem de base.eras
  "itens": [ { "id", "t", "p": prateleira, "m": molde | null, "vb": "completo" | "curto" | null,
              "tp": tipo, "d": domínio, "c": continente, "r": região, "e": era, "a": início (ano), "q": quando_txt,
              "u": nº de unidades que o listam } ]
}
```

- Entram todos os pontos **abertos** (esqueleto não). `p` é o molde do verbete ou, sem verbete, `base.molde_do_tipo[tp]`.
- `itens` vem ordenado por prateleira (ordem de `base.moldes`), continente (ordem de `base.continentes`), início e id. As contagens batem com os itens (o teste confere).
- Os filtros da vista ("só histórias" = `p: "historia"`, "só deuses" = `p: "deus"`, "só o que tem verbete completo" = `vb: "completo"`, "o que ainda não li" = cruza com a guarda) são da casca.

### 13.7 O resto de `dados/`

- `conexoes.json`: igual, só com as conexões de pontas existentes (as pendentes ficam fora).
- `midias.json`: igual; a mídia citada por verbete ganha `pedido_por_verbete: [ids]` (só quando há). `pedido_por` continua sendo só de unidades.
- `u/<id>.json`: igual; um bloco `{ "t": "verbete", "no", "secao" }` sai como está (a casca busca `dados/v/<no>.json`).
- O gerador apaga `dados/v/<id>.json` de verbete que saiu da fonte.

### 13.8 Validação e o junta

- O gerador lê `fonte/verbetes/*.json` e valida cada verbete com o **mesmo conferidor** dos grupos (`confere` de `scripts/aprendiz-verbete.mjs`, importado): esquema, molde e seções na ordem com o título fixo, contagens por tamanho, afirmações, cartões `v-<no>-c<n>`, vozes, ver e ler, peças, voz de dentro primeiro, a regra do Profeta, os selos. Os remendos `nos-abertos/<lote>.json` e os arquivos `v4-<lote>.json` de conexões e mídias passam pelo conferidor também (dono, faixa, prefixo das mídias). Erro do conferidor = erro do gerador (categoria `verbetes`); aviso = aviso (erro com `--estrito`).
- O travessão é aceito só em `titulo_original` de vídeo (o oEmbed devolve o título como é).
- `node scripts/aprendiz-v4-junta.mjs [--lote g01a,g08c] [--so-prontos] [--conferir]` copia do rascunho para a fonte, sem mexer no que já está igual: `nos/<lote>.json → fonte/nos-abertos/<lote>.json`; `verbetes/<id>.json` (pelo `lote` de dentro) `→ fonte/verbetes/`; `conexoes/<lote>.json → fonte/conexoes/v4-<lote>.json`; `midias/<lote>.json → fonte/midias/v4-<lote>.json`; as imagens das fichas do lote `→ aprendiz/img/`; `u/<id>.json` (pelo `lote`) `→ fonte/u/`; e sempre `lista.json → fonte/previstos.json` (enxuta). `--so-prontos` só leva os lotes que passam no conferidor com `--estrito`; `--conferir` só diz o que mudaria (sai com 1 se algo mudaria). Verbete de um lote levado que saiu do rascunho sai da fonte. Depois do junta, rodar o gerador e o teste.
- Um lote juntado que continua no rascunho: o conferidor dos grupos lê o rascunho e ignora a cópia da fonte (`v4-<lote>.json` e as imagens das fichas dela), para não acusar id repetido. Quem mexe num lote juntado roda o junta de novo; o teste do Aprendiz acusa lote juntado fora de dia com o rascunho.
- O teste (`node scripts/aprendiz.teste.mjs --estrito`, bloco "volta 4 e verbetes") confere, sobre `dados/`: `base.json` igual ao dicionário do conferidor, um `dados/v/<id>.json` por verbete no formato de 13.3, o nó leve, seções do molde e tamanhos, nomes, cartões `v-<no>-c<n>` (e que um cartão publicado no git não muda de tipo nem de pergunta), a voz de dentro primeiro, a regra do Profeta, as vozes dos dois lados, os selos, as mídias e conexões do verbete, a busca nos dois arquivos, a Estante, as peças usadas com arquivo (as 4 novas podem faltar sem `--estrito`) e o junta em dia.

### 13.9 A casca da entrada livre (frente B)

- **Rota.** `#/p/<id>[/<seção>]` abre o modo `ponto` (`modos/ponto.js`, frente C) no painel, como a unidade: entra no histórico, o Voltar e o Esc fecham (de um ponto para outro, o Voltar volta ao anterior), e o link pode ser mandado (sem base antes, a base ao lado é o Atlas). Abrir o ponto põe `foco.no = <id>`, mas o `#` do ponto não leva `no=`. `ctx.rota.partes = [id, seção?]`; trocar de seção sem recarregar: `APRENDIZ.app.troca({ modo: 'p', partes: [id, seção] })`. `#/p` sem id vai ao Atlas. A posição da leitura vai no estado da entrada do histórico (`history.state.ptRola = { id, y, a, o }`: a rolagem, o pedaço da página que estava no alto e quanto dele já tinha passado), gravada ao rolar e antes de cada toque: o Voltar de outro ponto devolve ao mesmo lugar; um link novo abre no começo (ou na seção pedida). Quem mexer no histórico guarda o `history.state` como está. Se `modos/ponto.js` não carregar, a casca mostra o ponto pelo atlas (título, outros nomes, data, lugar, resumo) com "Tentar de novo".
- **`APRENDIZ.dados`** aceita `'v/<id>'`, `'estante'` e `'busca-texto'`.
- **`APRENDIZ.app`** ganhou: `estudar(id)` (com verbete, `#/p/<id>`; sem, o Atlas com o foco), `abreBusca(texto?)`, `tipoPonto(nó ou item da busca)` (`{ molde, rotulo, tamanho, tempo }`: com verbete, o nome do molde, "Deus ou ser", "História", "Povo", "Pessoa", "Episódio", "Tema", "Cosmovisão"; sem, o nome do tipo do nó), `marcaLido(id, lido)` (Promise; busca o verbete e põe os cartões na revisão) e `fechaPainel` (o mesmo que `fechaUnidade`). Desde 25/12/2026 (a primeira vez), também `palavras` (o glossário curto, `[{ t, d }]`: volta, unidade, sessão, ponto, ligação ou fio, página de estudo, cartões) e `listaPalavras()` (o mesmo numa `dl.palavras`, que a abertura da Trilha e o topo do Sobre usam). A abertura da Trilha aparece com o aparelho vazio (nenhuma sessão feita, nenhum ponto aberto) até `ui('abertura', false)` ("Não mostrar mais").
- **Guarda** (`aprendiz_v1`): `pontos: { <id>: { lido_em (momento) | null, secoes: [ids, até 40] } }` e `depois: [ids, até 600]`. Funções: `pontos()`, `ponto(id)`, `lido(id)`, `vistaSecao(id, seção)`, `marcaLido(id, lido, { cartoes: [ids], R: APRENDIZ.revisao, dia })` (devolve `{ ok, entraram, sairam }`; desmarcar tira os cartões do ponto; marcar tira o ponto de `depois`), `depois(id)` / `depois(id, true|false)`, `depoisTudo()`, `chaveCartaoPonto(cid)`, `pontoDoCartao(chave)`. Eventos `aprendiz:guarda` com `o_que` `pontos` e `depois`.
- **Cartões do verbete** ficam em `cartoes` com a chave `p.<id do cartão>` (`p.v-hecate-c3`); só entram ao marcar o ponto como lido; mesma fila, mesmos sete degraus, mesmo teto. Uma chave `p.` que não seja de cartão `v-<ponto>-c<n>` é descartada na carga.
- **Notas do ponto** (`aprendiz_notas_v1`): `{ id, p: <id do ponto>, bloco, texto, em }` (a nota tem `u` ou `p`, nunca os dois). `notas({ p: <id> })`, `notas({ p: true })` (todas as de pontos), `notas({ u: true })` (todas as de unidades), `nota({ p, bloco, texto })`. Respostas e debates dentro de um verbete: chave `<id do ponto>.<id>` (o leitor dos debates usa `u.id + '.' + d.id`, e a Lição de casa passa o verbete com `id` = o ponto).
- **Exportar e importar** levam `pontos`, `depois` e as notas de ponto; juntar soma as seções e fica com a data de leitura mais recente; o resumo da importação conta os pontos lidos.
- **Busca**: título, outros nomes (`o`), lugar e ano; sem acento; uma palavra de 4 letras ou mais aceita uma letra errada, a mais, a menos ou duas trocadas; pouca coisa pelo nome (menos de 6) pede `busca-texto.json` uma vez e mostra o que achou "no texto". O resultado mostra o tipo e, com verbete, o tamanho e o tempo ("completo · 15 a 20 min"). Vazia, sugere "Um deus", "Uma história", "Um povo" (só quando houver algum, com verbete daquele molde ou, sem verbete, do tipo), "Ao acaso" e "A estante inteira" (`#/atlas?v=estante`). Escolher um ponto: `estudar(id)`. Teclado `g e` abre a Estante.
- **Caderno** › Pontos (`#/caderno?s=pontos`): quero ver depois, lidos (com a data e "desmarcar" em dois toques), abertos e ainda não lidos, notas por ponto. Caderno › Notas mostra só as de unidade.
- **Trilha**: o Hoje tem "Ou entre por onde quiser" (o campo abre a busca do topo; três pontos com verbete, de moldes diferentes, os completos e os não lidos primeiro, sorteados pelo dia). O progresso de cada unidade soma as sessões e os pontos com verbete que ela lista em `nos` e a pessoa já leu ("1/2 pontos lidos").
- **Lição de casa**: entram os filmes e livros com `pedido_por_verbete` de um ponto lido; ficam no fim, agrupados pelo ponto, com o filtro "Pontos lidos"; o detalhe diz o ponto e o debate do verbete (se houver) abre depois de ver.
- **Brincar**: todo cartão de ponto com verbete tem "Estudar"; Era ao acaso e o destino do Me surpreenda preferem pontos com verbete; o Dois mundos sorteia, metade das vezes (quando há), dois pontos de continentes diferentes ligados à mesma convergência e mostra a convergência como ponte.
- **CSS**: `css/b4.css` (só tokens). A casca liga, depois de `b3.css`: `c4.css` (o ponto e a Estante, frente C), `d7.css` (as quatro peças novas, frente D) e `b4.css`. Falta (F): `ponto` em `MODOS` e as quatro peças em `PECAS` do `sw.js`, os três CSS na casca do service worker e no banco de prova, e a `VERSAO` nova.

### 13.10 A página do ponto, a Estante e o Atlas (frente C)

- **`modos/ponto.js`** registra o modo `ponto` (rota `#/p/<id>[/<seção>]`, aberto pela casca no painel). Com verbete: barra do topo (fechar, título, "Seções ▾" no celular, tela cheia), cabeçalho (domínio, molde, era, título, "Outros nomes", quando e onde, os selos de tamanho, `fe_hoje`, revisão externa e "lido em", os botões **Marcar como lido** (`.pt-lido-topo`) e **Quero ver depois** (`.pt-depois-bt`), Ver no mapa, Ver no tempo, Puxar o fio, Comparar com…), as seções do molde (`.pt-sec`, `id="pt-s-<seção>"`, títulos de `atlas.moldes`; cada uma como uma sessão de unidade, sem aposta e sem relógio), e no fim Para ver e ler, os cartões, as notas, **Daqui para onde** (`#pt-daqui`, os cinco grupos de 13.3) e as fontes. Abrir o ponto já registra a primeira seção (ou a pedida) como vista: o ponto entra em "abertos" no Caderno e em "os pontos que abri" ao guardar sem internet. Rolar marca a seção à vista no índice e no `#` (sem entrar no histórico).
- **Desenho** (container query `ponto`): abaixo de 760 px uma coluna, com o índice numa fita presa no alto e a margem no fim; de 760 a 979 px índice no alto, texto e margem; a partir de 980 px índice à esquerda, texto no meio e a margem presa à direita (mapa pequeno com o lugar, régua com a data acesa, Ouvir, Daqui para onde, notas). No computador o painel fica ao lado do Atlas e os dois usam a largura inteira.
- **Sem verbete:** o cartão de hoje (resumo e fonte do atlas), o aviso "ainda não tem página de estudo" e o Daqui para onde calculado de `conexoes.json`. **Sem rede e nunca aberto:** o resumo do atlas e "o resto abre com internet" (`.pt-aviso`). Ponto que não existe: aviso.
- **Atlas** (`modos/atlas.js`): o cartão do ponto tem **"Estudar este ponto"** (`.at-card-no .at-estudar`; sem verbete, "Abrir o ponto"); filtro por tipo (`tp=deus,historia…`, chips `.at-tp`) e **"Só os principais"** (`pr=1|0`, ligado por padrão quando o atlas tem muitos pontos: os de página completa, os da trilha e o que está em foco).
- **Estante** (`#/atlas?v=estante`, de `dados/estante.json`; sem o arquivo, sai do próprio atlas): prateleiras por tipo, continente ou era (`ep`), em colunas no computador (`.at-est-col`, itens `.at-est-i` que abrem `#/p/<id>`), filtros `ef` = `historia`, `deus`, `completo`, `nao-li`, `depois` (`.at-est-f`) e o campo "Filtrar por nome" (`.at-est-busca`, sem acento, só na tela). Estilo em `css/c4.css` (só tokens).

### 13.11 As quatro peças do verbete (frente D)

`pecas/cinco-cenas.js`, `quem-e-quem.js`, `uma-linha-por-povo.js` e `linha-do-episodio.js`, com os args do contrato do verbete (`rascunho/aprendiz-v4/CONTRATO.md`, 3.8) documentados no começo de cada arquivo. Recebem `dados = { atlas, verbete }` (e também `{ atlas, unidade }`); não escrevem fato nenhum: o texto vem dos blocos e das afirmações do verbete, a imagem das mídias dele. Estilo em `css/d7.css` (prefixos `.pc-cc-`, `.pc-qq-`, `.pc-ulp-`, `.pc-lep-` e o comum `.pc-v4-`), só tokens. Exemplos no banco de prova em `pecas/teste/banco5.js`; a regra dos args em `scripts/aprendiz-cenas-v4.mjs` (`conferePecaV4`, `ctxDoVerbete`, `PECAS_V4`).

### 13.12 Sem internet (`sw.js` v4, frente F)

- `VERSAO = 'v4'`. Quatro caches: `aprendiz-casca-v4`, `aprendiz-dados`, **`aprendiz-verbetes`** (novo) e `aprendiz-img`.
- `dados/v/<id>.json` vai para `aprendiz-verbetes`, **rede primeiro e, sem rede, a cópia**: o verbete aberto uma vez fica guardado. Sem cópia e sem rede, erro de rede (nunca 404), e a página mostra o resumo do atlas.
- A casca guarda também o modo `ponto` (em `MODOS`), as quatro peças (em `PECAS`) e `css/c4.css`, `d7.css` e `b4.css`; `DADOS_FIXOS` ganhou `dados/estante.json` e `dados/busca-texto.json` (a Estante e a busca no texto abrem sem rede).
- **"Guardar a trilha inteira e os pontos que abri"** (o rótulo ganha "e os pontos que abri" quando há algum): a página manda as unidades e os verbetes dos pontos que a pessoa abriu, leu ou quer ver depois (`pontosParaGuardar` em `app.js`); nunca os 1.030 de uma vez. Das fotos dos verbetes, só entram (e ficam) as dos verbetes da lista e as dos que já estão em `aprendiz-verbetes`; a foto que uma unidade pede entra sempre. "Esquecer" apaga também os verbetes.
- Ao acrescentar modo, peça ou CSS: o nome em `MODOS`, `PECAS` ou `CASCA_ARQS` e a `VERSAO` nova (o teste confere).
- Depois da v4 (anotado em 25/12/2026): a VERSAO subiu com cada mudança da casca; `v8` com a casca do iPhone e o visor (25/12/2026) e `v9` com a ordem nova da busca (o nome curto `c` e `casaNoTexto`, 25/12/2026). O que está acima sobre os caches continua valendo; só o número muda (`aprendiz-casca-v9`).

### 13.13 Os testes da volta 4

- `node scripts/aprendiz.teste.mjs --estrito`: o bloco "volta 4 e verbetes" (13.8) e o service worker v4 (cache dos verbetes, modo `ponto`, as 4 peças, `c4`/`d7`/`b4` na casca e no service worker na ordem `b3, c4, d7, b4`, `d7` e `banco5.js` no banco de prova, a Estante e a busca no texto em `DADOS_FIXOS`, "Guardar" só com os pontos abertos e as fotos deles).
- `node scripts/aprendiz-verbete.teste.mjs`: o conferidor dos grupos.
- `node scripts/aprendiz.pw.mjs --so=verbetes` (seção K, tudo tirado dos dados, então vale com 2 ou com 1.030 verbetes): `#/p/<id>` e com seção em 390, 1.280, 1.440 e 1.920 px, claro e escuro (no computador, o painel ao lado do Atlas na largura inteira); o Voltar e o Esc de um ponto a outro e de volta à base; `#/p` sem id; todos os verbetes abrindo com as seções do molde e as peças montadas, no celular e no computador; a busca pelo outro nome ("Hekate" acha Hécate com o tipo e o tamanho; "Minerva" acha Atena quando ela existir; até 80 verbetes pelo primeiro outro nome e com duas letras trocadas), no texto ("achado no texto") e o Enter; a Estante nas oito combinações, filtrar por nome e abrir o ponto ao lado; "Estudar este ponto" no Atlas; Marcar como lido, Quero ver depois e uma nota; os cartões no Revisar com relógio falso pelos sete degraus; Caderno › Pontos; exportar, apagar e importar com os pontos; sem internet nos dois endereços (o verbete aberto abre inteiro, o nunca aberto mostra o resumo e "o resto abre com internet", "Guardar" leva só os pontos abertos e as fotos deles, a Estante abre). Uma parte própria ("Revisão") confere o que a revisão fria da experiência consertou: a coluna do texto com 520 px ou mais em 1.280, 1.440 e 1.920 (o índice só vai à esquerda com o painel de 1.180 px ou mais) e a margem abaixo da fita das seções; a seta das ligações na linha do nome; as ligações do meio do texto numa coluna; o quadro dos cartões afastado da borda; a setinha do "De onde vem" no canto; "Seções ▾" no celular como lista; o Voltar de outro ponto para o mesmo lugar (e o link novo no começo); o Caderno dizendo a seção ou a sessão da nota, sem o código do trecho; "página completa" na Estante. Capturas em `docs/aprendiz/capturas/v4/`.

### 13.14 A volta 4 na trilha (24/12/2026)

- **`trilha.json`**: quatro voltas (o gerador exige as quatro, com `n` na ordem, e confere que cada unidade listada numa volta diz que é dela). A volta 4, "As cosmovisões e as grandes histórias", é aberta, tem `nota`, `unidades: ["u35-muitos-nomes"]` e `previstas` (os 13 títulos provisórios das próximas unidades, na ordem). `previstas` vale para volta aberta ou fechada: uma lista de títulos, sem repetir. O `fecho` da U34 diz agora "Os porquês terminam onde a trilha começou".
- **Mínimo da volta 4** (gerador): em vez da cena própria das voltas 1 a 3, dois blocos `verbete` ou mais; só peças genéricas; o jogo `escreva` no fim da última sessão (o teste confere). A regra de fé vale pelo domínio (`fe`); a U35 é `filosofia` com `fe` em `dominios2`, e mesmo assim tem as três lentes (a da tradição primeiro) e o selo "Ainda não lida por…" (o teste confere quando `fe` está entre os domínios).
- **`atlas.json`**: a unidade com blocos `verbete` leva `verbetes: [ids]` no resumo (o "Guardar a trilha inteira" baixa esses verbetes junto com as unidades). O campo `unidade` do nó, quando a fonte não traz (os nós dos lotes da v4), sai como a primeira unidade da trilha que o lista.
- **Casca**: o bloco `verbete` na unidade (`modos/unidade.js`, `blocoVerbete`) busca `dados/v/<no>.json` e desenha a seção com os blocos das unidades (texto com "De onde vem", foto, olhe, citação, vídeo, filme, livro e peça, no contexto do verbete); fios, lentes e debate ficam para o verbete inteiro. Sem o arquivo: o resumo do ponto pelo atlas e "Tentar de novo". Sempre com "Abrir o verbete inteiro" (`#/p/<no>/<seção>`). A Trilha mostra as quatro voltas num segmentado em grade (2 colunas no celular, 4 a partir de 640 px), as previstas da volta aberta no fim da volta e, recolhidas, no caminho; "Hoje" leva à U35 quando as voltas 1 a 3 estão feitas; o fim da U34 segue para a volta 4. A Lição de casa, com quatro voltas, mostra "Volta" uma vez e o número em cada botão. Estilo em `css/b4.css`. `sw.js` na `VERSAO` v5.
- **Testes**: `aprendiz.teste.mjs`, bloco "volta 4 na trilha"; `aprendiz.pw.mjs --so=volta4` (seção L; capturas em `docs/aprendiz/capturas/volta4/`).
- **Com as 14 unidades (etapa 2, 24/12/2026)**: a volta 4 tem `unidades` da U35 (a porta) à U48 (as convergências) e não tem mais `previstas`; a `nota` diz qual é a porta e qual fecha a volta, e o Sobre também (pelos dados). O mínimo acima vale para cada uma das 14 (o teste confere). Sem previstas, a Trilha não mostra o bloco delas e o "Hoje", com tudo feito, diz que a trilha inteira foi feita. `sw.js` na `VERSAO` v6. No teste, o junta em dia vale para todo lote com algum arquivo na fonte (nós, conexões, mídias, verbete ou unidade); o lote que só está no rascunho espera a próxima publicação e aparece só como informação.
