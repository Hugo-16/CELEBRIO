# A ficha do modelo

`modelos/<id>/ficha.json` guarda as decisões do modelo e alimenta o rascunho. `<id>`: minúsculas, sem acento, com hífen.
Tipos completos em `src/demo/rascunho/ficha.ts`; exemplo inteiro em `modelos/exemplo-lacre-oliva/`.

| Campo | O que pôr |
| --- | --- |
| `id`, `nome`, `versao` | id igual ao da pasta; versão "A", "B", "C" |
| `resumo` | uma ou duas frases para a pessoa entender a ideia |
| `inspiracao` | `fontes`, `aproveitar`, `naoCopiar` (listas) |
| `cores` | `papel`, `tinta` (texto), `destaque`, `faixa`, `folha`, `flor`, `metal`, em HEX |
| `nomes` | opcional: dois nomes de exemplo |
| `look` | visual próprio do modelo (evita repetir o molde do Laço de Cetim): `countdown` (`band` ou `solid-monogram` sem quadros), `sectionBands` (`torn` ou `clean`), `cards` (`flat` ou `elevated`), `photoFrame` (`classic` ou `lace`), `rsvpStyle` (`classic` ou `clean`), `footerStyle` (`dark` ou `scenic`), `programStyle` (`default` ou `vine` — ramo botânico que cresce ao rolar), `titleStyle` (`default` ou `embroidered` — fio bordado em relevo sutil) |
| `secoes` | uma frase por seção sobre o que ela leva da inspiração; chaves em `secoes.md` (`"traje": "Convidados em aquarela editorial"`) |
| `abertura` | ver abaixo |
| `pecas` | só as peças que serão geradas; as que não estão aqui usam o padrão do site |

Contraste: `tinta` e `destaque` sobre `papel` e sobre `faixa` devem passar de 4,5:1.

## Peça
```json
"divisor": { "desenho": "folhas", "descricao": "Ramo de oliveira em aquarela.", "prompt": "..." }
```
`descricao` é o que a pessoa lê; `prompt` pode ficar para depois da aprovação. `desenho` é um destes:
- fundos: `papel`, `linho`, `seda`, `liso`
- bordas: `papel-rasgado`, `renda`, `ondas`
- divisores: `flores`, `folhas`, `laco`, `linha`
- cantos: `arabesco`, `canto-flores`, `canto-folhas`
- outros: `aliancas`, `casal`, `buque`, `lacre`

Se nenhum representa a ideia, use `"svg": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='...' width='...' height='...'>...</svg>"`,
com a proporção da peça. Formas simples e as cores da ficha bastam. SVG sem script e sem link externo.

## Abertura
| Campo | O que pôr |
| --- | --- |
| `tipo` | `portas`, `envelope`, `cortina`, `flores`, `veu` ou `propria` |
| `fecho`, `corFecho` | em portas e envelope: `laco`, `lacre`, `fita`, `cordao` ou `nenhum` |
| `cor`, `fundo` | cor do tecido, flor, envelope ou portas; fundo atrás do convite fechado |
| `descricao`, `tecnica`, `segundos` | o que acontece, como será feito, duração |
| `passos` | legendas dos momentos, do fechado à capa (quatro fica bom) |
| `fechado`, `aberto` | como uma peça: `descricao`, `prompt`, `svg`. Sem eles, a imagem não entra na lista |
| `aberto.cantos` | onde há flores na capa: `sup-esq`, `sup-dir`, `inf-esq`, `inf-dir` |
| `quadros` | só em `propria`: um SVG de 720x1280 por momento, do fechado à capa |
| `promptVideo` | prompt do vídeo |
| `zoom` | só depois do vídeo pronto (ver `aberturas.md`) |
