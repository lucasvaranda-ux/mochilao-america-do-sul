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
