# Aberturas

## Escolher
| Abertura | Combina com | Situação | Custo |
| --- | --- | --- | --- |
| Portas com laço, lacre, fita ou cordão | clássico, papelaria | técnica pronta (Laço de Cetim) | 2 imagens + 1 vídeo |
| Envelope com aba e lacre | clássico, minimalista | mesma técnica do vídeo | 2 imagens + 1 vídeo |
| Cortina de glicínias | jardim, romântico | pronta e já é opção em todo convite | nenhum |
| Fios de pérolas | luxo, noite | componente pronto, falta ligar aos convites | código |
| Cortina de tecido | teatro, luxo, véu | componente pronto, falta ligar aos convites | 1 textura + código |
| Véu, papel que desenrola, outra | ideia própria | a criar | combinar antes |

Diga à pessoa em qual linha a ideia cai antes de fazer o rascunho. O modelo precisa de `art.opening` completo mesmo que o casal
depois escolha glicínias: a capa sai de lá.

## Ritmo
- 5 a 11 segundos, sempre com o botão de pular (já existe). Não acelere vídeo pronto.
- Três tempos: algo **solta**, algo **abre**, o convite **cresce** até virar a capa. Um movimento principal por vez.
- Começa devagar, tem peso, para sem quicar. Curvas e durações em `src/lib/motion.ts`.
- Câmera parada. O fim da abertura e a capa são a **mesma imagem**: a passagem não pode aparecer.
- Laço e lacre saem de cena inteiros; não ficam pendurados. Cortina corre para fora, sem abraçadeira.
- Nada começa sozinho: espera o toque, que também libera a música. Com "reduzir movimento", vai direto à capa.

## Técnica A: vídeo (a do Laço de Cetim)
1. Com `fechado` e `aberto` aprovados, gere o vídeo (prompt em `prompts.md`) e salve em `modelos/<id>/originais/abertura/abertura.mp4`.
   Se ficar confuso, faça em duas partes: `fechado` → `fechado-sem-fecho` → `aberto`, e junte com ffmpeg.
2. `python3 .agents/skills/convites-casamento/scripts/abertura.py <id> preparar`
   grava `abertura.mp4`, `abertura-inicio.jpg` e `abertura-fim.jpg`, e mede se a imagem final casa com o vídeo.
3. `python3 .../abertura.py <id> medir` cria uma folha de quadros numerados com régua em pixels do vídeo (720x1280).
   Refaça com `medir 130 180 4` no trecho em que o cartão se mexe. Dela saem duas medidas:
   - **`label`**: onde os nomes ficam em cada quadro, `[quadro, esquerda, direita, topo, base, opacidade]`. Repita a caixa enquanto
     estiver parada, ponha uma linha a cada 4 a 8 quadros quando mexer, e leve a opacidade a 0 antes de o papel virar.
     Sem cartão na arte, escolha uma área lisa.
   - **`zoom`**: o retângulo 9:16 do último quadro que vira a capa: só o interior do convite, sem as portas.
     `height = width * 16 / 9`. Copie também para `abertura.zoom` na ficha e veja a capa no rascunho.
4. Cor do laço trocável (`ribbon`): só se o fecho for a única coisa daquela cor em cena. O código atual separa **vermelhos**;
   outra cor exige adaptar `ribbonTint.ts`. Sem isso, não ponha `ribbon`.

## Técnica B: código
- **Peças com física** (flores, pérolas): recortes soltos. Parta de `floral-curtain/`.
- **Tecido ou papel em malha**: textura plana, sem dobras. Parta de `fabric-curtain/`.
- **Camadas com GSAP**: portas, aba e lacre em arquivos separados, girando na dobra. Mais simples, menos realista.

Faça numa página isolada, como `glicinias.html`, e só ligue ao convite depois do ok. Para ligar, siga o caminho de `glicinias` em
`src/app/invite/openings.ts`, `InviteView.tsx`, `src/app/panel/OpeningEditor.tsx` e nos textos dos seis idiomas.
Carregue bibliotecas pesadas só na hora, pause fora da tela e limpe tudo ao desmontar.
