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

## Técnica A: vídeo (a do Laço de Cetim e do Jardim ao Entardecer)
1. **Sempre gerar em Retrato 9:16 no Google Flow:** o chat comum do Gemini força vídeos horizontais (16:9), o que achata e duplica o cartão. Use o **Google Flow** em modo *Frames to Video* com proporção **9:16 (Portrait)** selecionada antes de gerar.
2. **Garantir respiro no topo e alinhamento pixel a pixel ANTES de gerar o vídeo (evita deformações e encolhimento):**
   - Em aberturas de **envelope**, posicione o envelope fechado **mais para baixo na tela** (deixando pelo menos **30% a 35% de margem limpa no topo**) para que a aba triangular aberta caiba folgada sem nunca encostar na borda superior.
   - Meça em pixels a largura, altura e a linha da dobra do envelope no primeiro e no último quadro: **os dois devem ter exatamente o mesmo tamanho e posição**. Qualquer diferença de altura faz o Veo encolher o envelope no meio do vídeo.
3. **Dividir em 2 clipes curtos usando o último quadro real do Clipe 1 (emenda 100% invisível):**
   - **Clipe 1:** `fechado` → envelope aberto (lacre sai + aba abre reta). Se o cartão no final inventar outro desenho, **corte o Clipe 1 exatamente no segundo em que a aba terminou de abrir** (com `ffmpeg`) e extraia esse último quadro real (`clipe1-corte.png`).
   - **Clipe 2:** use `clipe1-corte.png` como **primeiro quadro** e a capa final (`aberto` ou `aberto-dia`) como **último quadro**. No prompt, reforce que a aba **já está aberta e parada**, que o cartão desliza **sempre por trás do bolso em V** (sem atravessar a frente) e só dá zoom depois que o envelope sair por baixo.
   - Emende os dois clipes com `ffmpeg` usando uma micro-fusão (`xfade` de ~0,14s) e **termine o vídeo com um crossfade suave (~0,6s) direto para a imagem HD final da capa** (`abertura-fim.jpg` ou `abertura-fim-dia.jpg`): isso elimina qualquer micro-desvio de enquadramento do Veo e garante transição **matematicamente zero-pulo (0 pixels)** tanto do vídeo para a capa quanto entre Dia e Noite!
4. **Capas Dia / Noite:** comece sempre no modo padrão definido (ex.: **Dia**) sem depender do relógio do aparelho, evitando delay na abertura — o convidado alterna no botão Sol/Lua quando quiser.
5. `python3 .agents/skills/convites-casamento/scripts/abertura.py <id> preparar` (ou `ffmpeg` no Windows) grava `abertura.mp4`, `abertura-inicio.jpg` e `abertura-fim.jpg`, e mede se a imagem final casa com o vídeo.
6. `python3 .../abertura.py <id> medir` cria uma folha de quadros numerados com régua em pixels do vídeo (720x1280).
   Refaça com `medir 130 180 4` no trecho em que o cartão se mexe. Dela saem duas medidas:
   - **`label`**: onde os nomes ficam em cada quadro, `[quadro, esquerda, direita, topo, base, opacidade]`. Repita a caixa enquanto
     estiver parada, ponha uma linha a cada 4 a 8 quadros quando mexer, e leve a opacidade a 0 antes de o papel virar.
     Sem cartão na arte, escolha uma área lisa.
   - **`zoom`**: o retângulo 9:16 do último quadro que vira a capa. Quando o próprio vídeo já faz o zoom até preencher 100% da tela, use `{ x: 0.36, y: 0.64, width: 719.28, height: 1278.72 }` (o `VideoOpening` faz a troca invisível imediata sem zoom duplo).
7. Cor do laço trocável (`ribbon`): só se o fecho for a única coisa daquela cor em cena. O código atual separa **vermelhos**;
   outra cor exige adaptar `ribbonTint.ts`. Sem isso, não ponha `ribbon`.

## Técnica B: código
- **Peças com física** (flores, pérolas): recortes soltos. Parta de `floral-curtain/`.
- **Tecido ou papel em malha**: textura plana, sem dobras. Parta de `fabric-curtain/`.
- **Camadas com GSAP**: portas, aba e lacre em arquivos separados, girando na dobra. Mais simples, menos realista.

Faça numa página isolada, como `glicinias.html`, e só ligue ao convite depois do ok. Para ligar, siga o caminho de `glicinias` em
`src/app/invite/openings.ts`, `InviteView.tsx`, `src/app/panel/OpeningEditor.tsx` e nos textos dos seis idiomas.
Carregue bibliotecas pesadas só na hora, pause fora da tela e limpe tudo ao desmontar.
