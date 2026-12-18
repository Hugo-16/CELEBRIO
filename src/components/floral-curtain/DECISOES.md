# Cortina de glicínias interativa (InteractiveFloralCurtain)

Abertura de convite com uma cortina de glicínias brancas fotorrealistas que reage ao dedo e ao mouse.
Demonstração isolada: `glicinias.html` (não passa pelo App do site). `?painel=0` esconde o painel de ajustes.

## Abordagem: 2.5D fotográfico + física

- **Fotos, não desenho.** 12 ramos reais (fotorrealistas, fundo transparente) num único atlas.
  Cada ramo na tela é uma dessas fotos, deformada pela física.
- **Esqueleto por ramo.** Corda Verlet de 14 pontos presa no topo (acima da tela).
- **Malha esfolada.** Cada ramo é uma faixa de 40 linhas (Catmull-Rom entre os pontos do esqueleto) com a foto
  mapeada. A largura segue a normal da curva; o ângulo é suavizado e a curvatura limitada para as pétalas não
  dobrarem por dentro. O comprimento da corda é fixo (restrição de distância + long range attachment), então a
  foto nunca estica no sentido do ramo.
- **Três camadas.** Fundo: menor, mais escuro e esverdeado, atlas desfocado, mais lento. Meio: a principal, com
  sombra suave no jardim. Frente: poucos ramos grandes nas laterais, desfocados (perto da câmera). Paralaxe leve
  com o ponteiro. O slider "Profundidade" controla escala, foco, luz e paralaxe.
- **Sem repetição visível.** Sorteio estável sem repetir o vizinho, espelhamento, comprimento, altura de fixação
  e tom diferentes por ramo.

## PixiJS × Three.js (escolha: PixiJS 8)

| | PixiJS 8 (escolhido) | Three.js |
|---|---|---|
| Natureza da cena | 2D com profundidade simulada: malhas texturizadas | 3D completo (câmera, luz, materiais) que não seria usado |
| Desenho | Malhas com < 100 vértices viram lote: ~60 ramos + sombras em poucas chamadas de desenho | Uma malha por ramo ou geometria instanciada própria |
| Peso | ~100 KB gzip, carregado só na tela da cortina (import dinâmico) | ~150 KB gzip |
| Física | a mesma nos dois (CPU, < 1 ms por quadro) | |

O Canvas 2D da cortina de pérolas não serve aqui: deformar fotos por triângulos em Canvas 2D é caro e serrilhado.

## Física (rope.ts)

- Verlet com passo fixo de 1/120 s, gravidade e amortecimento por camada.
- Restrições de distância + long range attachment (o ramo não estica) + rigidez de flexão parcial.
- Mola de forma ("Elasticidade"): devolve o ramo à vertical sob o ponto de fixação.
- Dedo/mouse = cápsula varrida no passo. Afasta só o que está no raio; parte da velocidade do ponteiro vira
  impulso, mais forte nas pontas e com teto (cacho é pesado, não voa). Ramo muito inclinado escorrega e volta.
- Ramos vizinhos da mesma camada se encostam de leve (reação secundária, sem efeito dominó).
- Brisa: rajada lenta que atravessa o jardim + oscilações próprias por ramo, em frequências que não sincronizam.
- Mouse com botão pressionado agarra o ramo mais próximo.

## Abertura (GSAP)

1. Os ramos do centro se afastam (empurrão do centro para fora).
2. Os pontos de fixação deslizam para as laterais, o centro primeiro, a frente um pouco antes e o fundo depois.
   A física mantém o balanço.
3. A câmera aproxima (escala 1 → 1,14) e o jardim cresce junto: entrada no jardim.
4. O convite aparece por baixo; itens com `data-curtain-reveal` surgem em sequência.
5. Assim que nenhum ramo está na tela, a física para e o WebGL é destruído.

## Desempenho

- Resolução limitada a 2 (1,6 e 1,3 nos níveis mais baixos). Atlas de 4096 px só em tela densa e aparelho capaz;
  senão 2048. Mipmaps ligados.
- Se o quadro passa de ~11 ms (ou < 42 fps) por 2 s, baixa resolução, menos ramos de fundo e sem sombra (máx. 2 vezes).
- Pausa com a aba em segundo plano. Imagens decodificadas sem worker e `pixi.js/unsafe-eval` por causa da CSP do site.
- `prefers-reduced-motion`: sem brisa, toque mais suave e abertura por esmaecimento.
- Sem WebGL: fica o jardim de fundo com monograma e botão (abre com esmaecimento).

## Imagens (licença)

- Os 12 ramos foram gerados no Higgsfield (modelo Nano Banana 3, fundo transparente, 2 folhas de 2048 px com 6
  ramos cada), na conta do Hugo. Não há foto de terceiros. Os prompts estão em `scripts/glicinias/PROMPTS.md`.
- `scripts/glicinias/montar-atlas.py` separa os ramos (watershed a partir de cada talo), monta os atlas, a versão
  desfocada e o fundo de jardim (bokeh desenhado pelo script). As folhas originais ficam na pasta do projeto
  (`celebrio/glicinias/fontes/`), fora do repositório.
