# Aprendiz, volta 3: "Os porquês" (desenho)

Escrito em 08/12/2026. Vale como contrato da volta 3 para as frentes B, D5 e D6 e para os grupos G7 a G10. Onde este desenho e o `aprendiz/CONTRATO.md` discordarem, vale o CONTRATO para o que já existe e este desenho para o que é novo.

Tudo o que aqui se diz de autores e de fés é **plano de pesquisa, não texto conferido**. Nenhuma frase deste arquivo entra numa unidade sem que o grupo abra a fonte. O que a fonte não confirmar entra como `media` ou `baixa`, com ressalva, ou sai.

Ids fixos (não mudam depois de publicados): `u28-marx`, `u29-weber`, `u30-durkheim`, `u31-eliade-otto`, `u32-geertz`, `u33-harris`, `u34-boyer`. Números 28 a 34. Jogo de fim de unidade: id `jl`.

---

## 1. A pergunta e o fio

**Pergunta da volta:** "Por que cada uma é como é?"

A volta 1 mostrou o mapa. A volta 2 mostrou como as ideias viajam. A volta 3 pega poucas coisas já vistas e pergunta o porquê, sete vezes, cada vez com uma teoria diferente. O fio é este: **os mesmos quatro casos passam pelas sete lentes**. Quem estuda vê o terreiro de Umbanda sete vezes e percebe que cada lente acende uma parte e deixa outra no escuro.

Três regras atravessam a volta:

1. **A voz de quem pratica vem primeiro**, com o mesmo tamanho da explicação. Sempre.
2. **Nenhuma lente ganha.** Cada unidade traz a objeção mais forte que a lente recebe, e uma delas vem sempre de dentro da fé.
3. **A lente também tem data e lugar.** Cada teoria é um ponto do atlas, com âncora, chão e "enquanto isso", como qualquer outra unidade. Marx escreve em Paris em 1844. Isso também se explica.

### Por que esta ordem

A ordem é a do tempo (1844, 1905, 1912, 1917, 1966, 1974, 2001). Ao contrário da volta 2, aqui a ordem dos números e a das datas é a mesma. E ela é também uma conversa:

| N | Unidade | Ano | O que ela responde |
|---|---|---|---|
| 28 | Com Marx | 1844 | Abre: a fé nasce da vida material e de quem manda nela. |
| 29 | Com Weber | 1905 | Responde a Marx: uma crença também muda a economia. |
| 30 | Com Durkheim | 1912 | Nem classe nem ideia: o grupo adora a si mesmo. |
| 31 | Com Otto e Eliade | 1917 | Contra os três: o sagrado é coisa própria, não sinal de outra. |
| 32 | Com Geertz | 1966 | Caminho do meio: ler os sentidos de dentro, sem precisar crer nem desmontar. |
| 33 | Com Harris | 1974 | Contra Geertz, de volta a Marx com a ecologia: por trás do tabu há uma conta. |
| 34 | Com Boyer | 2001 | Muda a pergunta: por que qualquer uma delas é fácil de pensar? Fecha e volta à U1. |

Marx, Weber e Durkheim são os clássicos: três jeitos de dizer que a fé fala de outra coisa (trabalho, conduta, grupo). Otto e Eliade são a recusa: reduzir é perder. Geertz, Harris e Boyer são as respostas do século 20: sentido, matéria, mente. Boyer fecha porque a lente dele já apareceu na U1 (`lente-cognitiva`, aberta em "A mão na parede"). A trilha termina onde começou, na parede de Chauvet, com sete jeitos de olhar para ela.

### As sete teorias e as seis lentes de `base.json`

As seis lentes de `base.json` **não mudam** (o gerador confere a lista e a ordem). A volta 3 não pede lente nova. Ela pede um dicionário novo, **`teorias`**, dentro da volta 3 em `trilha.json` (seção 5.1), que liga cada teoria a uma das seis:

| Teoria (`id`) | Unidade | Lente de base | Nó do atlas |
|---|---|---|---|
| `marx` | u28-marx | `ecologia` (Ecologia e economia) | `lente-marx` |
| `weber` | u29-weber | `sociologia` | `lente-weber` |
| `durkheim` | u30-durkheim | `sociologia` | `lente-durkheim` |
| `otto-eliade` | u31-eliade-otto | `historia` (como a U1 já fez) | `lente-eliade-otto` |
| `geertz` | u32-geertz | `antropologia` | `lente-geertz` |
| `harris` | u33-harris | `ecologia` | `lente-harris` |
| `boyer` | u34-boyer | `cognitiva` | `lente-cognitiva` |

Duas lentes de base aparecem duas vezes (sociologia e ecologia). É de propósito: a pessoa vê que "sociologia" não é uma resposta só.

Em cada unidade, o campo `lentes` tem **três cartas**: `tradicao` primeiro (a voz de quem pratica, sobre os quatro casos), a lente da unidade, e uma terceira das seis que carrega a objeção principal (a "contra-lente", dita em cada unidade abaixo). A regra de fé (3 lentes ou mais, tradição primeiro, `diz` da tradição com 80% ou mais do tamanho médio, todas com objeção) passa a valer para toda unidade da volta 3, mesmo com `dominio: "lente"`.

Todas as sete: `dominio: "lente"`, `dominios2: ["fe", ...]`, `volta: 3`.

---

## 2. Os casos que voltam

Quatro casos, quatro continentes. Os ids são fixos.

| `id` | Caso | Nó | Onde | Continente |
|---|---|---|---|---|
| `terreiro` | O terreiro de Umbanda | `umbanda` (aberto, U9) | Rio de Janeiro e Niterói, desde 1908 | Américas |
| `reforma` | A Reforma | `reforma` (aberto, U19) | Wittenberg, 1517 | Europa |
| `vaca` | A vaca sagrada | `vaca-sagrada` (novo) | Norte da Índia | Ásia |
| `tanna` | John Frum, em Tanna | `john-frum` (novo) | Ilha de Tanna, Vanuatu, desde c. 1940 | Oceania |

Por que estes: o terreiro e a Reforma já foram estudados (U9 e U19), então a pessoa volta a algo que conhece. A vaca é o caso do próprio Harris e traz a Índia. Tanna fecha o buraco da Oceania e é um caso que quase todas as teorias comentaram (Worsley com Marx, o próprio Eliade, o próprio Harris). A África não tem caso próprio: entra nos "enquanto isso" e nas objeções (Evans-Pritchard entre os azande, Ifá).

Casos que aparecem **só numa unidade**, como exemplo da casa: Elêusis (U31), Bali (U32), o tabu do porco (U33), os arrernte (U30, pelo texto de Durkheim, com os cuidados da seção 8), a mão de Chauvet e o homem-leão (U34).

Cuidado de nome: "culto da carga" é rótulo de fora e é contestado. Na tela o caso se chama "John Frum, em Tanna". O rótulo aparece uma vez, com a crítica (Lindstrom).

### A voz de quem pratica (vem antes de qualquer célula)

| Caso | O que quem pratica diz (a procurar na fonte) | Onde procurar |
|---|---|---|
| `terreiro` | Vai-se ao terreiro falar com os guias (caboclos, pretos-velhos), receber o passe e praticar a caridade. Os guias existem e trabalham. | As fontes de dentro da U9 (congresso de 1941, relatos sobre Zélio); federações umbandistas de hoje. |
| `reforma` | O cristão é justificado só pela fé. A consciência está presa à Palavra de Deus, não ao papa nem ao concílio. | Lutero, *Da liberdade do cristão* (1520); a resposta em Worms (1521); as fontes da U19. |
| `vaca` | A vaca é mãe: dá leite como a mãe deu. Protegê-la é proteger toda vida que não fala (ahimsa). | Gandhi, "Hinduism", *Young India*, 6 de outubro de 1921 (mkgandhi.org ou gandhiheritageportal.org); um texto hindu de hoje. |
| `tanna` | John prometeu voltar. Quem guarda o kastom (o costume: a kava, a dança) contra a missão e o governo colonial terá fartura. | Reportagem com seguidores em Tanna (Smithsonian Magazine, "In John They Trust", 2006); Lamont Lindstrom, verbete "Cargo cults", Open Encyclopedia of Anthropology (acesso livre). |

### A tabela caso × lente (o que a U34 mostra)

A voz não é copiada sete vezes igual. Cada unidade escolhe, nas mesmas fontes de dentro, o trecho que mais fala à pergunta daquela lente (diante de Harris, o que o hindu diz sobre obedecer; diante de Durkheim, a quem o umbandista diz que reza). Não se inventa réplica: só o que a fonte de dentro diz. A coluna "Quem pratica diz" da tabela usa a voz da U34.

Cada célula é **uma frase de leitura**, com `de_quem`. Na página ela vem da afirmação da unidade (seção 5.1), não deste arquivo. As frases abaixo são o alvo da pesquisa de cada grupo.

| Lente | Terreiro de Umbanda | A Reforma | A vaca sagrada | John Frum, em Tanna |
|---|---|---|---|---|
| **Marx** (u28) | Quem manda na fé dos de baixo? Os vencidos da história (o preto-velho, o caboclo) são quem cura: consolo e protesto. Mas a Umbanda que se organiza nos anos 1930 e 1940 se "limpa" para ser aceita, e a ordem do país entra no terreiro (leitura de Ortiz). *Aplicação.* | Engels, 1850: a briga de teologia é a forma que a luta de classes tinha. Príncipes ficam com as terras da Igreja; Müntzer e os camponeses pedem mais e são mortos. | Marx, 1853, nos artigos sobre a Índia: o homem "de joelhos" diante da vaca é sinal de sujeição. A ideia sagrada segura a ordem das castas. | Worsley, 1957: o movimento junta aldeias que viviam separadas contra o colono e a missão. É política nascendo em língua religiosa. *De um herdeiro (Worsley), não de Marx.* |
| **Weber** (u29) | Magia e ética: no terreiro pede-se ajuda para esta vida (saúde, trabalho, amor), caso a caso. O mundo ali segue encantado, e não nasce uma conduta metódica para a vida inteira. *Aplicação.* (A rotina do carisma fica só em Tanna.) | A vocação: trabalhar com método vira dever religioso. A dúvida sobre a salvação empurra para a ascese no mundo. Afinidade com o espírito do capitalismo. | *A religião da Índia* (1916): carma e dharma amarram cada um ao dever da sua casta. A vaca marca a fronteira do puro. | Um profeta carismático promete salvação neste mundo. O carisma pede prova; sem a prova, vira rito anual e partido. *Aplicação.* |
| **Durkheim** (u30) | A gira é efervescência: o grupo junto sente uma força maior que cada um. Os guias são a imagem que o Brasil faz de si. | *O suicídio* (1897): o livre exame afrouxa o laço do grupo. A Reforma ergue o indivíduo como coisa sagrada. | Sagrado é o que se põe à parte e se cerca de proibições. A vaca é emblema: defendê-la é dizer "nós". | Um grupo ameaçado se refaz no rito: marcha, bandeira, dia marcado. Tanna volta a ser uma comunidade moral. |
| **Otto e Eliade** (u31) | O terreiro é espaço separado, com porteira e centro (o congá). A gira abre um tempo forte. O transe é encontro com o que assusta e atrai. | Otto lê em Lutero o Deus que faz tremer. A Reforma tira o sagrado das imagens e das relíquias e o põe na Palavra. | Hierofania: o sagrado se mostra numa coisa comum, que continua sendo o que é. | Eliade, 1962: o mito da volta dos mortos e do mundo que recomeça. Fim do tempo velho, começo do novo. |
| **Geertz** (u32) | Ler a gira como um texto. Os guias dizem como o mundo é e como agir nele (modelo de e modelo para). | Troca de símbolos: da imagem para a palavra, da missa para o sermão. Um novo jeito de viver e uma nova visão do mundo se confirmam um ao outro. | O mesmo símbolo, cenas diferentes: a vaca do camponês, a do sacerdote e a do militante da "proteção" não querem dizer a mesma coisa. Ler quem usa o símbolo, onde e diante de quem. *Aplicação.* (Não repetir a voz hindu: a voz diz o que a vaca é; a lente pergunta como o sentido se faz.) | "Carga" e "kastom" são palavras para pôr ordem num mundo virado pela guerra. E "culto da carga" diz muito de quem olha (Lindstrom). |
| **Harris** (u33) | A conta de quem vai: consulta sem preço fixo, cura perto de casa, uma rede para quem chega pobre à cidade (a lente `ecologia` da U9, com Prandi). Aqui a pergunta é o custo e o ganho de cada um, não quem manda (isso é Marx). *Aplicação.* | Do livro de 1974: a caça às bruxas, católica e protestante, põe a culpa da fome na vizinha e desvia a raiva de quem passava fome. Sobre a Reforma em si Harris quase não escreve. *Do autor só a parte das bruxas; o resto é aplicação, dita como tal.* (Príncipes e terras da Igreja ficam com Engels.) | O artigo de 1966: o boi puxa o arado, o esterco é fogo e adubo. Quem come a vaca na seca não planta na chuva. O tabu protege o camponês. | "Carga fantasma" (1974): a carga é coisa de verdade. Em 1942 navios e aviões descarregaram na região mais bens do que as ilhas tinham visto, e ninguém viu a fábrica. Perguntar de onde vem aquilo, e tentar fazer vir, é sensato. |
| **Boyer** (u34) | Espíritos são pessoas comuns com uma coisa a menos (o corpo) e uma a mais: sabem o que importa de você. Por isso são fáceis de pensar e de lembrar. | A "tragédia do teólogo": a doutrina limpa santos e magia, e a religião intuitiva volta. Whitehouse: o modo da repetição e do sermão. | Pureza e contágio: a mente tem um sistema de precaução contra o que contamina. Um tabu assim se aprende de uma vez. | Sorte e azar pedem um "quem": a mente explica a fartura e a falta por alguém que dá ou retém, e trata os antepassados como parceiros de troca. (O agente quase comum fica no terreiro.) *Aplicação.* |

Sete lentes × quatro casos = 28 células, mais as quatro vozes. Na U34 a tabela ganha uma **oitava linha**, vazia: "E você?".

**Duas espécies de célula (regra nova, da crítica).** Só umas 9 das 28 são coisa que o próprio autor escreveu sobre aquele caso: Engels sobre a Reforma e Marx sobre a vaca; Weber sobre a Reforma e a Índia; Durkheim sobre os protestantes; Otto sobre Lutero e Eliade sobre os movimentos da Melanésia; Harris sobre a vaca, Tanna e as bruxas. As outras são **aplicação**: alguém pegou a lente e olhou o caso. Cada célula leva o campo `origem` em `casos` (seção 5.1): `autor` (o autor escreveu; `de_quem` é ele, com a obra), `herdeiro` (outro estudioso usou a lente; `de_quem` é esse estudioso: Worsley, Ortiz, Lindstrom, Prandi) ou `aprendiz` (ninguém achado: `de_quem` "Aprendiz, com a lente de X", grau `media` ou `baixa`, selo "leitura do Aprendiz"). Nunca se põe na boca de Marx, Weber, Durkheim, Geertz, Harris ou Boyer o que eles não escreveram. A tabela mostra a marca em cada célula. Se a fonte não der nem para a aplicação, a célula fica com "Esta lente não tem o que dizer aqui, e isso também é resposta", e conta.

**Teste de repetição (c).** Antes de fechar, o G10 lê cada coluna de caso de cima a baixo. Duas células que digam a mesma coisa com outras palavras: uma troca. Pares que este desenho já separou: Marx e Harris no terreiro e em Tanna (quem manda × a conta de cada um), Weber no terreiro e em Tanna (magia × rotina do carisma), Boyer no terreiro e em Tanna (agente × troca), Geertz e a voz hindu na vaca.

---

## 3. As unidades

Forma comum a todas (além do que o CONTRATO pede):

- **Sessões:** 7, salvo dito. A última é `mao` e termina com o jogo `jl`.
- **Uma sessão "Os casos"** (`ideia`), com um bloco `texto` por caso. Em cada bloco, o primeiro parágrafo é a voz de quem pratica e o segundo é a lente. Depois, o bloco `lentes`.
- **Afirmações:** de 13 a 15 (o gerador trava em 15 e B não muda isso). Oito são dos casos (para cada caso, uma `tradicao` e uma `leitura`); sobram de 5 a 7 para a teoria e o autor, e elas têm prioridade nesta ordem: o texto-âncora, a objeção principal como `disputa`, o cuidado de conteúdo da unidade. Na U33 a vaca é caso e também o centro da unidade: as afirmações 1 e 2 servem de `diz` e `voz`, e sobram duas vagas.
- **Campo novo `casos`** (seção 5.1), com as quatro entradas.
- **Jogos:** uma `aposta` na porta, três jogos (`imagine`, `cartas`, `escreva` ou `desenhe`) e o `jl`. O teste pede 4 além do `jl`. Os três jogos ficam nas sessões 2 a 5; a última sessão tem o exercício e o `jl`, para caber em 30 minutos.
- **Carga (h):** a sessão "Os casos" tem quatro blocos curtos (voz e lente, dois parágrafos de até 70 palavras cada) e o bloco `lentes`. Nada mais entra nela. Se não couber em 30 minutos, corta-se texto, não voz.
- **Cartões:** de 8 a 10: dois `onde`, dois `conexao`, um `principio`, um `sua-resposta` (a aposta da porta, aos 21 dias) e de dois a quatro `pergunta`. Ids `k1` a `k10`.
- **Mídias:** 2 filmes, 2 a 4 livros (um deles o texto do autor, com tradutor), 2 a 4 vídeos (um `de_dentro` e um `de_fora`), 4 a 6 imagens. Os títulos abaixo são ideias: o grupo confere (IMDb, edição, oEmbed do dia). Filme que já está noutra unidade não se repete.
- **Imagens:** retratos em domínio público quando houver (Marx, Weber, Durkheim; Otto a conferir). Eliade, Geertz, Harris e Boyer provavelmente não têm retrato livre: não entram. Nenhuma foto de rito fechado, de transe, de povo aborígene, de objeto secreto. Nenhuma imagem figurativa do Profeta.

### U28 · `u28-marx` · Com Marx: o suspiro e o ópio

- **Pergunta:** "A fé consola quem sofre ou segura quem poderia se levantar?"
- **Lente:** `ecologia`. Contra-lente: `sociologia` (Weber: a ideia também move a conta).
- **Âncora:** nó `lente-marx`, Paris, 1844. Abre com o parágrafo da *Introdução à Crítica da Filosofia do Direito de Hegel* (Anais Franco-Alemães, fevereiro de 1844).
- **Sessões:**
  1. `porta`: a frase famosa, sozinha, por uma tela só. Aposta: "Quem escreveu isto estava com raiva de quem crê ou de quem faz sofrer?" Depois, **na mesma sessão**, a cena `frase-inteira` e o bloco `citacao` com o parágrafo todo, obra, ano e tradutor. Fora desta tela a frase nunca anda sozinha: nem em cartão, nem em título, nem na busca, nem como trecho do Troque a lente (o teste confere que todo texto com "ópio" traz também "suspiro").
  2. `chao` "Paris, 1844": o exílio, Feuerbach (1841), o ópio como remédio de farmácia na época (a conferir), as fábricas. `linha-local`. Enquanto isso.
  3. `ideia` "De cabeça para baixo": a vida material e o que se ergue sobre ela; ideologia; a imagem da câmara escura (*A ideologia alemã*). Peça `dois-lados`.
  4. `ideia` "Os casos": os quatro, voz primeiro. Engels e a guerra dos camponeses. Bloco `lentes`.
  5. `ideia` "A fé que levanta": as objeções e os herdeiros. Müntzer, a teologia da libertação (Medellín, 1968; Gutiérrez, 1971), Gramsci sobre a religião do povo. Weber vem aí.
  6. `casa`: filmes, livros, debate.
  7. `mao`: exercício (contar a frase inteira a alguém, em cinco linhas), jogos, fios, `jl`.
- **Afirmações previstas (13):** (1) o parágrafo de 1844, inteiro, `fato`; (2) "suspiro da criatura oprimida" vem antes de "ópio", `fato`; (3) Marx deve a Feuerbach a ideia de que o homem faz a religião, `fato`; (4) ópio era remédio comum em 1840, `fato` (provável `media`); (5) a religião como protesto e como consolo ao mesmo tempo, `leitura` (Löwy); (6 a 13) os quatro casos, `tradicao` e `leitura` (Engels 1850; Marx 1853; Worsley 1957; Ortiz ou Bastide); mais, se couber, (14) `disputa`: a fé segura ou levanta (Marx de 1844 de um lado; Gutiérrez ou Löwy do outro).
- **Enquanto isso:** `taiping` (novo; China, 1850 a 1864: uma fé nova vira guerra camponesa, e Marx escreveu sobre ela) e `candomble` (Brasil, anos 1830: os primeiros terreiros da Bahia).
- **Princípios:** (p1) "Antes de julgar uma crença, pergunte a quem ela serve e de onde vem o pão de quem crê." Objeção: quem crê não é só estômago; a mesma fé serviu a senhores e a revoltosos. (p2) "Uma frase famosa quase sempre é metade de um parágrafo." Objeção: o contexto explica, mas não desfaz o que a frase fez no mundo depois.
- **Vozes de dentro:** as quatro dos casos, e um teólogo da libertação (obra pública) dizendo que a fé manda mudar o mundo.
- **Objeção principal:** a fé também levanta. E quem crê não se reconhece como "enganado".
- **Cena:** `frase-inteira` (`aprendiz/pecas/frase-inteira.js`, D5). Mostra a frase famosa sozinha. A cada passo entra uma frase vizinha do parágrafo, e uma linha diz o que mudou no sentido. No fim, o parágrafo inteiro e duas perguntas. Args: `{ "titulo"?, "frases": [{ "texto", "nota"? }] (3 a 8, na ordem do parágrafo), "famosa": índice, "obra", "onde", "tradutor", "fonte": id, "perguntas"?: [textos] }`. Sem animação além da entrada de cada frase; com movimento reduzido nasce inteira, com a famosa marcada.
- **Peça genérica:** `dois-lados` (embaixo, a vida material; em cima, as ideias), e `linha-local`.
- **Mídias pensadas:** filmes *O Jovem Karl Marx* (2017) e *Deus e o Diabo na Terra do Sol* (1964); livros: Marx, a Introdução de 1844 (tradução brasileira com tradutor dito; texto livre em marxists.org a conferir), Engels, *As guerras camponesas na Alemanha*, Michael Löwy sobre marxismo e religião; vídeos: uma aula de fora e uma fala de dentro (teologia da libertação).
- **Debate:** d1, com *Deus e o Diabo*: "A fé segura" × "A fé levanta".
- **Selo:** "Ainda não lida por alguém de terreiro nem por um teólogo da libertação."

### U29 · `u29-weber` · Com Weber: a ideia que muda a conta

- **Pergunta:** "Uma crença pode mudar a economia de um povo?"
- **Lente:** `sociologia`. Contra-lente: `ecologia` (a conta vem antes da ideia).
- **Âncora:** nó `lente-weber`, Heidelberg, 1905. Abre com os conselhos de Benjamin Franklin ("tempo é dinheiro") que Weber cita no começo de *A ética protestante*.
- **Sessões:**
  1. `porta`: os conselhos de Franklin sem o nome. Aposta: "Quem escreveu: um pastor, um banqueiro ou um impressor?"
  2. `chao` "Heidelberg, 1904": a Alemanha de duas confissões, a viagem aos Estados Unidos (1904), o debate com Marx. `linha-local`. Enquanto isso.
  3. `ideia` "A vocação": Lutero e o Beruf, Calvino e a predestinação, a ascese que sai do mosteiro. Cena `elos`.
  4. `ideia` "Carisma, rotina, desencanto": o dom do profeta, o que acontece quando ele morre, o mundo sem magia. A Índia e a China vistas de Heidelberg.
  5. `ideia` "Os casos": os quatro, voz primeiro. Bloco `lentes`.
  6. `casa`.
  7. `mao`: exercício (um dia seu, hora a hora: o que nele é dever sem ninguém mandar?), jogos, fios, `jl`.
- **Afirmações previstas (13):** (1) Weber abre com Franklin, `fato`; (2) "afinidade", não causa única: ele diz que não quer trocar o materialismo por um espiritualismo de mão única, `fato`; (3) a predestinação e a busca de sinais, `leitura` (Weber); (4) carisma e rotinização, `leitura` (Weber, *Economia e sociedade*); (5) `disputa`: a tese vale? (Weber de um lado; Tawney, e Becker e Woessmann com a alfabetização, do outro); (6 a 13) os casos.
- **Enquanto isso:** `pentecostalismo` (Los Angeles, 1906: carisma puro, no ano seguinte ao livro) e `canudos` (novo; Bahia, 1893 a 1897: um profeta, uma cidade, um exército).
- **Princípios:** (p1) "Ideias não mandam no mundo, mas às vezes mudam os trilhos por onde os interesses correm." Objeção: é difícil provar; o capitalismo já existia em cidades católicas. (p2) "Todo dom vira cargo." Objeção: há tradições que guardam o dom sem virar repartição (as casas de terreiro, os mestres sufis).
- **Vozes de dentro:** as quatro, e um puritano falando de vocação com as próprias palavras (Richard Baxter, que Weber cita).
- **Objeção principal:** a ordem pode ser a inversa (primeiro o comércio, depois a ética), e Weber leu a Índia e a China de longe, sem as línguas.
- **Cena:** `elos` (`aprendiz/pecas/elos.js`, D5). Uma corrente de 4 a 6 elos, da doutrina ao escritório. Tocar num elo mostra o texto dele; tocar na junta entre dois elos mostra a objeção àquele passo ("aqui a corrente aguenta?"). Args: `{ "titulo"?, "elos": [{ "id", "titulo", "texto", "fonte": id }] (4 a 6), "juntas": [{ "entre": [idA, idB], "objecao", "de_quem", "fonte": id }], "fim"?: texto }`. Elo sem fonte não entra.
- **Peça genérica:** `mapa-mundo` (onde Weber olhou: Genebra, Holanda, Nova Inglaterra, a Índia, a China) e `linha-local`.
- **Mídias pensadas:** filmes *A Festa de Babette* (1987) e *Sangue Negro* (2007); livros: Weber, *A ética protestante e o "espírito" do capitalismo* (edição brasileira com tradutor), Antônio Flávio Pierucci sobre o desencantamento; vídeos a achar.
- **Debate:** d1, com *A Festa de Babette*: "A regra dá sentido" × "A regra seca a vida".
- **Selo:** "Ainda não lida por alguém de terreiro nem por um pastor reformado."

### U30 · `u30-durkheim` · Com Durkheim: a sociedade no altar

- **Pergunta:** "Quando um grupo adora, o que ele adora?"
- **Lente:** `sociologia`. Contra-lente: `antropologia` (quem foi a campo viu outra coisa).
- **Âncora:** nó `lente-durkheim`, Paris, 1912. Abre com a definição de religião de *As formas elementares da vida religiosa*.
- **Sessões:**
  1. `porta`: um pano colorido. Por que dói ver queimar uma bandeira? Aposta.
  2. `chao` "Paris, 1912": o filho de rabino, o caso Dreyfus, a lei de 1905 que separa Igreja e Estado. Um livro sobre a Austrália escrito sem sair de Paris. Enquanto isso.
  3. `ideia` "Sagrado e profano": a definição, a comunidade moral.
  4. `ideia` "A festa": a efervescência, o emblema. Cena `efervescencia`. A Revolução Francesa e as suas festas, que o próprio Durkheim cita.
  5. `ideia` "Os casos": os quatro, voz primeiro. *O suicídio* e os protestantes. Bloco `lentes`.
  6. `casa`.
  7. `mao`: exercício (listar três coisas que no seu grupo não se pode tocar, rir ou vender), jogos, fios, `jl`.
- **Afirmações previstas (14):** (1) a definição de 1912, `fato`; (2) Durkheim nunca foi à Austrália e trabalhou sobre relatos de outros, `fato`; (3) a efervescência, `leitura` (Durkheim); (4) "o deus do clã é o próprio clã", `leitura` (Durkheim); (5) `disputa`: um caso só basta? (Durkheim; Evans-Pritchard, 1965, e Stanner); (6) o que povos arrernte dizem hoje da sua lei e da sua terra, `tradicao`, só com fonte pública deles (conselhos de terra, AIATSIS); (7 a 14) os casos.
- **Enquanto isso:** `sonho-aborigine` (a abrir; Austrália central: a tradição que o livro usa, dita por ela mesma) e `umbanda` (1908, quatro anos antes do livro).
- **Princípios:** (p1) "O que um grupo põe à parte diz quem ele é." Objeção: há grupo sem sagrado e sagrado sem grupo (o eremita, o místico). (p2) "Junto, a gente sente o que sozinho não sente." Objeção: sentir junto não prova nada sobre o que se sente; quem reza não reza à sociedade.
- **Vozes de dentro:** as quatro; e a voz arrernte, com as palavras e a grafia que eles usam hoje (Altyerre), dizendo o que a palavra "Sonho" não traduz.
- **Objeção principal:** quem reza não se dirige ao grupo. E a teoria foi feita com um caso só, de segunda mão.
- **Cena:** `efervescencia` (`aprendiz/pecas/efervescencia.js`, D5). Pontos espalhados (os dias comuns). A pessoa arrasta um controle, ou aperta "Juntar": os pontos se reúnem em roda, o pulso acerta, e no centro aparece um emblema abstrato nosso (forma geométrica, nunca objeto de povo algum). Ao soltar, os pontos voltam para casa e o emblema fica com cada um. Três estados com texto: disperso, junto, depois. Args: `{ "titulo"?, "estados": [{ "id": "disperso|junto|depois", "titulo", "texto", "fonte": id }] (os três), "gente": número (20 a 60; padrão 36), "pergunta"? }`. Com movimento reduzido: três quadros parados, com botões.
- **Peça genérica:** `dois-lados` (sagrado e profano) e `rede` (em `lente-durkheim`).
- **Mídias pensadas:** filmes *Dez Canoas* (2006; feito com o povo yolngu, de outra região da Austrália: dizer isso, e o aviso cultural que o próprio filme traz; **sem cartaz**: o cartaz é foto de pessoas aborígenes, então o filme entra com o cartaz desenhado, e o G8 pede ao G10 que `aprendiz-filmes.mjs` aceite `"sem_cartaz": true` na mídia; se não der, o filme sai e entra outro) e *Invictus* (2009); livros: Durkheim, *As formas elementares* (edição brasileira com tradutor), Evans-Pritchard sobre as teorias da religião; vídeos: uma fala de dentro (publicada pela própria instituição aborígene, com o aviso de que pode mostrar pessoas que já morreram; se houver dúvida sobre o consentimento, fica só o texto) e uma aula de fora.
- **Debate:** d1, com *Invictus*: "O jogo é só um jogo" × "O jogo é o rito de um país".
- **Selo:** "Ainda não lida por alguém de um povo aborígene da Austrália central nem por alguém de terreiro."
- **Cuidados próprios:** nenhuma foto de Spencer e Gillen; nenhum objeto sagrado secreto mostrado, desenhado ou descrito (as tjurunga são citadas só como "objetos que não se mostram a quem não é iniciado, e que por isso não mostramos"); a cena não imita pintura nem símbolo aborígene; aviso no começo da unidade de que ela cita livros antigos com palavras da época.

### U31 · `u31-eliade-otto` · Com Otto e Eliade: o sagrado é coisa própria

- **Pergunta:** "E se a fé não for sinal de outra coisa?"
- **Lente:** `historia` (história das religiões; a U1 já pôs Otto e Eliade aqui). Contra-lente: `sociologia` (quem diz que "o sagrado" é igual em toda parte apaga quem, onde e quando).
- **Âncora:** nó `lente-eliade-otto`, Marburg, 1917 (*O sagrado*, de Otto). Abre com o pedido de Otto ao leitor: lembrar um momento de forte emoção religiosa.
- **Sessões:**
  1. `porta`: um lugar onde você baixou a voz sem ninguém pedir. Aposta: "O que você sentiu tinha mais de medo ou de atração?"
  2. `chao` "Marburg, 1917, e Bucareste, 1937": dois chãos. O teólogo luterano, as viagens de 1911 e 1912 (norte da África, Índia, Japão), a guerra. E o jovem Eliade na Romênia dos anos 1930: os laços com a Legião do Arcanjo Miguel (a Guarda de Ferro), ditos com fonte acadêmica, e a pergunta de como ler obra e vida. `linha-local`. Enquanto isso.
  3. `ideia` "O que assusta e atrai": o numinoso, o mistério que faz tremer e fascina. Lutero lido por Otto. Elêusis: "feliz quem viu".
  4. `ideia` "O centro do mundo": Eliade, a hierofania, o espaço que se parte em dois, o tempo forte. Cena `limiar`.
  5. `ideia` "Os casos": só os quatro casos, voz primeiro, e o bloco `lentes`. (A sombra saiu daqui para o chão: com ela, a sessão passava de 30 minutos e os casos de fé ficavam colados a um assunto político.) A `disputa` sobre obra e vida volta numa linha na objeção.
  6. `casa`.
  7. `mao`: exercício (desenhar a planta de um lugar seu que tem porta, centro e hora certa), jogos, fios, `jl`.
- **Afirmações previstas (14):** (1) Otto pede a quem nunca teve a experiência que não leia adiante, `fato`; (2) "mysterium tremendum et fascinans", `fato`; (3) Otto era luterano e escreveu sobre Lutero, `fato`; (4) hierofania e centro, `leitura` (Eliade, *O sagrado e o profano*, 1957); (5) nos anos 1930 Eliade apoiou em público a Legião do Arcanjo Miguel (a Guarda de Ferro), `fato`, com fonte acadêmica (Ţurcanu, 2003; Ellwood, 1999; Ricketts). Cuidados: a frase diz só o que a fonte **aberta** pelo grupo diz; livro citado sem ser aberto dá `media` com ressalva; o artigo de 1937 assinado por ele tem a autoria contestada pelo próprio Eliade, e isso entra na `disputa`, não no `fato`; procurar primeiro texto acadêmico de acesso livre (revista com revisão por pares, página de universidade); (6) `disputa`: quanto isso marca a obra (Ellwood ou Strenski de um lado; Rennie do outro); (7 a 14) os casos.
- **Enquanto isso:** `hinduismo-bhakti` (a abrir; Otto comparou a devoção indiana e a graça cristã) e `budismo-mahayana-zen` (aberto; Otto esteve no Japão em 1912: só se a fonte confirmar o encontro com o zen; senão `sufismo`). `umbanda` saiu daqui: já é caso e já é o "enquanto isso" da U30.
- **Princípios:** (p1) "Antes de explicar uma experiência, descreva-a do jeito que ela se dá a quem a tem." Objeção: o que só entende quem viveu não se discute nem se testa. (p2) "Um lugar vira centro quando alguém para de passar e começa a entrar." Objeção: o centro de um é o quintal de outro; quem decide?
- **Vozes de dentro:** as quatro; o Hino Homérico a Deméter; Lutero.
- **Objeção principal:** "o sagrado" igual em toda parte é um retrato sem data e sem dono (J. Z. Smith; McCutcheon). E a biografia de Eliade pede que se leia o elogio da "origem pura" com cuidado.
- **Cena:** `limiar` (`aprendiz/pecas/limiar.js`, D5). Um plano liso, todo igual. A pessoa toca num ponto: nasce um limiar (uma linha, uma porta) e o plano se parte em dentro e fora; um eixo sobe no centro. Ao lado, um controle de dois polos, "faz tremer" e "atrai", que não se anulam: os dois podem subir juntos. Exemplos escolhíveis (o congá do terreiro, o telestério de Elêusis, o púlpito) trocam só os rótulos. Args: `{ "titulo"?, "polos": { "tremendum": { "titulo", "texto" }, "fascinans": { "titulo", "texto" }, "fonte": id }, "partes": [{ "id": "fora|limiar|dentro|centro", "titulo", "texto", "fonte": id }], "exemplos"?: [{ "id", "nome", "no"?, "rotulos": { "limiar", "centro" }, "fonte": id }] }`. A peça não desenha altar, imagem nem rito de ninguém: só planta baixa em linha.
- **Peça genérica:** `linha-local` (1917, os anos 1930, 1957) e `mapa-mundo` (Marburg, Bucareste, Chicago, Elêusis).
- **Mídias pensadas:** filmes *Stalker* (1979) e *A Árvore da Vida* (2011); livros: Otto, *O sagrado* (edição brasileira com tradutor), Eliade, *O sagrado e o profano*, e um texto acadêmico sobre os anos 1930; vídeos a achar.
- **Debate:** d1, com *Stalker*: "A Zona é sagrada porque é" × "A Zona é sagrada porque eles precisam".
- **Selo:** "Ainda não lida por alguém de terreiro nem por um historiador das religiões."

### U32 · `u32-geertz` · Com Geertz: ler por cima do ombro

- **Pergunta:** "Dá para entender uma fé sem crer nela e sem desmontá-la?"
- **Lente:** `antropologia`. Contra-lente: `ecologia` (Harris: por que estes símbolos e não outros?).
- **Âncora:** nó `lente-geertz` (a abrir), Bali e Princeton, 1966 ("A religião como sistema cultural"). Abre com a batida da polícia numa briga de galos em Bali, em 1958, e a fuga do antropólogo junto com a aldeia.
- **Sessões:**
  1. `porta`: um olho que se fecha. Tique ou piscadela? Aposta. Cena `piscadela`.
  2. `chao` "Bali, 1958": a aldeia, a briga de galos, a Indonésia nova. E o que o texto quase não diz: os massacres de 1965 e 1966. Enquanto isso.
  3. `ideia` "Teias de sentido": a frase que Geertz toma de Weber; descrição densa.
  4. `ideia` "A definição em cinco partes": símbolos, disposições, ordem geral, aura de fato, realismo. Peça `passo-a-passo`. Modelo de e modelo para.
  5. `ideia` "Os casos": os quatro, voz primeiro. O hinduísmo de Bali dito por balineses. Bloco `lentes`.
  6. `casa`.
  7. `mao`: exercício (descrever em dez linhas um gesto de família, primeiro "fino", depois "denso"), jogos, fios, `jl`.
- **Afirmações previstas (13):** (1) a definição de 1966, `fato`; (2) "o homem é um animal suspenso em teias de significado que ele mesmo teceu", com a atribuição a Weber, `fato`; (3) a piscadela vem de Gilbert Ryle, `fato`; (4) a batida de 1958 como Geertz a conta, `fato` (é relato dele: dizer); (5) `disputa`: uma definição serve para toda religião? (Geertz; Talal Asad, 1983); (6 a 13) os casos.
- **Enquanto isso:** `candomble` (em 1958 Roger Bastide publica *O candomblé da Bahia*: outro antropólogo lendo de dentro) e `orixas-ioruba` (Ifá, um sistema de sentidos com 256 figuras).
- **Princípios:** (p1) "Primeiro descreva tão bem que quem vive ali se reconheça." Objeção: reconhecer-se não é concordar; e quem escreve continua sendo o de fora. (p2) "Um gesto só quer dizer algo dentro de uma teia." Objeção: teias também prendem; quem teceu e quem ficou preso?
- **Vozes de dentro:** as quatro; e balineses sobre a própria fé (o conselho hindu da Indonésia; o princípio das três harmonias no texto da UNESCO sobre os subak, 2012).
- **Objeção principal:** os balineses não falam no texto; fala o intérprete. E sentido sem poder esconde quem manda (Asad).
- **Cena:** `piscadela` (`aprendiz/pecas/piscadela.js`, D6). O mesmo desenho de um olho que se fecha, quatro vezes igual. A pessoa acrescenta camadas de contexto (quem vê, o que houve antes, o combinado) e a legenda muda: tique, piscadela, imitação, ensaio. Depois, o mesmo exercício com um gesto de rito descrito em palavras (bater palmas, tirar o sapato), sem imagem de rito. Args: `{ "titulo"?, "leituras": [{ "id", "nome", "contexto": [textos], "texto" }] (3 a 5), "fonte": id, "depois"?: { "gesto", "leituras": [{ "onde", "quer_dizer", "fonte": id }] } }`.
- **Peça genérica:** `passo-a-passo` (a definição) e `mapa-mundo` (Java, Bali, Marrocos).
- **Mídias pensadas:** filmes *Rashomon* (1950) e outro a escolher pelo grupo; livros: Geertz, *A interpretação das culturas* (edição brasileira com tradutor), Asad; vídeos: *Trance and Dance in Bali* (Mead e Bateson, 1952) só se houver cópia oficial que passe no oEmbed, com o aviso de que é olhar de fora e de época; uma fala balinesa de dentro.
- **Debate:** d1, com *Rashomon*: "Há um fato por baixo das versões" × "Só há versões".
- **Selo:** "Ainda não lida por um hindu de Bali nem por alguém de terreiro."

### U33 · `u33-harris` · Com Harris: a conta do sagrado

- **Pergunta:** "Por trás de todo tabu existe uma conta?"
- **Lente:** `ecologia`. Contra-lente: `antropologia` (Douglas e Sahlins: o que é "útil" quem decide é a cultura).
- **Âncora:** nó `lente-harris` (a abrir), Nova York, 1974 (*Vacas, porcos, guerras e bruxas*). Abre com uma seca no norte da Índia e uma vaca magra que ninguém mata.
- **Sessões:**
  1. `porta`: a vaca magra. Aposta: "Para o camponês, ela vale mais viva ou morta?"
  2. `chao` "Nova York, 1966 e 1974": o artigo, o livro, o materialismo cultural e a dívida com Marx. Enquanto isso.
  3. `ideia` "A vaca": **primeiro a voz hindu**, com o mesmo tamanho. Depois a conta. Cena `conta-da-vaca`.
  4. `ideia` "O porco": **primeiro as vozes judaica e muçulmana** (Levítico 11 e a tradição rabínica do decreto que se cumpre sem pedir razão; Alcorão 2:173 e 6:145, com um comentário muçulmano de hoje; cada voz com bloco próprio e fonte de dentro: Sefaria e quran.com abrem). Atenção: **Maimônides não é a voz do "sem razão"**. No *Guia dos perplexos* ele dá razões para a lei (entre elas a sujeira do porco). Ele entra depois, como a explicação antiga que Harris e Douglas discutem. Depois Harris. Depois Mary Douglas. Peça `mapa-mundo` (onde o porco é proibido e onde é festa).
  5. `ideia` "Os casos": terreiro, Reforma, Tanna (a vaca já foi), voz primeiro. Bloco `lentes`.
  6. `casa`.
  7. `mao`: exercício (escolher uma regra de comida da sua casa e fazer a conta, depois dizer o que a conta não pega), jogos, fios, `jl`.
- **Afirmações previstas (15):** (1) o artigo de 1966 e o que ele conta (tração, esterco, leite), `leitura` (Harris); (2) Gandhi sobre a proteção da vaca, `tradicao`; (3) Levítico 11:7, `tradicao`; (4) Alcorão 2:173, `tradicao`; (5) `disputa` sobre o porco: Harris (ecologia do Levante) e Douglas (o bicho que não cabe na classe); (6) `disputa` sobre a vaca: Harris e Heston (1971: há gado demais); (7) a proteção da vaca também serviu, e serve, para atacar muçulmanos e dalits, `fato`, com fonte de direitos humanos; (8) Harris sobre o porco, `leitura` (para a voz ter com o que se medir); (9 a 14) os três casos que faltam (a vaca usa a 1 e a 2); (15) muitos hindus comem carne de boi e a história do tabu é discutida, `disputa` ou `fato`, conforme a fonte: a voz hindu não é uma só.
- **Enquanto isso:** `john-frum` (novo; Tanna) e `tabu-do-porco` (novo; Levante). A âncora é a América do Norte, então os dois valem.
- **Princípios:** (p1) "Antes de chamar um costume de absurdo, faça a conta de quem vive dele." Objeção: sempre se acha uma conta depois; isso é explicar ou é contar uma história que fecha? (p2) "Quem pratica raramente dá a conta como razão." Objeção: e por que a razão dele valeria menos?
- **Vozes de dentro:** hindu, judaica e muçulmana, cada uma com bloco próprio antes de Harris; e as dos casos. A voz hindu não é só Gandhi (um político, em 1921): entra também um texto de uma instituição hindu de hoje. Como o porco não é um dos quatro `casos`, o gerador ganha uma regra só da U33 (campo `vozes_antes`, seção 5.1): os blocos das três vozes vêm antes do bloco de Harris na sessão, e cada afirmação de voz tem 80% ou mais do tamanho da leitura de Harris sobre o mesmo assunto.
- **Objeção principal:** a conta não explica por que este bicho, este povo, este livro. E quem crê não obedece por causa da conta.
- **Cena:** `conta-da-vaca` (`aprendiz/pecas/conta-da-vaca.js`, D6). Uma balança de duas colunas: "viva" (puxa o arado, dá esterco, dá leite, dá bezerros) e "morta" (carne, couro). A pessoa move o ano entre "chuva boa" e "seca" e vê o que cada escolha deixa para a safra seguinte. Um terceiro prato, que a conta não pesa: "o que ela é para quem a protege", com a frase da voz hindu. Todo número vem dos args, com fonte; sem número com fonte, a linha entra só como texto. Args: `{ "titulo"?, "viva": [{ "rotulo", "texto", "valor"?, "unidade"?, "fonte": id }], "morta": [{ ... }], "anos": [{ "id": "chuva|seca", "titulo", "texto", "fonte": id }], "fora_da_conta": { "texto", "de_quem", "fonte": id }, "critica"?: { "texto", "de_quem", "fonte": id } }`. Tem "Ver os números".
- **Peça genérica:** `mapa-mundo` e `dois-lados` (Harris e Douglas).
- **Mídias pensadas:** filmes *Tanna* (2015; feito com o povo de Yakel, na ilha) e *A Canção da Estrada* (Pather Panchali, 1955); livros: Harris, *Vacas, porcos, guerras e bruxas* (edição brasileira com tradutor), Mary Douglas, *Pureza e perigo* (o capítulo do Levítico); vídeos: uma voz hindu de dentro, uma aula de fora.
- **Imagens:** página de manuscrito hebraico e página de Alcorão (Met, CC0); pintura indiana de Krishna com as vacas (Met, CC0). Nenhuma figura do Profeta.
- **Debate:** d1, com o capítulo de Douglas: "Proíbe-se o que custa caro" × "Proíbe-se o que não cabe na ordem".
- **Selo:** "Ainda não lida por um hindu, um judeu e um muçulmano praticantes."

### U34 · `u34-boyer` · Com Boyer: a mente que crê

- **Pergunta:** "Por que deuses e espíritos são tão fáceis de pensar?"
- **Lente:** `cognitiva`. Contra-lente: `historia` (explica por que qualquer fé é pensável, não por que esta é assim).
- **Âncora:** nó `lente-cognitiva` (aberto na U1), 2001 (*Religion Explained*; em francês, *Et l'homme créa les dieux*). Abre **de volta em Chauvet**, com a mesma foto da U1 e a aposta que a pessoa fez lá.
- **Sessões:**
  1. `porta` "A mesma parede": a mão de Chauvet. A página mostra a resposta antiga da pessoa na U1 (cartão `sua-resposta` e o texto guardado). Aposta nova: "De tudo o que você ouviu numa história ontem, o que você lembraria daqui a um mês?"
  2. `chao` "Uma ciência nova": os anos 1990, Belfast, St. Louis, os experimentos com crianças e com histórias. Só obra pública dos vivos. Enquanto isso.
  3. `ideia` "Quase comum": o conceito que quebra uma regra só e por isso gruda. Cena `quase-comum`. O homem-leão.
  4. `ideia` "Alguém aí?": ver agente onde há barulho; por que os espíritos sabem o que importa; a "tragédia do teólogo".
  5. `ideia` "Os casos": os quatro, voz primeiro. A objeção de dentro dessa ciência: Barrett escreve que explicar como a mente percebe não decide se há algo a perceber (só pelo que ele publicou; a fé pessoal de um autor vivo só é dita se ele mesmo a declara no livro citado). Bloco `lentes`.
  6. `casa`.
  7. `mao` "Sete lentes, nenhuma última palavra": a peça `tabela-lentes`, o `jl`, as sete respostas juntas, a oitava linha ("E você?") e o caminho de volta à U1. Para caber: aqui não há outro jogo nem outro exercício além dos quatro campos `x-` e do `x-volta`; a tabela abre já na coluna de Boyer, que é a nova; a objeção à volta inteira (seção 8) vem antes do botão de volta.
- **Afirmações previstas (14):** (1) o que é um conceito minimamente contraintuitivo, `leitura` (Boyer); (2) o experimento de memória de Barrett e Nyhof (2001), `fato` (com a ressalva das repetições que não deram igual, se a fonte disser); (3) a detecção de agentes, `leitura` (Barrett; Guthrie); (4) "teologicamente correto" e o que as pessoas pensam de fato, `leitura` (Barrett); (5) o homem-leão lido como prova de uma mente que junta categorias, `leitura` (Wynn, Coolidge e Bright, 2009); (6) `disputa`: a teoria explica o compromisso? (Boyer; Henrich ou Norenzayan); (7 a 14) os casos.
- **Enquanto isso:** `pensamento-indigena` (Brasil, anos 1990: enquanto a ciência da mente explica a crença, quem crê escreve a própria filosofia) e `arte-sulawesi` (Ásia; a pintura mais antiga não está na Europa). **Correção:** o nó `lente-cognitiva` está em `europa-oeste` no atlas, não na América do Norte; com `chauvet` o gerador recusava (pede dois nós de outro continente), e Chauvet como "enquanto isso" de 2001 não fazia sentido. Chauvet já é a porta.
- **Princípios:** (p1) "Uma ideia não precisa ser verdadeira para se espalhar; precisa ser fácil de lembrar e de contar." Objeção: isso vale para a teoria também. (p2) "Explicar como se crê não decide se há em que crer." Objeção: para alguns, tira o chão; para outros, não toca em nada. A lente não resolve a briga.
- **Vozes de dentro:** as quatro; a de quem crê e faz essa ciência.
- **Objeção principal:** explica o espírito, não a igreja; o fácil de pensar, não o difícil de viver. E não diz por que a Umbanda é esta e não outra (a objeção que a U9 já fazia).
- **Cena:** `quase-comum` (`aprendiz/pecas/quase-comum.js`, D6). A pessoa monta um conceito: escolhe um tipo (pessoa, bicho, planta, objeto) e liga ou desliga regras ("tem corpo", "morre", "sabe só o que viu", "fica onde está"). Com nenhuma regra quebrada: "comum, esquece-se". Com uma: "quase comum, gruda". Com quatro: "confuso, esquece-se". Exemplos prontos com fonte (um espírito, uma estátua que ouve, o homem-leão). Args: `{ "titulo"?, "tipos": [{ "id", "nome", "regras": [{ "id", "texto" }] }], "exemplos": [{ "id", "nome", "tipo", "quebra": [ids de regra], "texto", "no"?, "fonte": id }], "faixas": { "zero", "uma", "muitas" } (textos), "fonte": id }`. A peça não dá nota a fé nenhuma: os exemplos são os que a fonte usa.
- **Segunda peça nova:** `tabela-lentes` (`aprendiz/pecas/tabela-lentes.js`, D6), seção 5.4.
- **Peça genérica:** `rede` (em `lente-cognitiva`) e `linha-local` (de Chauvet a 2001).
- **Mídias pensadas:** filmes *Náufrago* (2000) e *As Aventuras de Pi* (2012); livros: Boyer (edição em português, se houver; senão o original, com o trecho resumido), Barrett; vídeos: uma palestra pública de um dos autores e uma resposta de dentro de uma tradição.
- **Debate:** d1, com *As Aventuras de Pi*: "A história melhor é a verdadeira" × "A história melhor é só a melhor".
- **Selo:** "Ainda não lida por alguém de terreiro, por um luterano, por um hindu praticante nem por alguém de Tanna." (É o selo da tabela.)

---

## 4. Os pontos do atlas

A frente B põe **antes de tudo**, em `aprendiz/fonte/nos.json`, uma linha de esqueleto para cada nó novo (para os grupos poderem citar o id desde o começo). Cada grupo abre os seus por remendo em `aprendiz/fonte/nos-abertos/<grupo>.json` (`g7.json`, `g8.json`, `g9.json`, `g10.json`). Um nó só é remendado por um grupo. O G10 junta os remendos em `nos.json` no fim e apaga a pasta.

### Nós novos (9)

| id | Título | Domínio | Tipo | Região | Quando | Abre |
|---|---|---|---|---|---|---|
| `vaca-sagrada` | A vaca sagrada | fe | tradicao | india | a conferir na fonte (textos antigos; o movimento de proteção é do século 19) | G9 |
| `john-frum` | John Frum, em Tanna | fe | tradicao | oceania | desde c. 1940 | G9 |
| `tabu-do-porco` | O porco proibido | fe | tradicao | oriente-medio | Levítico e Alcorão; datas a conferir | G9 |
| `hinduismo-bali` | O hinduísmo de Bali | fe | tradicao | sudeste-asiatico | a conferir | G9 |
| `taiping` | O Reino Celestial Taiping | fe | evento | china | 1850 a 1864 | G7 |
| `canudos` | Canudos | fe | evento | brasil | 1893 a 1897 | G7 |
| `teologia-libertacao` | Teologia da libertação | fe | escola | america-sul | desde 1968 | G7 |
| `guerra-camponeses` | A guerra dos camponeses | historia | evento | europa-oeste | 1524 e 1525 | G7 |
| `azande-oraculo` | Os oráculos azande | fe | tradicao | africa-centro-sul | registrados nos anos 1920 | G8 |

### Nós que saem de esqueleto (6)

| id | Abre | Observação |
|---|---|---|
| `lente-geertz` | G9 | Âncora da U32. Corrigir o `inicio` para o que a fonte der (1966). |
| `lente-harris` | G9 | Âncora da U33. |
| `lente-tylor-frazer` | G8 | A teoria contra a qual Durkheim escreve; volta na U34. |
| `sonho-aborigine` | G8 | Só com fonte pública de instituições aborígenes; rever título e `inicio` com o que elas dizem; sem imagem. |
| `hinduismo-bhakti` | G8 | "Enquanto isso" da U31; apoio do caso da vaca. |
| `revolucao-industrial` | G7 | Chão da U28. |

### Nós já abertos que a volta usa (sem remendo)

`lente-marx`, `lente-weber`, `lente-durkheim`, `lente-eliade-otto`, `lente-cognitiva`, `lente-brasil`, `umbanda`, `reforma`, `lutero`, `puritanos-amish`, `eleusis`, `chauvet`, `homem-leao`, `arte-sulawesi`, `candomble`, `orixas-ioruba`, `pentecostalismo`, `revolucoes`, `confucionismo-rito`, `paulo-freire`, `iluminismo`, `budismo-mahayana-zen`, `sufismo`, `pensamento-indigena`, `macumba-carioca`. Se um grupo precisar corrigir um destes, pede ao G10 (não remenda).

`lente-freud-jung` fica esqueleto: Freud não é uma das sete. Fica anotado como buraco.

---

## 5. O que é novo na casca

### 5.1 Dados novos (frente B)

**Na unidade (`fonte/u/<id>.json`), campo opcional `casos`**, obrigatório na volta 3:

```
casos: [ { caso: "terreiro" | "reforma" | "vaca" | "tanna",
           voz: id de afirmação da unidade (tipo "tradicao"),
           diz: id de afirmação da unidade (tipo "leitura", com de_quem),
           origem: "autor" | "herdeiro" | "aprendiz"   (seção 2; "aprendiz" nunca com certeza alta),
           nao_ve: texto curto (até 200 letras): o que esta lente deixa no escuro neste caso;
                   tirado de uma objeção da unidade (campo opcional nao_ve_de: id de afirmação ou de lente); sem isso, leva a marca "leitura do Aprendiz" } ]   (os quatro, uma vez cada)

vozes_antes: [ { voz: id de afirmação "tradicao", lente: id de afirmação "leitura" } ]   (opcional; obrigatório na u33-harris para o porco: a voz vem antes na sessão e tem 80% do tamanho)
```

O gerador confere: os quatro casos; os ids existem e têm o tipo certo; o texto da `voz` tem 80% ou mais do tamanho do texto do `diz`; na sessão "Os casos", o bloco de cada caso cita a `voz` antes do `diz` em `afirma`.

**Em `fonte/trilha.json`, na volta 3:**

```
teorias: [ { id, nome ("Marx"), unidade, lente (uma das seis), no, pergunta ("A quem serve?") } ]   (as sete, na ordem)
casos:   [ { id, nome, no, onde, voz_de: "u34-boyer" } ]                                            (os quatro)
fecho:   { unidade: "u34-boyer", volta_a: "u01-mao-na-parede", texto }
```

As perguntas curtas de cada teoria (para a tabela e para o brinquedo): Marx "A quem serve?"; Weber "Que conduta ela cria?"; Durkheim "Que grupo ela une?"; Otto e Eliade "O que se mostra ali?"; Geertz "O que isso quer dizer para eles?"; Harris "Que conta fecha?"; Boyer "Por que é fácil de pensar?".

A volta 3 fica `aberta: false` até o G10. Unidade sem arquivo aparece como planejada (o gerador já faz isso).

**Arquivo gerado novo, `aprendiz/dados/lentes.json`** (nome `'lentes'` em `APRENDIZ.dados`; entra em `DADOS_FIXOS` do `sw.js`):

```
{ teorias, casos,
  tabela:   { <caso>: { <unidade>: { voz: {texto, de_quem, certeza, ressalva}, diz: {texto, de_quem, certeza, ressalva}, nao_ve } } },
  cartas:   [ { unidade, lente, teoria?, diz, quem, objecao, certeza } ]      (o campo lentes de TODAS as unidades, das três voltas)
  posicoes: [ { unidade, debate, antes, midia (título), posicoes: [ {titulo, argumento} × 2 ] } ] }   (os debates de TODAS as unidades)
```

Nada disto é texto novo: é o que as unidades já dizem, junto num lugar.

### 5.2 O jogo `jl` e Caderno › As lentes (frente B)

- Bloco: `{ "t": "jogo", "jogo": "escreva", "id": "jl", "texto": "O que esta lente vê, e o que ela não vê?" }`, último jogo da última sessão de cada unidade da volta 3. Texto exato; o teste confere.
- Guardado em `"<unidade>.jl"` por `guarda.resposta`. Nenhuma mudança de formato em `guarda.js`: a chave já passa em `chaveOk`. A frente B confere e acrescenta o caso ao teste de `guarda.js`.
- Em `unidade.js`, a função `jv` vira uma função comum com dois ajustes (`jv` para a volta 2, `jl` para a volta 3): nome na tela ("As duas perguntas da lente"), ligação para o Caderno, e a lista de todas na última unidade da volta. Na U34, abaixo do campo, **as sete respostas** em ordem, cada uma com o nome da teoria, refeitas enquanto a pessoa escreve.
- **Caderno › As lentes** (`#/caderno?s=lentes`, depois de "As viagens"):
  1. as sete respostas ao `jl`, com atalho para as em branco;
  2. "E você?": a oitava linha da tabela (seção 5.4);
  3. "Do outro lado": os textos escritos no brinquedo Advogado;
  4. o placar do Troque a lente (quantas viu, quantas acertou), sem nota e sem ranking.
- Exportar e importar levam tudo, como já levam as respostas.

### 5.3 Os dois brinquedos (frente B, em `modos/brincar.js`)

Os dois entram em `JOGOS` de `brincar.js`, com semente no `#` como os outros, e funcionam sem internet (`lentes.json` fica guardado).

**Troque a lente** (`#/brincar?j=lente&s=<semente>`)

1. A tela mostra um caso (nome e a voz de quem pratica, primeiro) e **um trecho**: o `diz` de uma célula da tabela ou de uma carta de `cartas`, sem o nome da teoria nem de quem. Nomes de autores dentro do texto são escondidos por uma lista curta de palavras por teoria, que vive em `trilha.json > teorias[].esconde` (ex.: "Marx", "Engels", "classe").
2. A pessoa escolhe entre as sete teorias (no modo fácil, entre três). Cada botão tem o nome e a pergunta curta.
3. Ao responder: a teoria certa, de quem é a leitura, a objeção daquela carta (`nao_ve` ou `objecao`), o grau e a ligação "Abrir na unidade".
4. Rodada de 7 trechos. No fim: "As que você mais confunde são X e Y", com uma linha sobre o que as duas têm em comum (tirada da seção 1: as duas são `sociologia`, ou as duas são `ecologia`).
5. Dois modos, para a resposta nunca ser ambígua. **"Sete teorias"**: só células da tabela e a carta da lente de cada unidade da volta 3, das unidades que a pessoa já abriu (com menos de três, "Volte depois da U30"). **"Seis lentes"**: as cartas das voltas 1 e 2, e a resposta é uma das lentes de base (uma carta de `sociologia` da U9 não é "Weber" nem "Durkheim": o desenho antigo misturava as duas réguas). A carta `tradicao` nunca é trecho a adivinhar: a voz de quem pratica não é uma teoria entre as outras. O parágrafo do ópio também não.
6. Placar em `guarda.ui('troque')` (lista de dois números). Não é nota.

**Advogado do outro lado** (`#/brincar?j=advogado&p=<unidade>.<debate>`)

1. Sorteia (ou a pessoa escolhe) um debate de `posicoes`. Mostra a pergunta `antes` e os dois títulos, sem os argumentos.
2. "De que lado você está?" A pessoa escolhe.
3. A tela vira: "Agora defenda o outro. Três frases. A melhor defesa que você conseguir." Campo de texto. Ajudas: "Comece por um fato.", "Diga o que o seu lado não explica."
4. Só depois de escrever (20 letras ou mais), aparece o `argumento` que a unidade dá para aquele lado, ao lado do texto da pessoa, e três caixas para ela mesma marcar: "citei um fato", "respondi à objeção mais forte", "alguém desse lado se reconheceria".
5. Variante "com as lentes": em vez de debate, duas teorias sobre um caso. A pessoa diz qual a convence mais e defende a outra, usando a `objecao` da preferida como ponto de partida. Os lados são sempre duas teorias ou as duas posições de um debate: o brinquedo nunca pede para "defender" ou "atacar" a fé de alguém, e a voz de quem pratica fica na tela, acima, sem ser um dos lados.
6. Guardado em `guarda.resposta('brincar.advogado.<unidade>.<debate>')` (ou `brincar.advogado.<caso>.<teoria>`). Vai para Caderno › As lentes › Do outro lado.

Regra dos dois: **nenhum texto solto**. Tudo o que aparece vem de `lentes.json`, que vem das unidades. As únicas frases próprias são as instruções da interface, escritas em `brincar.js`.

### 5.4 A tabela caso × lente (peça `tabela-lentes`, D6)

- Args: `{ "titulo"?, "id": "tabela" }`. Lê `APRENDIZ.dados('lentes')`. Sem os dados, some.
- **No computador:** tabela de verdade, **quatro colunas (os casos) e as lentes em linhas**, como na seção 2: a primeira linha é "Quem pratica diz", presa no topo e com a mesma altura de texto das outras; depois as sete teorias na ordem da trilha; a última é "E você?". (O desenho antigo dizia quatro linhas e oito colunas: não cabe no painel da unidade, que tem 70% da tela, e a "oitava linha" não existia.) Cabeçalho de linha: nome, ano e a pergunta curta. A peça mede a própria largura (`U.aoMedir`): com menos de 720 px usa o desenho do celular; tem o botão "Abrir em tela cheia" (`<dialog>`), onde a tabela usa a largura toda. Tocar numa célula abre o detalhe ao lado: o texto inteiro, de quem é a leitura, a marca de origem (o autor escreveu, um herdeiro, aplicação do Aprendiz), o grau, "o que esta lente não vê" e a ligação para a unidade. Realce por linha e por coluna. Teclado: setas andam entre células, Enter abre.
- **No celular:** um caso por vez (segmentado com os quatro), as sete leituras em lista, a voz fixa no topo.
- **A oitava linha, "E você?":** um campo por caso (`u34-boyer.x-terreiro`, `x-reforma`, `x-vaca`, `x-tanna`, ids fixos de exercício). Aparece também no Caderno.
- Célula de unidade que a pessoa ainda não fez aparece, mas fechada ("Abra a U30 para ler"), a não ser na U34, onde tudo abre.
- Gêmeo em texto: "Ver como lista".
- Cor: nenhuma cor nova. A coluna usa `--d-lente`; a voz usa `--d-fe`; glifo sempre junto.

### 5.5 Como a U34 volta à U1

1. A porta da U34 abre com a foto de Chauvet da U1 e com **a resposta que a pessoa deu à aposta da U1** (lida de `guarda`; se não houver, "Você ainda não passou pela mão na parede", com a ligação).
2. A última tela da U34, depois da tabela e das sete respostas, pergunta: "Agora olhe de novo para a mão. Qual das sete você usaria primeiro? E de qual sentiria falta?" (exercício `x-volta`).
3. O botão final é "Voltar à mão na parede" (`#/u/u01-mao-na-parede`). Na Trilha, a volta 3 desenha um laço da U34 para a U1 (`trilha.json > fecho`).
4. Conexão forte nova `homem-leao` → `lente-cognitiva`, e o fio "Sete jeitos de olhar a mesma parede" (seção 7).
5. Na Trilha, a abertura da volta 3 mostra "As sete lentes e os quatro casos" (recolhido, como os oito jeitos da volta 2).

---

## 6. A divisão do trabalho

Ordem: **B-base** primeiro (um commit). Depois, em paralelo, D5, D6, B-jogos, G7, G8, G9. O **G10** escreve a U34 em paralelo e faz o fecho por último. Cada etapa termina com commit no ramo de trabalho (quem faz o commit é a etapa própria para isso). Ninguém edita `aprendiz/dados/` à mão.

### Frente B (casca, jogo, Caderno, brinquedos)

**B-base (antes de todos):**

- `aprendiz/fonte/trilha.json`: a volta 3 com as sete unidades (ids, `n` 28 a 34, título, curto, pergunta, `dominio: "lente"`, `dominios2`, âncora), `teorias`, `casos`, `fecho`; sai `previstas`.
- `aprendiz/fonte/base.json`: as 8 peças novas em `cenas` (`frase-inteira`, `elos`, `efervescencia`, `limiar`, `piscadela`, `conta-da-vaca`, `quase-comum`, `tabela-lentes`).
- `aprendiz/fonte/nos.json`: só as 9 linhas de esqueleto dos nós novos (seção 4).
- `scripts/aprendiz-atlas.mjs`: o campo `casos`, `teorias`/`casos`/`fecho` da trilha, a regra de fé na volta 3, o `jl`, e a geração de `dados/lentes.json`.
- `scripts/aprendiz-cenas.mjs`: passa a ler também `scripts/aprendiz-cenas-d5.mjs` e `scripts/aprendiz-cenas-d6.mjs`, se existirem.
- `aprendiz/base.js`: só o nome `'lentes'` em `NOMES_DADOS`.
- `aprendiz/sw.js`: `VERSAO` `v3`, as 8 peças em `PECAS`, `css/b3.css`, `d5.css`, `d6.css` na casca, `dados/lentes.json` em `DADOS_FIXOS`.
- `aprendiz.html` e `aprendiz/pecas/teste.html`: as ligações para `css/b3.css`, `css/d5.css`, `css/d6.css` e, no banco, para `teste/banco3.js` e `teste/banco4.js`. B cria os três CSS e os dois bancos vazios, com um comentário de dono.
- `aprendiz/CONTRATO.md`: uma seção "Volta 3" com o que este desenho fixa.
- **Os 8 arquivos de peça, vazios** (`aprendiz/pecas/<nome>.js` com o comentário de dono e dos args, sem registrar nada): sem eles o `sw.js` lista arquivo que não existe (a instalação do service worker falha inteira num 404) e o teste das cenas cai até D5 e D6 terminarem. D5 e D6 escrevem por cima.
- `scripts/aprendiz.teste.mjs`: só o caso da chave `<unidade>.jl` e `u34-boyer.x-*` em `guarda.js` e o que o gerador novo pedir. Depois disso, o teste é do G10 (o fecho). Entre B-base e o fecho, as etapas rodam o teste **sem** `--estrito`: unidade planejada só avisa.

**B-jogos (depois):**

- `aprendiz/modos/unidade.js` (o `jl`, a lista das sete na U34, a resposta antiga da U1 na porta), `caderno.js` (As lentes), `brincar.js` (Troque a lente, Advogado do outro lado), `trilha.js` (a volta 3, as sete lentes e os quatro casos, o laço para a U1), `sobre.js` (um parágrafo sobre a volta 3), `casa.js` (o filtro de volta com a 3), `aprendiz/app.js` (se a rota `s=lentes` ou `j=lente|advogado` pedir).
- `aprendiz/css/b3.css` (só tokens e misturas).
- `aprendiz/guarda.js`: só se algo faltar (previsto: nada no formato; talvez a contagem para o Caderno).

B não escreve unidades, mídias, conexões, peças nem `d5.css`/`d6.css`.

### Frente D5 (cenas das unidades 28 a 31)

- `aprendiz/pecas/frase-inteira.js`, `elos.js`, `efervescencia.js`, `limiar.js`.
- `aprendiz/css/d5.css` (classes que começam pelo nome da peça; nenhuma cor nova).
- `aprendiz/pecas/teste/banco3.js` (um exemplo de forma por peça).
- `scripts/aprendiz-cenas-d5.mjs` (a regra dos args de cada uma).

### Frente D6 (cenas das unidades 32 a 34 e a tabela)

- `aprendiz/pecas/piscadela.js`, `conta-da-vaca.js`, `quase-comum.js`, `tabela-lentes.js`.
- `aprendiz/css/d6.css`.
- `aprendiz/pecas/teste/banco4.js`.
- `scripts/aprendiz-cenas-d6.mjs`.

D5 e D6 não tocam em `sw.js`, `base.json`, `teste.html` nem na casca: os nomes já estão lá, postos por B. Os args são os deste desenho; campo opcional a mais é permitido e fica documentado no começo do arquivo da peça. Os grupos preenchem os args; se a forma mudar, D avisa o grupo pelo comentário do arquivo.

### Grupos de pesquisa

Cada grupo escreve **só** os arquivos com os seus ids:

| Grupo | Unidades | Arquivos |
|---|---|---|
| G7 | u28-marx, u29-weber | `fonte/u/u28-marx.json`, `u29-weber.json`; `fonte/midias/u28-marx.json`, `u29-weber.json`; `fonte/conexoes/u28-marx.json`, `u29-weber.json`; `fonte/nos-abertos/g7.json`; imagens `img/i-u28-*` e `i-u29-*` (640 e 1280) |
| G8 | u30-durkheim, u31-eliade-otto | os mesmos seis arquivos com `u30-durkheim` e `u31-eliade-otto`; `fonte/nos-abertos/g8.json`; imagens `i-u30-*`, `i-u31-*` |
| G9 | u32-geertz, u33-harris | os mesmos com `u32-geertz` e `u33-harris`; `fonte/nos-abertos/g9.json`; imagens `i-u32-*`, `i-u33-*` |
| G10 | u34-boyer e o fecho | `fonte/u/u34-boyer.json`, `fonte/midias/u34-boyer.json`, `fonte/conexoes/u34-boyer.json`, `fonte/nos-abertos/g10.json`, imagens `i-u34-*`; **e o fecho**, abaixo |

Ids de mídia com o prefixo da unidade (`f-u28-...`, `l-u28-...`, `v-u28-...`, `i-u28-...`). Ids de conexão `c-u28-...`.

**O fecho (G10, por último, depois de todos):**

- `aprendiz/fonte/conexoes/fortes.json` e `fios.json` (seção 7).
- Juntar `fonte/nos-abertos/*.json` em `fonte/nos.json` e apagar a pasta.
- `fonte/trilha.json`: só `aberta: true` na volta 3.
- `node scripts/aprendiz-atlas.mjs`, `node scripts/aprendiz-filmes.mjs`.
- `scripts/aprendiz.teste.mjs`: as checagens da volta 3 (as sete unidades, o `jl` com o texto exato, os quatro `casos` com a voz antes e do mesmo tamanho, três lentes com a tradição primeiro, os selos com o texto exato, as 8 peças com arquivo, `base.json`, `PECAS`, banco e regra de args, as fortes com aposta, os fios, `lentes.json` em dia, os CSS novos ligados e sem cor nova, a casca: As lentes, os dois brinquedos, o laço para a U1).
- `CLAUDE.md` (a seção do Aprendiz e as pendências) e o fim do `CONTRATO.md`.
- Playwright (`scratchpad/pw/aprendiz.mjs`): a volta 3 nos quatro tamanhos e dois temas, as 8 peças no banco, a U34 inteira com o `jl` e a tabela, os dois brinquedos, sem internet.

Quem precisa de algo fora dos seus arquivos anota no relatório e não edita.

**Regras de fronteira (da crítica):**

- **Conexão é da unidade da lente.** `umbanda` → `lente-marx` é do G7 (u28), `john-frum` → `lente-harris` é do G9 (u33), `john-frum` → `lente-marx` é do G7. Assim dois grupos não escrevem o mesmo par.
- **As 14 fortes são pesquisadas por quem estuda a lente**, não pelo G10 (que teria de abrir de novo as fontes dos outros). Cada grupo escreve as suas no arquivo de conexões da unidade, com o id deste desenho e a `aposta`: G7 as seis de Marx e Weber; G8 as quatro de Durkheim e de Otto e Eliade; G9 `c-forte-teias-weber-geertz` e `c-forte-marx-harris`; G10 as duas de Boyer. Em `fortes.json` o G10 só anota no `sobre` onde cada uma ficou e o que caiu, como nas voltas 1 e 2.
- **Mídia de outra unidade** (a foto de Chauvet da U1 na porta da U34; um filme já usado) cita-se pelo id, sem copiar a entrada nem o arquivo.
- `trilha.json`: B-base escreve tudo, inclusive `teorias[].esconde`; o G10 só troca `aberta`. `CONTRATO.md`: B-base escreve a seção, o G10 só o fim. Os dois em sequência, nunca em paralelo.
- D6 lê `lentes.json` e as chaves `u34-boyer.x-*` pela forma da seção 5.1 e 5.4. Se B mudar a forma, muda aqui primeiro.

---

## 7. Conexões fortes e fios

### Fortes novas (14), em `fortes.json`, cada uma com `aposta`

| id | De → Para | Tipo | Base | Fonte a procurar |
|---|---|---|---|---|
| `c-forte-weber-responde-marx` | `lente-marx` → `lente-weber` | reacao | documentada | Weber, o fim de *A ética protestante* (não trocar uma explicação de mão única por outra) |
| `c-forte-engels-camponeses` | `guerra-camponeses` → `lente-marx` | lente | documentada | Engels, *As guerras camponesas na Alemanha* (1850), marxists.org |
| `c-forte-marx-libertacao` | `lente-marx` → `teologia-libertacao` | releitura | documentada | Gutiérrez (1971); a Instrução de 1984 no vatican.va (a crítica de Roma) |
| `c-forte-taiping-marx` | `taiping` → `lente-marx` | lente | documentada | Marx, artigos sobre a China no New-York Daily Tribune (1853), marxists.org |
| `c-forte-franklin-weber` | `iluminismo` → `lente-weber` | influencia | documentada | Weber cita Franklin no capítulo 2; os conselhos de Franklin (1748) em founders.archives.gov. (Era `revolucoes`: os conselhos são de 28 anos antes de 1776 e não têm a ver com a revolução.) |
| `c-forte-weber-china` | `lente-weber` → `confucionismo-rito` | lente | documentada | Weber, *A religião da China* (1915); verbete da Stanford Encyclopedia |
| `c-forte-australia-paris` | `sonho-aborigine` → `lente-durkheim` | influencia | documentada | Durkheim, a introdução de *As formas elementares*, onde ele diz de onde tira o material |
| `c-forte-revolucao-efervescencia` | `revolucoes` → `lente-durkheim` | lente | documentada | Durkheim, livro 2, capítulo 7: a Revolução Francesa fazendo coisas sagradas |
| `c-forte-tylor-boyer` | `lente-tylor-frazer` → `lente-cognitiva` | releitura | documentada, se a fonte abrir; senão leitura | Stewart Guthrie se diz herdeiro de Tylor (*Faces in the Clouds*, 1993, e artigos dele de acesso livre); Boyer discute a explicação "intelectualista" no primeiro capítulo. (O id perdeu o "durkheim": a conexão não passa por ele.) |
| `c-forte-lutero-otto` | `lutero` → `lente-eliade-otto` | influencia | documentada | Otto, *O sagrado*, o capítulo sobre o numinoso em Lutero |
| `c-forte-eleusis-misterio` | `eleusis` → `lente-eliade-otto` | lente | leitura | Aproximação do Aprendiz: "feliz quem viu" e o mistério que atrai |
| `c-forte-teias-weber-geertz` | `lente-weber` → `lente-geertz` | influencia | documentada | Geertz, "Uma descrição densa" (1973), a frase das teias |
| `c-forte-marx-harris` | `lente-marx` → `lente-harris` | influencia | documentada | Harris, *Cultural Materialism* (1979), onde ele diz o que deve a Marx e o que recusa |
| `c-forte-homem-leao-boyer` | `homem-leao` → `lente-cognitiva` | lente | documentada só se o artigo ligar a estatueta à teoria; senão leitura | Wynn, Coolidge e Bright (2009), Cambridge Archaeological Journal (provável que só o resumo abra: então `media`, com ressalva) |

Conexões de unidade (cada grupo, 3 ou mais por unidade, uma entre domínios e uma entre eras), entre elas: `vaca-sagrada` → `lente-harris` (documentada, o artigo de 1966); `john-frum` → `lente-harris` e `john-frum` → `lente-marx` (Worsley); `hinduismo-bali` → `lente-geertz`; `tabu-do-porco` → `lente-harris`; `lente-geertz` ↔ `lente-harris` (reacao; leitura, se não houver texto de um contra o outro); `canudos` → `lente-weber` (lente; leitura); `azande-oraculo` → `lente-durkheim` (reacao: Evans-Pritchard); `umbanda` → cada lente que ainda não tem (já existe `c-u09-durkheim-umbanda`; não duplicar o par com o mesmo tipo). Já existem e não se repetem: `c-u12-weber-regra`, `c-u19-weber-reforma`, `c-u21-marx-ouro`.

Toda conexão `leitura` é `media` ou `baixa`, leva o selo "leitura do Aprendiz" e `de_quem`.

### Fios prontos novos (3), em `fios.json`

1. **`fio-sete-jeitos-de-olhar`** · "Sete jeitos de olhar a mesma parede" · Pergunta: "O que cada teoria vê numa mão pintada no escuro?" · Passos: `chauvet` → `lente-marx` → `lente-weber` → `lente-durkheim` → `lente-eliade-otto` → `lente-geertz` → `lente-harris` → `lente-cognitiva` → `homem-leao`.
2. **`fio-a-fe-segura-ou-levanta`** · "A fé segura ou levanta?" · Passos: `guerra-camponeses` → `lente-marx` → `taiping` → `canudos` → `john-frum` → `teologia-libertacao` → `paulo-freire`.
3. **`fio-o-terreiro-sete-vezes`** · "O terreiro, sete vezes" · Pergunta: "Quem tem o direito de explicar?" · Passos: `umbanda` (a voz de quem pratica, primeiro) → `lente-marx` → `lente-weber` → `lente-durkheim` → `lente-eliade-otto` → `lente-geertz` → `lente-harris` → `lente-cognitiva` → `lente-brasil` (quem estudou de perto, e a pergunta do fio). São as sete, como o nome promete (o desenho antigo passava por três). Cada ponte é a célula da tabela, com a marca de origem.

Ficam 14 fios no atlas.

---

## 8. Vozes de dentro e objeções: onde cada uma entra

### Onde a voz entra (sempre antes, sempre do mesmo tamanho)

| Lugar | Como |
|---|---|
| Sessão "Os casos" de cada unidade | Em cada bloco de caso, o primeiro parágrafo é a voz (`tradicao`), o segundo é a lente. O gerador confere a ordem e o tamanho. |
| Campo `lentes` de cada unidade | A carta `tradicao` é a primeira e tem 80% ou mais do tamanho médio. |
| Tabela da U34 | A primeira coluna é "Quem pratica diz", com a mesma largura. No celular, fica fixa no topo. |
| Troque a lente | O caso aparece com a voz antes do trecho a adivinhar. |
| U33 | Vaca: a voz hindu tem um bloco inteiro antes de Harris. Porco: a judaica e a muçulmana, um bloco cada, antes de Harris. |
| U30 | A voz arrernte vem de instituições deles, com as palavras deles, antes da leitura de Durkheim. |
| Mídias | Em cada unidade, um vídeo ou livro `de_dentro` e um `de_fora`. |

### As objeções (cada lente recebe pelo menos três: uma de dentro da fé, uma de outra lente, uma de método)

| Lente | De dentro da fé | De outra lente | De método | Onde entra |
|---|---|---|---|---|
| Marx | "A fé nos levantou" (teologia da libertação; Müntzer) | Weber: a ideia também move | Trata quem crê como enganado; os artigos sobre a Índia olham de cima | U28 s5, `lentes`, p1, debate; U29 s2 |
| Weber | Um puritano não trabalhava "para" enriquecer | Harris e Marx: a conta vem antes | Tawney; Becker e Woessmann; leu a Ásia sem as línguas | U29 s3 (as juntas da cena `elos`), s5, disputa |
| Durkheim | Quem reza não reza ao grupo | Otto: isso é trocar o sagrado por outra coisa | Um caso só, de segunda mão (Evans-Pritchard; Stanner) | U30 s4, s5, disputa; U31 s1 |
| Otto e Eliade | Tradições que desconfiam de "experiência" e pedem lei e prática | Durkheim e Marx: sagrado sem sociedade e sem poder | Não se testa; apaga data e lugar (J. Z. Smith); a política de Eliade | U31 s5, disputa, p1 |
| Geertz | "Não é símbolo, é" | Harris: por que estes símbolos? | Asad: a definição é cristã e moderna; quem fala é o intérprete | U32 s2, s5, disputa; U33 s2 |
| Harris | "Não obedeço por causa da conta" (hindu, judeu, muçulmano) | Douglas e Sahlins: o útil é definido pela cultura | Conta feita depois sempre fecha; Heston e os números | U33 s3, s4, as duas disputas, o terceiro prato da cena |
| Boyer | Explicar como se crê não decide se há em que crer (dito também por quem faz essa ciência e crê) | Durkheim e Geertz: explica o espírito, não a igreja nem o sentido | Experimentos com resultados mistos; não explica por que esta fé e não outra | U34 s4, s5, disputa, p2; a oitava linha da tabela |

E uma objeção à volta inteira, que entra na última tela da U34 e na página Sobre: **as sete lentes são de homens da Europa e da América do Norte.** O Aprendiz diz isso com essas palavras, lembra `lente-brasil` (como o Brasil estudou as suas fés, U8) e as vozes de dentro de cada caso, e deixa a oitava linha para quem estuda.

### Cuidados de conteúdo, por unidade

- **U28:** a frase do ópio só aparece inteira, com o parágrafo e o tradutor. A cena existe para isso. A única tela em que ela fica sozinha é a porta, e a mesma sessão a completa. Os artigos de Marx sobre a Índia (1853) falam de cima: a voz hindu vem antes e a objeção vem junto.
- **U30:** nenhum objeto secreto, nenhuma foto de povo aborígene, nada de Spencer e Gillen como imagem. Aviso sobre o vocabulário dos livros de época.
- **U31:** os anos 1930 de Eliade com fonte acadêmica, numa afirmação `fato` e numa `disputa`. Nem esconder, nem reduzir.
- **U32:** os mortos de 1965 e 1966 em Bali entram no chão, com fonte, em poucas linhas.
- **U33:** hindu, judeu e muçulmano antes de Harris, com o mesmo tamanho (o gerador confere, também no porco). Nenhuma figura do Profeta, em imagem, vídeo ou cartaz. A violência em nome da vaca entra como fato de hoje, com fonte, sem virar retrato do hinduísmo. O mapa do porco usa só o que a fonte dá; país não é fé.
- **U34:** Boyer, Barrett, Whitehouse e outros vivos, só pela obra publicada. A cena não classifica a fé de ninguém; o que ela diz de cada combinação aparece como "a teoria prevê", não como fato. O mesmo vale para os vivos das outras unidades (Löwy, Asad, Lindstrom, Rennie, McCutcheon, Strenski, Norenzayan, Henrich, Prandi, Ortiz): só o que publicaram.
- **Tanna (todas):** é uma comunidade viva. Imagem só de cerimônia pública (o 15 de fevereiro), com licença livre e autor; nada que ridicularize; o nome que eles usam primeiro.
- **Todas:** o terreiro sem fundamento guardado, sem foto de rito fechado ou de transe. "John Frum, em Tanna", não "culto da carga", como nome do caso.

### Buracos que este desenho já sabe que ficam

Freud e Jung fora das sete. Nenhuma teoria de mulher como unidade (Mary Douglas entra como objeção forte na U33; anotar como pendência). Nenhuma lente de fora da Europa e da América do Norte como unidade. A África sem caso próprio. Retratos livres de Eliade, Geertz, Harris e Boyer provavelmente não existem. Hosts que costumam recusar (BnF, Gallica, en.wikisource.org, gutendex.com, jewishencyclopedia.com, britannica.com, páginas de vídeo do YouTube): anotar e seguir com outra fonte, sem contornar.

---

## 9. Crítica (08/12/2026, lida por quem não escreveu)

O desenho se sustenta: a ordem em conversa, as vozes antes, o dicionário `teorias` sem mexer nas seis lentes, `lentes.json` sem texto solto, o selo nas sete. O que mudou, pelos oito pontos cobrados:

**(a) Objeção honesta, nenhuma ganha.** As três objeções por lente ficam. Faltava dizer que a maioria das células não é do autor: entrou o campo `origem` (`autor`, `herdeiro`, `aprendiz`) e a regra de nunca pôr na boca de um autor o que ele não escreveu. Só umas 9 das 28 são do próprio autor. O `nao_ve` passa a vir de uma objeção da unidade, ou leva a marca de leitura do Aprendiz. No Troque a lente, a carta `tradicao` nunca é "teoria a adivinhar".

**(b) Voz primeiro e do mesmo tamanho.** A regra dos 80% só cobria os quatro casos. O porco da U33 ganhou a mesma conferência (`vozes_antes`). A voz não se copia sete vezes: cada unidade pega, na fonte de dentro, o trecho que fala à pergunta da lente, sem inventar réplica. A voz hindu não é só Gandhi. Na tabela, a voz é a primeira linha, presa. No Advogado, a fé de alguém nunca é um dos lados.

**(c) Células repetidas, trocadas.** Marx e Harris no terreiro (quem manda × a conta de cada um) e em Tanna (aldeias que se juntam × a carga é real); Weber no terreiro (magia e ética) para não repetir a rotina do carisma de Tanna; Geertz na vaca (o mesmo símbolo em cenas diferentes) para não repetir a voz hindu; Harris na Reforma (só as bruxas são dele; príncipes e terras ficam com Engels); Boyer em Tanna (sorte, azar e troca) para não repetir o agente do terreiro. O G10 refaz a leitura coluna a coluna no fim.

**(d) Cuidados de conteúdo.** Três erros de fato no plano: (1) **Maimônides** dá razões para a lei do porco; não é a voz do "decreto sem razão" (essa é rabínica); (2) o **artigo de 1937 de Eliade** tem autoria contestada por ele: vai na disputa, não no fato, e o fato diz só o que a fonte aberta diz; (3) o nó `lente-cognitiva` está na **Europa**, então `chauvet` como "enquanto isso" da U34 era recusado pelo gerador. Cuidados novos: a frase do ópio não anda sozinha em cartão, título, busca ou brinquedo (com teste); *Dez Canoas* sem cartaz (é foto de pessoas aborígenes) e vídeo de instituição aborígene só com aviso; Tanna tratada como comunidade viva; fé pessoal de autor vivo só se ele mesmo a declara na obra citada; a lista dos vivos cresceu.

**(e) Arquivos entre as frentes.** Conflitos achados e fechados: B-base cria os 8 arquivos de peça vazios (o `sw.js` e o teste quebravam até D5 e D6 terminarem); conexão pertence à unidade da lente (dois grupos escreveriam `john-frum` → lente); as 14 fortes passam a ser de quem pesquisa a lente, no arquivo da unidade, e o G10 só registra; `trilha.json`, `CONTRATO.md` e o teste têm dono por etapa, em sequência; mídia de outra unidade se cita pelo id.

**(f) Cenas.** Todas saem com SVG e DOM, sem biblioteca e sem rede. Mudou a `tabela-lentes`: lentes em linhas e casos em colunas (oito colunas não cabem no painel da unidade), com tela cheia e desenho de celular abaixo de 720 px. `limiar` e `efervescencia` precisam de botões além do toque e do arraste (teclado e movimento reduzido); `quase-comum` diz "a teoria prevê". Nenhuma pede cor nova.

**(g) Fortes.** `c-forte-franklin-weber` saía de `revolucoes` (os conselhos são de 1748): agora sai de `iluminismo`. `c-forte-tylor-durkheim-boyer` virou `c-forte-tylor-boyer`, com Guthrie como fonte provável. `c-forte-homem-leao-boyer` só é documentada se o artigo ligar a estatueta à teoria. O fio "O terreiro, sete vezes" passava por três lentes: agora passa pelas sete.

**(h) Carga.** Sete sessões em todas, no teto. A U31 tinha a sombra de Eliade e os quatro casos na mesma sessão: a sombra foi para o chão ("Marburg, 1917, e Bucareste, 1937"). A última sessão da U34 perdeu os jogos comuns. Afirmações: o gerador trava em 15, e oito são dos casos; ficou dito o que tem prioridade nas outras. `umbanda` deixou de ser "enquanto isso" da U31.

**O que continua aberto, para o Lucas decidir:** Tanna como quarto caso (mantido); selo nas sete (mantido); vídeo de instituição aborígene mostra pessoas, e o cuidado da volta fala em "foto": este desenho aceita o vídeo publicado por eles e recusa cartaz e foto nossa; se a leitura for mais estrita, o vídeo sai. Buracos que seguem: nenhuma mulher e ninguém de fora da Europa e da América do Norte entre as sete; a África sem caso; e quase dois terços da tabela são aplicação, não texto do autor. A página tem de dizer isso.

