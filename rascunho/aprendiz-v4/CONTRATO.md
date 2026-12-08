# Aprendiz v4: contrato do verbete

Escrito em 08/12/2026, para os grupos de pesquisa da expansão (G1 a G19) e para a frente de costura (F). Vale junto com `aprendiz/CONTRATO.md` (o esquema das unidades, congelado) e com a seção 5 do plano. Quem escreve um verbete lê este arquivo inteiro e imita os dois exemplos: `verbetes/hecate.json` (completo) e `verbetes/demeter.json` (curto), com o nó em `nos/g01-exemplo.json`, as mídias em `midias/g01-exemplo.json` e as conexões em `conexoes/g01-exemplo.json`.

Conferidor: `node scripts/aprendiz-verbete.mjs --lote <lote> --estrito`. Ninguém entrega com erro.

## 0. O verbete em quinze linhas

1. Cada ponto da lista tem um dono só: o grupo da lista (`lista.json`, campo `g`). Você escreve só em `rascunho/aprendiz-v4/`, em arquivos do seu lote (`g08c`, `g01a`...).
2. Faixa E ganha verbete completo, faixa I ganha verbete curto, faixa B ganha só o nó aberto (resumo e fonte, sem arquivo de verbete).
3. O nó (data, lugar, resumo, fonte) vai em `nos/<lote>.json`; o verbete, em `verbetes/<id>.json`; conexões e mídias, em `conexoes/<lote>.json` e `midias/<lote>.json`.
4. O verbete é uma unidade sem ritmo de sessão: os mesmos blocos, afirmações, fontes e cartões das unidades, divididos nas seções fixas do molde.
5. Sete moldes (cosmovisão, deus, história, episódio, pessoa, povo, convergência). Seções na ordem e com o título exato da tabela da seção 4. O completo tem todas; o curto tem o miolo do molde e completa até 4 com a lista "escolha".
6. Todo bloco de texto se apoia em afirmações (`afirma`) e não diz mais do que elas. Toda afirmação tem tipo, fonte, grau, `de_quem` (fora de `fato`) e `conferido_em`.
7. Grau: `alta` só quando a fonte aberta confirma o que está escrito; a Wikipedia sozinha nunca dá `alta`. `media` e `baixa` sempre com ressalva.
8. O que deuses e heróis fazem e dizem numa história é `tradicao`, com a versão em `de_quem`. O que um texto mostra do costume de quem o escreveu (um altar na porta, uma reza na encruzilhada) é `fato`, com a obra como fonte primária.
9. Fé viva: voz de dentro primeiro, seção Hoje no presente, selo "Ainda não lida por…". Vozes em fé: nenhuma, ou uma de dentro e uma de fora.
10. Cartões `v-<no>-c<n>`, blocos `b<n>`, conexões `c-v4-<lote>-<nome>`, mídias `<f|l|v|i>-v4-<ponto do seu grupo>-<nome>`: depois de publicados, nunca mudam.
11. `nomes` traz as outras grafias que alguém digitaria (latina, inglesa, original); nada que só difira do título no acento ou na caixa.
12. Conexão "leitura do Aprendiz" nunca é alta e, quando é só semelhança, diz "sem contato provado". Um par de pontos, uma conexão.
13. Imagem só do Commons, do Met ou do Art Institute, com licença livre; nenhuma figura do Profeta (lista `SEM_FIGURA`; no G7, toda imagem declara `sem_figura`).
14. Texto em português simples, frases curtas, sem travessão nem hífen no lugar dele, sem "primitivo", "pagão", "seita", "tribo", "descobrimento".
15. Nada de pessoal de ninguém da equipe ou de quem pediu a expansão. Rode `node scripts/aprendiz-verbete.mjs --lote <lote> --estrito` até zerar.

## 1. A pasta e quem escreve o quê

Tudo do rascunho mora em `rascunho/aprendiz-v4/`. Ninguém edita arquivo que já existe no repositório (nem `aprendiz/fonte/`, nem `base.json`, nem `nos.json`, nem o gerador). A frente de costura junta tudo em `aprendiz/fonte/` no fim.

| Caminho | O que é | Dono |
|---|---|---|
| `lista.json` | a lista dos 1.030 itens (id, `t` título, `dom`, `reg`, `q` quando, `est` novo ou existe, `g` grupo, `f` faixa E, I ou B) | ninguém edita; mudança de id ou de dono passa pela costura |
| `nos/<lote>.json` | os remendos de nós do lote: `{ "v": 1, "lote": "<lote>", "nos": [ ... ], "porta"?: [ids], "pedidos"?: [ ... ], "sobre"?: texto }` (porta e pedidos: logo abaixo) | o lote |
| `verbetes/<id>.json` | um verbete por ponto (completo ou curto) | o lote do grupo dono do ponto |
| `conexoes/<lote>.json` | `{ "v": 1, "lote": "<lote>", "conexoes": [ ... ] }` | o lote |
| `midias/<lote>.json` | `{ "v": 1, "lote": "<lote>", "filmes": [], "livros": [], "videos": [], "imagens": [] }` | o lote |
| `u/<id>.json` | unidade nova da volta 4, no esquema de `aprendiz/fonte/u/`, com o campo a mais `"lote"` | o grupo dono da unidade (seção 4 do plano) |
| `img/<imgid>-640.webp` e `-1280.webp` | as imagens das fichas `i-v4-...` | o lote da ficha |

**Lote** é o nome do lote de trabalho: `g` + o número do grupo com dois dígitos + até três letras opcionais + um sufixo opcional. Exemplos: `g01a`, `g08c`, `g11b`, `g03ea`, `g01-exemplo`. O conferidor tira o grupo do número (`g08c` é do G8).

Regras de dono:

- Um arquivo tem um dono só. Dois lotes nunca escrevem no mesmo arquivo.
- Um ponto tem um dono só: o grupo que a lista diz. O lote só remenda e só escreve verbete dos pontos do seu grupo.
- Ligar a um ponto de outro grupo é livre: use o id da lista ou de `aprendiz/fonte/nos.json`. O conferidor aceita qualquer id que esteja em um dos dois, mesmo que o outro grupo ainda não tenha escrito.
- Ponto que não está na lista não entra. Id da lista é provisório para os importantes e os bons (o plano diz isso). Se faltar um ponto, se um id estiver ruim, se dois itens forem o mesmo, se um ponto parecer de outro grupo ou se um host bloqueado fizer falta, **não troque nada sozinho**: escreva um pedido em `nos/<lote>.json`, no campo `pedidos`: `[{ "tipo": "novo-ponto" | "trocar-id" | "trocar-dono" | "juntar" | "host" | "outro", "texto": "o que e por quê", "ids"?: [ids] }]`. A costura lê e responde.
- **Porta.** Cada grupo marca, entre os seus importantes (faixa I), os "porta" que abrem na leva 2, antes dos outros (plano, seção 1): todo deus, história ou figura que três frentes ou mais citam, e o que liga ao Brasil ou à América do Sul. A lista vai no campo `porta` de `nos/<lote>.json` (só ids do grupo, só faixa I). Na leva 1, marcar é o que basta; o verbete curto deles vem depois.
- **Um par de pontos, uma conexão.** Antes de criar uma conexão com um ponto de outro grupo, rode o conferidor: ele vê os arquivos dos outros lotes. Se o par já existe (em `aprendiz/fonte/conexoes/` ou no rascunho), cite aquela conexão (cartão, bloco `fios`) em vez de criar outra; o segundo tipo, se houver, vai em `tipos2` de quem a escreveu, por pedido. Se dois lotes escreverem o mesmo par ao mesmo tempo, fica a do grupo de número menor (o conferidor acusa só a outra).

## 2. O nó (`nos/<lote>.json`)

O mecanismo é o remendo que o gerador já aplica (`aplicaRemendos` em `scripts/aprendiz-atlas.mjs`): os campos do remendo substituem os do nó; `"novo": true` acrescenta um nó.

**Ponto novo** (`est: "novo"` na lista): o remendo inteiro, com `"novo": true` e todos os campos de um nó aberto:

```json
{"novo": true, "id": "hecate", "titulo": "Hécate", "curto": "Hécate", "dominio": "fe", "tipo": "divindade",
 "inicio": -700, "fim": null, "quando_txt": "da Teogonia (c. 700 a.C.) ao fim do culto antigo; cultuada de novo nos séculos 20 e 21",
 "lugar": "Grécia e Cária, na Ásia Menor (o santuário de Lagina)", "regiao": "europa-sul", "lat": 37.378, "lon": 28.04,
 "resumo": "...até 200 letras...", "perguntas": ["o-que-acontece-quando-morro"], "unidade": null, "estado": "aberto",
 "fontes": [{"titulo": "...", "url": "https://...", "visto_em": "2026-12-08"}], "certeza": "alta", "ressalva": ""}
```

**Ponto que já existe** (`est: "existe"`): só o `id` e os campos que mudam, sem `novo`. Quase todos são esqueletos: para abrir, mande `estado: "aberto"`, `resumo`, `fontes`, `certeza` e `ressalva` (e os outros campos que estiverem errados, como `lugar`, `lat`, `lon`, `regiao`).

Campos, um por um:

| Campo | Regra |
|---|---|
| `id` | `[a-z0-9-]`, o da lista |
| `titulo` | o nome em português, como a página mostra |
| `curto` | até 24 letras (o rótulo no mapa) |
| `dominio` | um dos 7 de `base.json`: `fe`, `filosofia`, `arte`, `historia`, `letras`, `terra`, `lente` |
| `tipo` | um de `base.json > tipos_no` ou um dos quatro novos: `divindade`, `historia`, `povo`, `tema` (seção 5) |
| `inicio`, `fim` | anos inteiros com sinal (negativo = a.C.; `-700` é 700 a.C.), entre -200000 e 2026. `fim: null` = vivo hoje. O que cada tipo põe aí está na tabela logo abaixo |
| `quando_txt` | a data dita em palavras, com "c." quando é aproximada |
| `lugar` | onde, em palavras (cidade, região, país de hoje) |
| `regiao` | uma das 21 de `base.json > regioes`, ou a nova `artico` (seção 5). É a região **da cultura** do ponto (a da lista, salvo engano), não a do pino: uma deusa grega é `europa-sul` mesmo com o pino na Ásia Menor, como `homero` já é. Os temas que cortam o mundo são `mundo` |
| `lat`, `lon` | números; o lugar mais representativo (o santuário principal, a cidade onde o texto foi escrito, a terra do povo). Pode cair fora da região: o pino é o lugar, a região é a cultura. Para a região `mundo`, o lugar da fonte mais antiga |
| `resumo` | até 200 letras, uma ou duas frases, no presente quando o assunto vive |
| `perguntas` | ids de `base.json > perguntas` (0 a 3) |
| `unidade` | `null` (a costura liga às unidades) ou o id de uma unidade que já existe |
| `estado` | sempre `"aberto"` no rascunho |
| `fontes` | 1 ou mais `{ titulo, url (https), visto_em (AAAA-MM-DD) }`; para faixa B, 1 ou 2 |
| `certeza` | `alta`, `media` ou `baixa`, com a mesma regra das afirmações (a data e o lugar contam: data "dos manuais" é `media`). Só com a Wikipedia nas fontes, nunca `alta` |
| `ressalva` | obrigatória quando a certeza não é `alta`: o que ficou de fora |
| `rota` | opcional: `[[lat, lon], ...]` quando o ponto é uma viagem |

Campo novo no nó não entra (`verbete`, `molde` e `nomes` saem do verbete na hora de gerar o atlas).

O que `inicio`, `fim` e `quando_txt` querem dizer, por tipo (para dois grupos não fazerem diferente):

| Tipo do nó | `inicio` | `fim` |
|---|---|---|
| `divindade` | o testemunho mais antigo com fonte (o texto, a inscrição, a imagem) | `null` se há culto hoje (`fe_hoje` viva ou refeita); senão, o fim do culto antigo |
| `tradicao`, `escola` (cosmovisão) | o começo com fonte | `null` se há quem pratique hoje |
| `historia` (o que se conta), `obra` | a composição ou o registro mais antigo | o fim da composição (igual ao `inicio` se é um ano só). Nunca `null`: a história ainda se conta, mas o ponto marca quando foi feita; a vida dela depois vai em "Versões e recontos" |
| `evento`, `periodo`, `rota` (episódio) | o começo | o fim |
| `pessoa` | o nascimento | a morte; `null` se vive |
| `povo`, `lingua`, `escrita` | o testemunho mais antigo com fonte | `null` se existe hoje |
| `tema` (convergência) | o testemunho mais antigo entre os povos da tabela | `null` |

Data aproximada leva "c." em `quando_txt` e certeza `media` no nó, a não ser que a fonte dê o ano.

## 3. O verbete (`verbetes/<id>.json`)

### 3.1 Campos

| Campo | O que é |
|---|---|
| `v` | `1` |
| `no` | o id do ponto, igual ao nome do arquivo |
| `lote` | o lote que escreveu (o conferidor confere o dono) |
| `molde` | `cosmovisao`, `deus`, `historia`, `episodio`, `pessoa`, `povo` ou `convergencia` (seção 4) |
| `tamanho` | `completo` (faixa E) ou `curto` (faixa I). Faixa B não tem verbete |
| `fe_hoje` | obrigatório nos moldes `cosmovisao` e `deus`: `viva` (há quem pratique hoje, em continuidade: Shiva, Ogum, Pachamama, Amaterasu), `refeita` (o culto antigo acabou e foi refeito nos séculos 19 a 21: Hécate, Odin no ásatrú) ou `extinta` (sem culto hoje). Nos outros moldes, opcional |
| `nomes` | outros nomes e grafias, para a busca e para a linha "Outros nomes" no topo da página: para o ponto `atena`, `["Athena", "Minerva", "Palas", "Ἀθηνᾶ"]`. Inclua o nome latino, a grafia inglesa, o nome na escrita de origem, a transliteração usada pelos estudiosos e os epítetos que alguém digitaria. A busca já ignora acento e caixa: nenhum nome pode ser igual ao título ou ao curto, nem a outro nome, depois de tirar acento e caixa ("Athena" e "Atená" para "Atena" não entram; "Hecate" para "Hécate" também não). Até 12 nomes de até 60 letras |
| `secoes` | `[{ "id", "titulo", "blocos": [...] }]`, na ordem do molde (seção 4) |
| `afirmacoes` | as afirmações (3.3) |
| `cartoes` | os cartões de revisão (3.5) |
| `vozes` | o painel Ouvir (3.6); `[]` quando não há voz conferida |
| `ver_e_ler` | o que ver e ler depois (3.7) |
| `perguntas` | 1 a 3 ids de `base.json > perguntas` |
| `revisao_externa` | `null` ou `{ "pendente": true, "texto": "Ainda não lida por <quem>." }` (seção 7, regra 17). Obrigatório em fé viva e em povo; em fé refeita, recomendado (o exemplo de Hécate tem) |
| `fontes` | as fontes do verbete, como nas unidades: `{ id, titulo, tipo (primaria, secundaria, museu, dados, imprensa, de-dentro), url (https), autor?, ano?, visto_em }` |
| `lentes`, `principios`, `debates` | opcionais, no formato das unidades (para os blocos `lentes` e `debate`) |
| `sem_imagem` | só no completo sem imagem livre: o motivo, em uma frase |
| `sobre` | opcional: uma nota para a costura (não vai para a página) |

### 3.2 Os blocos

O verbete aceita estes tipos de bloco, escritos como nas unidades (`aprendiz/CONTRATO.md`, seção 10):

| Bloco | Como se escreve | Nota |
|---|---|---|
| `texto` | `{ "t": "texto", "id": "b1", "titulo"?, "texto": [parágrafos], "afirma": [ids], "margem"?: { "ao_mesmo_tempo": [nós], "fios": [conexões] } }` | `id` obrigatório e único no verbete (as notas da pessoa se prendem a ele; nunca muda depois de publicado). `afirma` obrigatório e não vazio |
| `foto` | `{ "t": "foto", "img": "i-v4-..." }` | a legenda e o crédito vêm da ficha |
| `olhe` | `{ "t": "olhe", "img", "pontos": [{ "x", "y" (0 a 1), "titulo", "texto" }] }` | |
| `peca` | `{ "t": "peca", "peca", "args", "descricao" }` | só peças que existem em `aprendiz/pecas/` ou as quatro novas (3.8). `descricao` é o texto gêmeo, para quem não vê o desenho |
| `citacao` | `{ "t": "citacao", "texto", "obra", "onde", "autor"?, "tradutor"?, "fonte" }` | `fonte` é id de `fontes`. Tradução nossa diz `"tradutor": "tradução do Aprendiz a partir de ..."` |
| `video`, `filme`, `livro` | `{ "t": "video", "video": "v-..." }` etc. | a mídia existe em `midias/` (do rascunho ou de `aprendiz/fonte/midias/`) |
| `lentes` | `{ "t": "lentes", "ordem"? }` | pede `lentes` no verbete |
| `debate` | `{ "t": "debate", "debate": id }` | pede `debates` no verbete |
| `fios` | `{ "t": "fios", "conexoes": [ids] }` | as ligações que o texto quer mostrar ali, no meio da leitura (lista não vazia). Todas as conexões do ponto já aparecem sozinhas em "Daqui para onde" (3.10): use o bloco só quando ajuda a ler |

Não valem no verbete: `aposta`, `jogo`, `exercicio`, `enquanto` (são da unidade, que tem ritmo de sessão). O "enquanto isso" do verbete é automático (seção 7 do plano).

### 3.3 Texto e afirmações: como convivem

É o mesmo jeito das unidades. O texto conta; as afirmações dizem de onde vem o que o texto conta.

- Cada bloco de texto lista em `afirma` as afirmações em que se apoia. A página põe a marca do grau ("conferido em parte", "leitura", "a tradição conta") ao lado do bloco e abre a afirmação inteira, com a fonte, num toque.
- O texto pode contar com as próprias palavras o que a afirmação diz, mas não pode dizer mais do que ela. O que não tem afirmação não entra no texto.
- Toda afirmação aparece em pelo menos um bloco (ou em `args.afirma` de uma peça).
- O texto do bloco não repete as ressalvas: elas ficam na afirmação.
- Frases curtas, uma ideia cada. O bloco de texto tem 1 a 3 parágrafos e, na tela do celular, cabe em uma ou duas rolagens. Não escreva "ao lado", "acima", "no mapa à direita": o desenho muda entre celular e computador.

**Tradição ou fato?** A pergunta é "isso aconteceu dentro da história, ou é algo que se pode conferir fora dela?".

| Escreva como | Quando | Exemplo de Hécate |
|---|---|---|
| `tradicao` | o que deuses, heróis e ancestrais fazem e dizem numa história contada, mesmo quando o poeta é conhecido (Hesíodo, Apolônio, Ovídio). `de_quem` diz o texto, a versão e a tradução | f1 (Teogonia), f2 (Hino a Deméter), f3 (Argonáuticas) |
| `fato` | o que se confere fora da história: o que um texto mostra do costume de quem o escreveu, quem escreveu o quê e quando, um templo, um objeto, uma lei, uma data. A obra entra como fonte `primaria` | f4 (o altar nas Vespas), f5 (a invocação na Eneida), f6, f7 |
| `leitura` | o que alguém interpreta; `de_quem` diz quem | f8 (Mead) |
| `disputa` | quando quem estuda (ou quem pratica e quem estuda) conta de jeitos diferentes; cada lado com fonte | f9, f11 |

Numa grande história de autor (nó do tipo `obra`, como Dom Quixote), o enredo é `fato` com a obra como fonte `primaria`. Numa história contada pela tradição (nó do tipo `historia`: Ilíada, Mahabharata, Popol Vuh), o enredo é sempre `tradicao`.

**A Wikipedia** serve para achar fontes e entra como fonte `secundaria`, mas nunca sustenta `alta` sozinha: o que só ela confirma fica `media`, com a ressalva de que as fontes dela não foram abertas. `alta` também pede uma fonte que se possa abrir (com `url`).

Afirmação (igual às unidades):

```json
{"id": "f1", "tipo": "tradicao", "texto": "...", "fonte": "s1", "certeza": "alta", "ressalva": "",
 "de_quem": "Hesíodo, Teogonia, versos 409 a 452, na tradução inglesa de H. G. Evelyn-White", "conferido_em": "2026-12-08"}
```

- `tipo`: `fato` (o que a fonte confirma), `leitura` (interpretação de alguém: `de_quem` diz de quem), `tradicao` (o que a tradição conta: `de_quem` diz qual texto, qual versão, qual povo), `disputa` (o que se discute: `lados` com 2 ou mais `{ texto, de_quem, fonte }`).
- `certeza`: `alta` (a fonte vista confirma o que está escrito; `ressalva` vazia), `media` (conferido em parte; a `ressalva` diz o que ficou de fora), `baixa` (de memória: a `ressalva` diz "de memória, sem fonte conferida"; de preferência, nem entra).
- `conferido_em`: a data do dia em que a fonte foi aberta (obrigatória em alta e media).

Quantidades:

| Tamanho | Seções | Afirmações | Cartões | Imagens | Ver e ler |
|---|---|---|---|---|---|
| completo | todas as do molde | 8 a 12 | 4 a 6 | 1 ou 2 (ou nenhuma, com `sem_imagem` e uma peça genérica que já exista) | 2 a 8 |
| curto | 3 ou 4 (seção 4) | 4 a 6 | 2 ou 3 | 0 ou 1 | 0 a 4 |
| resumo (faixa B) | sem arquivo | | | | |

O completo também traz uma peça (mapa local, linha do tempo, dois lados ou uma das novas) e as vozes quando houver.

### 3.4 Ids que nunca mudam

Bloco de texto (`b1`, `b2`...), cartão (`v-<no>-c<n>`), afirmação, fonte, conexão e mídia: depois de publicados, nunca mudam. Mudou a pergunta do cartão? Id novo.

### 3.5 Cartões

Ids `v-<no>-c1`, `v-<no>-c2`... Tipos: `pergunta { frente, verso, img? }`, `onde { frente, no }`, `conexao { conexao }`, `principio { principio }`. Não há `sua-resposta` (o verbete não tem aposta).

### 3.6 Vozes (o painel Ouvir)

O painel Ouvir fica fora das seções (a casca o põe na margem no computador e no fim da página no celular). Na ordem: a voz de dentro (quem pratica, a escola sobre si, a fundação do autor), a voz que leva o tema ao público (uma professora, um divulgador) e a voz de fora (a universidade, o centro de estudos, o crítico). A proposta dos pensadores (`/tmp/claude-0/s/657341038102/scratchpad/aprendiz/v4/pensadores/proposta.md`, seção 4) lista 55 vídeos com o oEmbed conferido em 08/12/2026 e diz, para cada um, se a voz é de dentro ou de fora.

```json
"vozes": [
  {"papel": "de_dentro", "video": "v-v4-bhagavad-gita-arieira", "por_que": "Uma escola de Vedanta explica o texto que ensina."},
  {"papel": "ao_publico", "video": "v-v4-bhagavad-gita-lucia", "por_que": "Uma professora de uma escola com doutrina própria lê o texto para o grande público."},
  {"papel": "de_fora", "video": "v-v4-mahabharata-univesp", "por_que": "Uma aula de universidade sobre o poema."}
]
```

- `papel`: `de_dentro`, `ao_publico` ou `de_fora`, nessa ordem. Uma coisa só por voz: `video`, `livro` ou `texto: { titulo, autor, url, visto_em }` (um texto público de dentro, como a página de um templo ou de uma escola, vale como voz de dentro). `por_que` diz por que ouvir e quem fala (a escola, o lugar de onde fala).
- O `papel` é o lugar de onde a pessoa fala **sobre este ponto**: a mesma professora é `de_dentro` no ponto da escola dela e `ao_publico` (ficha com `voz: "de_fora"`) no ponto de outra tradição.
- **Em fé viva ou refeita**, `vozes` fica vazia ou tem pelo menos uma de dentro e uma de fora. A voz que leva ao público não substitui nenhuma das duas. **Em qualquer ponto** (escolas com doutrina, autores sobre a própria obra), uma voz de dentro só entra com uma de fora.
- Onde não há voz conferida (Hécate, Atena, Zeus, Pachamama, a Ilíada), `"vozes": []`. Nada de vídeo sem autor no título, nem corte de terceiros, nem canal que não seja o da pessoa, da escola, da universidade ou do programa original.
- **Ficha do vídeo:** vai em `midias/<lote>.json` do seu lote, com o oEmbed refeito no dia (`oembed_em`) e o id `v-v4-<um ponto do seu grupo>-<nome>`. Se outro lote já fichou o mesmo vídeo, pode citar a ficha dele pelo id; se os dois ficharem ao mesmo tempo, o conferidor só dá uma nota e a costura junta. Se o vídeo já tem ficha em `aprendiz/fonte/midias/`, use aquele id.

### 3.7 Ver e ler

`[{ "filme": id } | { "livro": id } | { "video": id } | { "site": { "titulo", "url", "visto_em" } }]`, cada item com `por_que`. "Site" é para texto aberto (a tradução no Perseus, a ficha do museu).

### 3.8 As peças

Peças que já existem e servem ao verbete: `mapa-mundo`, `linha-local`, `rede`, `dois-lados`, `arvore`, `passo-a-passo`, `lentes` (args em `aprendiz/CONTRATO.md`, seção 8). Dentro de um verbete a peça recebe `dados = { atlas, verbete }` (a frente C ou D passa o verbete aberto).

Convenção dos args, que o conferidor segue: `fonte`/`fontes` = ids de fonte do verbete; `no`/`nos` = ids de ponto; `conexao`/`conexoes` = ids de conexão; `afirma` = ids de afirmação do verbete; `bloco`/`blocos` = ids de bloco do verbete; `img` = id de imagem.

**As quatro peças novas** ainda não existem (a frente D faz depois, em `css/d5.css`). O verbete já pode usá-las: até a peça existir, a casca esconde o quadro e a `descricao` vale como texto. Os args, fechados aqui:

| Peça | Args |
|---|---|
| `cinco-cenas` | `{ "cenas": [{ "bloco": id do bloco de texto da seção cinco-cenas, "titulo": até 40 letras, "img"?: id de imagem }] }` (exatamente 5, na ordem da história). A peça mostra cinco quadros, cada um com o título, o texto do bloco e a imagem; no celular, um por vez, com Anterior e Próxima |
| `quem-e-quem` | `{ "pessoas": [{ "nome", "outros_nomes"?: [..], "linha": até 140 letras, "no"?: id de ponto, "afirma"?: id }] }` (2 a 16). A `descricao` cita todos os nomes |
| `uma-linha-por-povo` | `{ "pergunta": texto, "linhas": [{ "povo", "no"?: id, "afirma": id de afirmação tradicao (o que o povo diz de si), "parecido"?: texto, "diferente"?: texto, "contato": "provado" \| "leitura" \| "nao-se-sabe", "conexao"?: id }] }` (2 a 12). Contato provado aponta a conexão documentada. A tabela da convergência |
| `linha-do-episodio` | `{ "de": ano, "ate": ano, "marcos": [{ "ano", "data"?: texto, "titulo": até 60 letras, "afirma"?: id, "no"?: id }], "lados"?: [{ "titulo", "afirma": [ids] }] }` (3 a 12 marcos, em ordem). Começo, meio e fim de um episódio, com os lados embaixo |

### 3.9 Exemplo (recorte de `verbetes/hecate.json`)

```json
{
  "v": 1, "no": "hecate", "lote": "g01-exemplo", "molde": "deus", "tamanho": "completo", "fe_hoje": "refeita",
  "nomes": ["Hekate", "Ἑκάτη", "Trívia", "Brimo", "Enódia"],
  "secoes": [
    {"id": "em-uma-frase", "titulo": "Em uma frase", "blocos": [
      {"t": "texto", "id": "b1", "texto": ["..."], "afirma": ["f1", "f5"]}]},
    {"id": "quem-e", "titulo": "Quem é, pela tradição", "blocos": [ ... ]}
  ],
  "afirmacoes": [ ... ], "cartoes": [{"id": "v-hecate-c1", "tipo": "pergunta", "frente": "...", "verso": "..."}],
  "vozes": [], "ver_e_ler": [{"site": {"titulo": "...", "url": "https://...", "visto_em": "2026-12-08"}, "por_que": "..."}],
  "perguntas": ["o-que-acontece-quando-morro"],
  "revisao_externa": {"pendente": true, "texto": "Ainda não lida por uma estudiosa da religião grega antiga nem por quem cultua Hécate hoje."},
  "fontes": [{"id": "s1", "titulo": "...", "tipo": "primaria", "url": "https://...", "visto_em": "2026-12-08"}]
}
```

### 3.10 Como a casca desenha o verbete

Para escrever sabendo onde cada coisa aparece. A casca reaproveita o leitor das unidades: **cada seção do verbete é desenhada como uma sessão de unidade, sem aposta nem relógio**, com os mesmos blocos, as mesmas marcas de grau e as mesmas fichas de mídia. Nada no verbete pede código que a unidade não tenha, a não ser o que está nesta lista:

| Lugar na tela | De onde vem |
|---|---|
| Topo | `titulo` do nó, "Outros nomes" (`nomes`), o selo do molde e do tamanho, `quando_txt` e `lugar` do nó, o selo `revisao_externa` |
| Índice das seções (à esquerda no computador; no alto, recolhido, no celular) | `secoes[].titulo`, na ordem; `#/p/<id>/<secao>` abre numa seção |
| Texto (no meio) | os blocos de cada seção, com a marca do grau de cada afirmação e a ficha dela num toque |
| Margem (à direita no computador; no fim no celular) | o mapa pequeno com o pino (`lat`, `lon` do nó), a régua com `inicio` e `fim` acesos, a `margem` dos blocos de texto e o painel Ouvir (`vozes`) |
| "Daqui para onde" (no fim e na margem) | automático: as conexões do ponto (documentadas e leituras do Aprendiz, separadas), os fios prontos que passam por ele, dois pontos de outro continente na mesma data e as unidades que o tocam. Ninguém escreve essa parte |
| "Para ver e ler" | `ver_e_ler` |
| Revisar | `cartoes`, que só entram na fila quando a pessoa marca o ponto como lido |

Por isso: não ponha no texto o que a casca já mostra (a data e o lugar no começo de toda seção, a lista de todas as conexões), e não escreva "ao lado" ou "no mapa acima". Peça nova só nas quatro de 3.8.

## 4. Os 7 moldes e as seções

Seção com id curto no arquivo (`"id": "quem-e"`); o nome completo, para falar dela, é `molde.id` (`deus.quem-e`). As seções vão na ordem da tabela, **com o título exato da tabela** (o conferidor confere): dois verbetes do mesmo molde se leem lado a lado. O que a seção tem de próprio vai no `titulo` dos blocos de texto ("A tocha no Hino a Deméter").

| Molde | Seções (id e título), na ordem |
|---|---|
| `cosmovisao` | `em-uma-frase` Em uma frase · `como-ve` Como vê o mundo · `deuses-e-seres` Deuses e seres · `historias` Histórias · `ritos-e-festas` Ritos e festas · `hoje` Hoje · `encontros` Encontros com outras visões · `discute` O que se discute |
| `deus` | `em-uma-frase` Em uma frase · `quem-e` Quem é, pela tradição · `historias` Histórias em que aparece · `culto` Culto, lugares e festas · `outros-povos` Nomes e rostos em outros povos · `hoje` Hoje · `discute` O que se discute |
| `historia` | `em-uma-frase` Em uma frase · `cinco-cenas` A história em cinco cenas · `quem-e-quem` Quem é quem · `quem-contava` Quem contava e como · `versoes` Versões e recontos · `por-onde-viajou` Por onde viajou · `o-que-tiraram` O que cada povo tirou dela · `onde-ver` Onde ver hoje · `discute` O que se discute |
| `episodio` | `em-uma-frase` Em uma frase · `quem` Quem · `por-que` Por quê · `comeco-meio-fim` Começo, meio e fim · `o-que-ficou` O que ficou · `quem-conta` Quem conta (cada lado) · `onde-ver` Onde ver hoje |
| `pessoa` | `em-uma-frase` Em uma frase · `cinco-datas` A vida em cinco datas · `o-que-fez` O que fez ou pensou · `com-quem` Com quem conversou · `o-que-ficou` O que ficou · `discute` O que se discute |
| `povo` | `em-uma-frase` Em uma frase · `onde-e-quando` Onde e quando · `como-vive` Como vive e crê · `historias` Histórias · `encontro` O encontro com os de fora · `hoje` Hoje, na voz deles · `discute` O que se discute |
| `convergencia` | `pergunta` A pergunta · `uma-linha-por-povo` Uma linha por povo · `contato` Contato provado ou só semelhança · `explicacoes` As explicações · `objecao` A objeção (a seção `explicacoes` traz difusão, herança comum, mente e acaso, cada uma com a objeção) |

**O curto** (faixa I) tem 3 ou 4 seções: o miolo do molde, sempre, e o resto só da lista "escolha". Em fé viva ou refeita, `hoje` entra no miolo. Assim todos os curtos do mesmo molde têm a mesma espinha:

| Molde | Miolo (sempre) | Escolha (até completar 4) |
|---|---|---|
| `cosmovisao` | `em-uma-frase`, `como-ve` (+ `hoje` em viva ou refeita) | `deuses-e-seres`, `historias`, `hoje`, `encontros`, `discute` |
| `deus` | `em-uma-frase`, `quem-e`, `historias` (+ `hoje` em viva ou refeita) | `culto`, `outros-povos`, `hoje`, `discute` |
| `historia` | `em-uma-frase`, `cinco-cenas` | `quem-e-quem`, `versoes`, `o-que-tiraram`, `discute` |
| `episodio` | `em-uma-frase`, `comeco-meio-fim`, `quem-conta` | `quem`, `por-que`, `o-que-ficou` |
| `pessoa` | `em-uma-frase`, `cinco-datas`, `o-que-fez` | `com-quem`, `o-que-ficou`, `discute` |
| `povo` | `em-uma-frase`, `como-vive`, `hoje` | `onde-e-quando`, `historias`, `encontro`, `discute` |
| `convergencia` | `pergunta`, `uma-linha-por-povo`, `contato`, `objecao` | nenhuma |

A seção `hoje` de um deus ou cosmovisão **extinta** (no completo ela existe sempre) diz o que ficou: museus, ruínas, nomes de lugares e dias da semana, o que outras fés herdaram. Nada de culto no presente sem fonte.

Regras de molde que o conferidor checa:

- **historia, A história em cinco cenas**: exatamente 5 blocos de texto, um por cena, na ordem da história, cada um com até 700 letras. Contados de verdade: quem faz o quê, onde, e o que muda. Se o nó é do tipo `historia` (o que a tradição conta: mito, epopeia, texto sagrado), cada cena se apoia numa afirmação `tradicao`, com a versão em `de_quem` ("Ilíada, canto 1, na tradução de ..."). Se o nó é do tipo `obra` (livro de autor), pode ser um `fato` cuja fonte é a própria obra (tipo `primaria`). Quando há versões que brigam, diga qual se conta e deixe as outras para `versoes`. Pode vir junto a peça `cinco-cenas` apontando os cinco blocos.
- **historia, Quem é quem**: a peça `quem-e-quem` (com a descrição citando todos os nomes) ou um bloco de texto com uma linha por personagem. Cada linha diz quem é e o que quer, sem contar o fim.
- **deus, Histórias em que aparece**: o enredo é sempre "a tradição conta" (pelo menos uma afirmação `tradicao`, com a fonte antiga).
- **episodio, Quem conta**: os dois lados (uma `disputa`, ou afirmações de quem conta de cada lado, com `de_quem` ou fonte diferentes). Número de mortos sempre como faixa, com quem estima.
- **convergencia, Uma linha por povo**: a peça `uma-linha-por-povo` (cada linha começa pela afirmação `tradicao` do povo) ou 2 blocos de texto ou mais. A seção `contato` diz, par a par, se houve contato provado ou só semelhança.
- **povo** e fé viva ou refeita: a seção `hoje` existe e se apoia em afirmações, no presente ("os guaranis são", não "eram").

## 5. Molde e tipo do nó; o que a integração acrescenta em `base.json`

| Molde | Tipos de nó que combinam |
|---|---|
| `cosmovisao` | `tradicao`, `escola`, `periodo` |
| `deus` | `divindade` (novo) |
| `historia` | `historia` (novo, para o que se conta: mito, epopeia, livro de contos, vida de santo), `obra` (para o livro de autor) |
| `episodio` | `evento`, `periodo`, `rota` |
| `pessoa` | `pessoa`, `lente` |
| `povo` | `povo` (novo), `lugar`, `lingua`, `escrita` |
| `convergencia` | `tema` (novo), `lente` |

O plano chamava o tipo novo de `convergencia`; aqui ele se chama `tema`, porque é isso que o ponto é (a criação, o dilúvio, o trapaceiro). Convergência é o molde da página.

Molde que não combina com o tipo é aviso (vira erro com `--estrito`): troque o tipo do nó ou o molde.

A frente A acrescenta em `base.json`, na integração (não edite agora):

- `tipos_no`: `divindade` ("deus ou ser"), `historia` ("grande história"), `povo` ("povo"), `tema` ("tema que corta o mundo").
- `regioes`: `{ "id": "artico", "nome": "Ártico", "continente": "mundo" }` (sámi, inuítes, povos do norte da Sibéria). O conferidor já aceita.
- `moldes`: os 7, com as seções da tabela da seção 4 (id, título, se o curto usa) e os tipos que combinam.
- `blocos_verbete`: a lista da seção 3.2; o bloco novo da unidade `verbete` (`{ "t": "verbete", "no", "secao" }`, que mostra uma seção de um verbete dentro de uma sessão).
- `papeis_voz`: `de_dentro`, `ao_publico`, `de_fora`.
- `pecas_genericas`: `cinco-cenas`, `quem-e-quem`, `uma-linha-por-povo`, `linha-do-episodio`.
- A regra do gerador para títulos de vídeo: `titulo_original` do vídeo fica fora da regra do travessão (e só ele; ver 6.e).

## 6. Conexões e mídias

### 6.a Conexões (`conexoes/<lote>.json`)

O mesmo formato de `aprendiz/fonte/conexoes/` (`aprendiz/CONTRATO.md`, seção 10), com o id `c-v4-<lote>-<nome>`:

```json
{"id": "c-v4-g01-exemplo-hecate-exu", "de": "hecate", "para": "exu", "tipo": "forma", "base": "leitura", "dirigida": false,
 "titulo": "...", "texto": "... sem contato provado ...", "fonte": {"titulo": "...", "url": "https://..."},
 "certeza": "media", "ressalva": "...", "de_quem": "Leitura do Aprendiz, a partir de ..."}
```

- `de` e `para`: ids da lista ou de `nos.json`. Pelo menos uma ponta é do seu grupo.
- `tipo`: um dos 15 de `base.json`. Entre histórias: `traducao` e `rota` quando viajou, `releitura` quando alguém recontou, `forma` ou `mesma-pergunta` quando só se parecem.
- `documentada`: pede `fonte` com título e url https, que mostra a ligação.
- `leitura` (selo "leitura do Aprendiz"): nunca `alta`; `de_quem` obrigatório ("Leitura do Aprendiz, a partir de..." ou o estudioso que propõe). O texto diz o que é parecido, o que é diferente e se houve contato.
- `forma`, `mesma-pergunta` e `contemporaneos` (documentadas ou leituras): o texto diz "sem contato provado".
- `aposta` (opcional): a pergunta que a pessoa tenta responder antes de ver a ligação.
- Um par de pontos, uma conexão (seção 1): o mesmo par com o mesmo tipo é erro; com outro tipo, aviso (o segundo tipo vai em `tipos2`). O conferidor olha `aprendiz/fonte/conexoes/` e todo o rascunho; entre dois lotes, fica a do grupo de número menor.
- `documentada` com a Wikipedia como única fonte fica `media`, nunca `alta`.
- Fios prontos são da costura: não escreva `fios` aqui.

### 6.b Mídias (`midias/<lote>.json`)

O mesmo formato de `aprendiz/fonte/midias/`, com prefixos novos e únicos no site todo: filme `f-v4-<no>-<nome>`, livro `l-v4-<no>-<nome>`, vídeo `v-v4-<no>-<nome>`, imagem `i-v4-<no>-<nome>` (o `arquivo` da imagem é igual ao id). `<no>` é o id de um ponto **do seu grupo** (o conferidor confere): assim dois lotes nunca inventam o mesmo id. Uma mídia pode servir a pontos de outros grupos: eles a citam pelo id (o verbete de Hécate usa a cratera `i-v4-demeter-cratera`).

- **Vídeo**: só entra se o oEmbed do YouTube responder 200 no dia (`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json`). `titulo_original` = o título exatamente como o oEmbed devolveu (pode ter travessão); `titulo` = o mesmo com o travessão trocado por dois pontos ou vírgula. `canal` como veio. Não assistido: `de: 0`, `ate` = a duração em segundos (a da proposta dos pensadores, ou a da página de busca), certeza `media`, ressalva "não assistido". `voz`: `de_dentro`, `de_fora` ou `neutra` (o lugar de onde a pessoa fala sobre o ponto principal da ficha; o `papel` no verbete pode refinar, 3.6).
- **Filme**: com o IMDb conferido (o catálogo do Whatch, `telas/catalogo.json` e `telas/dados.json`, ajuda) e a cena.
- **Livro**: autor, título, trecho, edição (com tradutor quando não é português), `texto_livre` quando há (Gutenberg, Internet Archive, Perseus), `voz`.
- **Imagem**: só de três lugares, com licença livre (Domínio público, CC0, CC BY x.x, CC BY-SA x.x):
  - Wikimedia Commons (`origem: "commons"`, `pagina`: `https://commons.wikimedia.org/wiki/File:...`);
  - The Met, Open Access (`origem: "met"`, `licenca: "CC0"`, `pagina`: a página do objeto; a ficha vem da API aberta `https://collectionapi.metmuseum.org/public/collection/v1/objects/<id>`, e a busca é `.../v1.1/search?q=...&hasImages=true`, porque a `/v1/search` saiu do ar);
  - Art Institute of Chicago (`origem: "aic"`, só `is_public_domain: true`, `licenca: "CC0"`).
  - Campos: `arquivo, largura, altura` (da de 1280), `alt` (o que se vê, 15 letras ou mais, sem interpretar: "uma mulher com uma tocha em cada mão"), `legenda` (o que é, de onde, quando, com "a.C." ou "d.C." sempre que o século puder confundir; quem identifica as figuras, se não for a ficha do museu), `autor`, `obra_data`, `licenca`, `licenca_url`, `origem`, `pagina`, `museu`?, `objeto`?, `modificada` (o que fizemos: "reduzida e convertida para webp"), `conferido_em`, `sem_figura`? (seção 7, regra 3).
  - Nada de imagem do British Museum (a licença deles no Commons é não comercial), nem de foto de rito fechado, transe, criança indígena ou corpo.

### 6.c Como baixar sem forçar

- O Commons responde 429 a servidores que pedem muito. Use as páginas normais (`/wiki/File:...`) para ler licença e autor, e baixe o arquivo pela `Special:FilePath/<nome>` ou pela miniatura num dos tamanhos padrão que a mensagem de erro indica, um arquivo por vez, com pausa de 10 segundos ou mais entre pedidos. Se vier 429, espere (minutos, não segundos) e tente uma vez mais; se não der, siga sem a imagem e anote em `sobre`. Não troque de endereço para escapar do limite, não finja navegador, não use outro serviço para baixar.
- O Met e o Art Institute servem a imagem direto (`images.metmuseum.org`, `www.artic.edu/iiif/2/<image_id>/full/1280,/0/default.jpg`).
- Guarde o original numa pasta de trabalho fora do repositório.

### 6.d Como converter

`cwebp` não existe aqui. Use o ImageMagick:

```bash
convert original.jpg -resize 640x\> -quality 80 rascunho/aprendiz-v4/img/i-v4-hecate-hekataion-640.webp
convert original.jpg -resize 1280x\> -quality 80 rascunho/aprendiz-v4/img/i-v4-hecate-hekataion-1280.webp
identify rascunho/aprendiz-v4/img/i-v4-hecate-hekataion-1280.webp   # largura e altura para a ficha
```

O `\>` só reduz: imagem menor que 1280 fica do tamanho dela (a ficha diz a medida real). Tamanho: meta de até 150 KB a de 640 e 450 KB a de 1280; acima de 250 KB e 700 KB é erro (baixe a `-quality` para 70 ou 60).

### 6.e Títulos de vídeo com travessão

O gerador de hoje recusa travessão em qualquer texto. Por isso: `titulo` limpo, `titulo_original` como veio. O conferidor só deixa o travessão em `titulo_original` de vídeo.

## 7. Regras de conteúdo (seção 5 do plano), e o que o conferidor checa

"Conferidor" = o `scripts/aprendiz-verbete.mjs` acusa sozinho. "Leitura" = quem escreve e quem confere olham; o conferidor não vê.

| n | Regra | Quem checa |
|---|---|---|
| 1 | **Voz de dentro primeiro em toda tradição viva.** Verbete de molde `cosmovisao` ou `deus` com `fe_hoje: "viva"` tem uma afirmação `tradicao` antes da primeira `leitura`, na ordem de leitura (seção por seção, bloco por bloco). A fonte de dentro (texto sagrado, catecismo, fala pública de quem pratica) vai com `tipo: "de-dentro"` ou `primaria`. As lentes de fora vêm depois, com o mesmo tamanho e a objeção de cada uma | conferidor (a ordem e as lentes); leitura (o tamanho) |
| 2 | **Segredo sagrado, nunca.** Tjurunga e objetos restritos, ritos fechados, cantos guardados, nomes que não se dizem, fundamentos de terreiro, a iniciação aborígine, o Hain além do que os selk'nam publicaram. Na Austrália, o aviso sobre nomes e imagens de pessoas mortas | leitura; o conferidor avisa quando a ficha da imagem fala de transe, corpo ou objeto restrito |
| 3 | **Nenhuma imagem figurativa do Profeta** (Muhammad e, por prudência, os outros profetas na arte islâmica). Nos pontos da lista `SEM_FIGURA` (muhammad, isla, corao, meca-hajj, cinco-pilares, sunitas-xiitas, suna, noite-viagem-ascensao, karbala, khadija, anjos, khidr, ira-xiita, arte-persa, ibn-arabi, rabia-basra-al-hallaj, males, layla-majnun, conferencia-passaros), toda imagem usada (`foto`, `olhe`, `img` de cartão, `img` nos args de uma peça) precisa de `"sem_figura": true` (caligrafia, arquitetura, mapa, objeto sem gente). No G7, toda ficha de imagem declara `sem_figura` (true ou false), para ninguém esquecer de olhar. Em qualquer ponto, ficha que fala do Profeta Muhammad, de Maomé ou do Miraj precisa de `sem_figura: true`. Miniatura persa com o Profeta, mesmo de rosto velado, não entra | conferidor |
| 4 | **Povos indígenas pelo que eles mesmos publicaram** (Kopenawa, Krenak, Munduruku, Kaká Werá, ISA, as organizações) e por etnografia com fonte, dizendo quem anotou e com que olho. Sem foto de rito fechado nem de criança, sem "tribo", no presente onde o povo vive. Molde `povo` tem a seção `hoje` e o selo | conferidor ("tribo", a seção hoje, o selo); leitura (o resto) |
| 5 | **Astrologia e esoterismo como cosmovisão e como história.** A tradição conta primeiro (o que é um signo, uma casa, uma sefirá, um arcano, de onde veio); a lente da ciência ao lado, com os testes que existem. Não diz que funciona, não zomba, não faz horóscopo, mapa natal nem tiragem. O tarô com a data certa | leitura; o conferidor avisa "horóscopo do dia", "seu signo", "mapa natal", "tiragem" |
| 6 | **Mito como "a tradição conta".** Todo enredo é `tradicao`, com a fonte antiga e a versão em `de_quem`. Nada de "os gregos acreditavam que" sem fonte: culto e crença são coisas diferentes | conferidor (cinco cenas, Histórias em que aparece, aviso em "acreditavam que") |
| 7 | **Pessoas vivas só pela obra pública**: sem data de nascimento, família, saúde ou opinião fora de obra publicada | leitura |
| 8 | **Nada de pessoal**: nenhum nome, gosto, viagem, fé ou frase de quem pediu a expansão, em arquivo, commit ou página. As prioridades vieram de alguém; o texto não diz isso | leitura |
| 9 | **Deuses de fés vivas não são "mitologia".** Shiva, Ogum, Pachamama, Amaterasu, Guanyin: "os devotos", no presente, com a seção `hoje` | conferidor (a seção hoje em viva e refeita; aviso em "mitologia" quando viva) |
| 10 | **Jesus histórico**: `yeshua` tem o que é fé (`tradicao`), o consenso dos historiadores (`fato`, com fonte) e o resto (`disputa`). `evangelhos` são os textos; a busca do Jesus histórico é o método | conferidor (os três tipos em yeshua) |
| 11 | **Orixás, inquices, voduns, guias da Umbanda**: só itãs e pontos já publicados (Prandi, Verger, Bastide, os próprios terreiros). Sem receita, sem fundamento, sem foto de transe. Selo "Ainda não lida por alguém de terreiro." em todo o G11 afro-brasileiro. Exu nunca como diabo sem dizer quem fez essa troca | conferidor (o selo do G11 em fé, aviso); leitura (o resto) |
| 12 | **Episódios com dois lados.** Cruzadas, conquistas, Guerra do Paraguai, Partição, Israel e Palestina, Bolívar, bandeirantes, Napoleão: a fonte de cada lado, `disputa` quando as versões brigam. Mortos sempre como faixa, com quem estima | conferidor ("Quem conta" com dois lados; aviso em número de mortos sem faixa) |
| 13 | **Shoah, genocídios e escravidão**: os nomes e as vozes de quem viveu; nenhuma comparação de tamanho entre dores; nenhuma imagem de corpo | leitura; aviso na ficha de imagem |
| 14 | **Escolas com doutrina** (Nova Acrópole, teosofia, Caibalion): as duas vozes, como a proposta dos pensadores detalha. O Caibalion com a data certa (1908) e a nota de que não é texto antigo | conferidor (o par de vozes quando `fe_hoje` é viva ou refeita); leitura |
| 15 | **Convergência não é prova.** Semelhança sem contato leva o selo (conexão `leitura`) e a frase "sem contato provado". As convergências inventadas e roubadas (Atlântida, a suástica, o mito ariano) têm ponto próprio | conferidor (leitura nunca alta, com `de_quem`; "sem contato provado" em forma, mesma-pergunta e contemporaneos) |
| 16 | **Palavras**, fora de citação: sem "primitivo", "pagão" (pagã, pagãos), "seita" na voz do Aprendiz, "tribo", "descobrimento" sem aspas. "Chakana" e outras tradições refeitas no século 20 com a data da invenção. Texto entre aspas ou em bloco `citacao` é citação | conferidor (as cinco palavras; avisa "selvagem", "tribal") |
| 17 | **Selos de leitura externa**: cosmovisão viva, deus de fé viva e povo saem com `{ "pendente": true, "texto": "Ainda não lida por <quem>." }`. Melhor dizer do que esconder | conferidor |
| 18 | **Texto**: sem travessão (— ou –) e sem hífen no lugar dele (" - "); sem `<`; "de memória" e "conferir" só dentro de `ressalva`; endereços só https; frases curtas, em português simples | conferidor (frases curtas: leitura) |
| 19 | **Grau honesto**: a Wikipedia nunca dá `alta` sozinha (afirmação, conexão ou nó); `alta` pede fonte com endereço | conferidor |

Outras coisas que o conferidor checa: o esquema do verbete (campos, molde, seções na ordem e com o título do molde, o miolo e a escolha do curto, `nomes` sem repetir o título, blocos), as contagens por tamanho, afirmações (tipo, certeza, ressalva, `de_quem`, disputa com dois lados, fonte que existe, `conferido_em`), fontes (tipo, https, `visto_em`), cartões (ids, tipos, referências), vozes (ordem, par em fé), ver e ler, as peças (que existem, args, as quatro novas), mídias (ids, licenças, os dois arquivos de imagem, medidas e peso), conexões (pontas que existem, regras de leitura, duplicatas), remendos de nós (campos, região, domínio, tipo, lat e lon, datas, resumo até 200 letras, novo que não colide com `nos.json`, "existe" que existe, um dono por nó) e que todo ponto do lote está na lista com o mesmo grupo. Faixa e tamanho que não batem, molde que não combina com o tipo, domínio e região diferentes da lista: aviso (a lista é provisória; o domínio e a região só dão NOTA). Imagem em `img/` sem ficha é erro.

## 8. Como trabalhar

1. **Leia** o ponto na lista e o que já existe dele em `aprendiz/fonte/nos.json` e nas unidades (`grep -l '"<id>"' aprendiz/fonte/u/*.json`). Não repita o que uma unidade já diz: ligue.
2. **Pesquise abrindo as fontes de verdade** (WebFetch, WebSearch, curl). Prefira texto primário aberto: Perseus (`www.perseus.tufts.edu`, traduções com licença CC BY-SA), Project Gutenberg, Internet Archive (`archive.org/stream/<id>/<arquivo>_djvu.txt` traz o texto), Stanford Encyclopedia of Philosophy, Internet Encyclopedia of Philosophy, fichas de museu (API do Met, do Art Institute), SciELO. Wikipedia só como fonte secundária, com certeza `media` e a ressalva de que as fontes dela não foram abertas.
3. **Hosts que barram robôs não se contornam**: BnF e Gallica recusam a conexão; en.wikisource, gutendex, Folger, British Library, BMCR, JSTOR, theoi.com e outros dão 403 no proxy; a página de vídeo do YouTube pede verificação de robô (o oEmbed funciona). Siga sem eles e diga na ressalva o que não foi aberto. Para pedir um host novo, anote no `sobre` do verbete; a costura decide.
4. **Grau**: `alta` só quando a fonte vista confirma o que está escrito, palavra por palavra no sentido. `media` quando confirma em parte: a ressalva diz o que ficou de fora (a data, o número, o nome). `baixa` só com a ressalva "de memória, sem fonte conferida", e de preferência nem entra.
5. **`conferido_em` e `visto_em`** com a data do dia em que a fonte foi aberta.
6. **Datas** no formato do nó (anos inteiros com sinal). **lat/lon** do lugar mais representativo. **Resumo** até 200 letras.
7. **Escreva** o nó, o verbete, as mídias e as conexões; baixe e converta as imagens. Marque os `porta` do grupo e mande os `pedidos` (seção 1).
8. **Confira**: `node scripts/aprendiz-verbete.mjs --lote <lote> --estrito`. Para um ponto só: `--so <id>`. Corrija até zerar.
9. **Não rode o gerador** (`scripts/aprendiz-atlas.mjs`) a não ser com `--conferir`, e não faça commit: a costura faz.

Cada grupo roda em duas passagens: pesquisa (escreve e marca o grau) e conferência (outro agente reabre cada fonte e rebaixa o que não confirmar). Nada sai da pesquisa direto para o atlas.
