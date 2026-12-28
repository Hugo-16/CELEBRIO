# Peças de um modelo

O nome do arquivo é a chave: use exatamente estes. O original vai na pasta da sua seção (`secoes.md`):
`modelos/<id>/originais/<secao>/<arquivo>.png`, por exemplo `originais/traje/casal.png`.

## Abertura e capa
| Arquivo | O que é | Formato |
| --- | --- | --- |
| `fechado` | Primeira tela. Sem nomes e sem cartão: o site escreve por cima | 9:16 |
| `fechado-sem-fecho` | Opcional. O mesmo convite sem laço ou lacre, se o vídeo for feito em duas partes | 9:16 |
| `aberto` | Fim da abertura **e** fundo da capa. Os 60% do meio ficam vazios para o texto | 9:16, a maior resolução |
| `abertura.mp4` | O movimento entre as duas | 9:16, 5 a 11 s |

## Peças separadas
| Arquivo | Campo no modelo | Onde aparece | Formato pedido | Sem ela |
| --- | --- | --- | --- | --- |
| `papel` | `paper` | Fundo do convite inteiro, repetido a cada 512 px | 1:1, sem emenda | cor lisa |
| `papel-oliva` | `countdownPaper` | Textura de papel fibroso na contagem regressiva sólida (opcional) | 1:1, sem emenda | cor lisa |
| `linho` | `linen` | Faixas: contagem, traje, fotos ou confirmação limpa | 9:16 | cor lisa |
| `moldura-renda` | `photoLaceFrame` | Moldura oval de renda branca bordada sobre a foto do casal (opcional) | 4:5, centro e borda transparentes | borda em CSS |
| `papel-rasgado` | `torn` | Beirada das faixas; a de cima é a mesma, virada | faixa 8:1, papel embaixo, transparente em cima | corte reto |
| `divisor` | `divider` | Embaixo de cada título | faixa 4:1, transparente | lírios em traço |
| `arabesco` | `corner` | Cantos de cima da contagem e da confirmação | 1:1, só o canto **esquerdo**, transparente | arabesco em traço |
| `aliancas` | `rings` | Topo da programação (pode ser arco, folhagem ou outro desenho do tema) | 3:2, transparente | alianças em traço |
| `ramo-programacao` | `programVine` | Ramo vertical ilustrado na Programação que cresce ao rolar (com `programStyle: "vine"`) | 1:4, transparente | desenho provisório |
| `icone-local` | `venueIcon` | Topo de Data e local (opcional, ex.: cachorrinho com flores ou gravura do tema) | 4:3, transparente | sem desenho |
| `local-moldura` | `venueFrame` | Ilustração do local em moldura exclusiva (opcional, ex.: moldura verde-oliva) | 4:3, transparente | sem desenho |
| `icone-hospedagem` | `staysIcon` | Topo de Hospedagem (opcional, para identidade única) | 1:1, transparente | sem desenho |
| `flores-presentes` | `giftsFlorals` | Base do cartão de Presentes (opcional) | 4:1, transparente | sem desenho |
| `rodape` | `footerArt` | Paisagem panorâmica em aquarela na base do Encerramento (com `footerStyle: "scenic"`) | 16:9 | cor lisa |
| `casal` | `couple` | Topo do traje (estilo único do modelo: aquarela, gravura, etc.) | 4:5, transparente | sem desenho |
| `casal-noivas`, `casal-noivos` | `coupleBrides`, `coupleGrooms` | Mesmo lugar, se o casal escolher | igual ao `casal`: mesmo traço, pose e tamanho | opção "Em breve" |
| `buque` | `bouquet` | Centro da confirmação | 4:5, **fundo branco puro**, inteiro, nada cortado | envelope desenhado |

`linho` pode ser seda ou outro tecido, `papel-rasgado` pode ser renda ou onda, `arabesco` pode ser flor, `buque` pode ser um lacre:
o nome diz o lugar, não o assunto.

## Quantas usar
- **Mínimo:** `fechado`, `aberto`, vídeo.
- **Recomendado:** mínimo + `papel`, `linho`, `papel-rasgado`, `divisor`, `arabesco`, `buque`.
- **Completo:** recomendado + `aliancas` e os três casais.

## Cuidados que já deram trabalho
- O divisor aparece umas seis vezes: precisa ser leve, sem detalhe miúdo (fica com cerca de 250 px de largura).
- O canto fica atrás dos botões do topo: o desenho tem de abraçar a beirada, não o centro.
- O papel tem de ser bem claro e quase sem contraste, senão a repetição aparece e atrapalha a leitura.
- A cor do papel, da borda e do convite aberto deve ser a mesma. Meça no `aberto` aprovado e ponha o HEX em `cores.papel`.
- Flores brancas em fundo branco somem no recorte. Peça transparência; se não vier, fundo magenta para folhagem e verde para o resto.
- Peça que não existe no convite (moldura de foto, lacre no calendário) precisa de um lugar novo no site: peça o ok antes.
