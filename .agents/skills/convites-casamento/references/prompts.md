# Prompts para o Nano Banana 3

Prompts em **inglês** (o modelo segue melhor os detalhes de foto); a explicação para a pessoa em português.
Entregue um por vez, em bloco de código, com a seção no título e o caminho para salvar: **Traje: casal**, `originais/traje/casal.png`. Ferramentas mudam: se um limite importar
(resolução, transparência, cota), confira na documentação atual antes de afirmar.

## Receita
1. **Enquadramento:** `Photorealistic product still, top-down, vertical 9:16, filling the whole frame.`
2. **Assunto e material**, com HEX: `thick handmade cotton paper in warm ivory (#EFE8DA)`.
3. **Lugar de cada coisa:** `exactly in the center`, `only in the top right corner`, `the central 60% is empty and calm`.
4. **Luz:** `soft diffused daylight from the upper left, gentle realistic shadows`. A mesma frase em todas as peças.
5. **Estilo:** `editorial wedding stationery photography` ou `delicate watercolor and fine ink line`.
6. **O que não pode:** `No text, no letters, no logos, no hands, no watermark.`

Da segunda imagem em diante, anexe a referência aprovada e comece com
`Same paper, same light and same color palette as the reference image.`

## Fundo
- Ornamentos: `Isolated on a fully transparent background (PNG with alpha), no shadow, no backdrop.`
- Se vier sem transparência, refaça trocando essa frase por `on a flat solid pure magenta background (#FF00FF)` (folhagem)
  ou `pure green background (#00FF00)` (o resto). O script recorta as duas.
- Desenho a traço (casal, alianças) também pode vir em branco puro. Buquê é sempre em branco puro.
- Tecido transparente (tule, voil, renda): fundo preto puro; a transparência sai do brilho.
- Tecido que vai mudar de cor no site: gere em marfim. Exceção: veludo, gere na cor escura.

## Modelos por peça
Troque o que está entre colchetes. Os do convite fechado, aberto e das oito peças estão completos em
`modelos/exemplo-lacre-oliva/ficha.json`.

**fechado**
```
Photorealistic product still, top-down, vertical 9:16, filling the whole frame. A closed [gatefold invitation / envelope] of [paper, HEX] lying on [surface, HEX]. [Relief or pattern]. [Bow / wax seal, HEX] exactly in the center. The area at about 30% of the height is plain and calm. Soft diffused daylight from the upper left, gentle realistic shadows, editorial wedding stationery photography, high detail. No text, no letters, no logos, no hands, no watermark.
```

**aberto** (com `fechado` anexado)
```
Same paper, same light and same color palette as the reference image. The same invitation, same camera, same position, now fully opened: [where the panels are], and the [bow / seal] is gone. The inner card fills the center, with [flowers, technique, HEX] only in [corners]. The central 60% of the card is empty and calm. Vertical 9:16. No text, no letters, no logos, no hands, no watermark.
```

**papel** e **linho**
```
Seamless tileable texture, square 1:1. Flat close-up of [paper, HEX], very subtle grain, even lighting, no shadows, no folds, no vignette. Must tile on all four sides. No text, no watermark.
Flat textile scan, vertical 9:16, of [fabric, HEX], visible soft weave, laid perfectly flat, fills the whole frame, even light, no wrinkles, no shadows. No text, no watermark.
```

**vídeo da abertura** (Veo no **Google Flow** em modo **9:16 Retrato / Portrait** com `First Frame` e `Last Frame`)
- **Cuidados obrigatórios no prompt de envelope:** deixe explícito que o corpo do envelope fica 100% fixo sem tremer nem encolher (`stays completely fixed in exact size and position, never shrinking, never trembling`), que a ponta da aba passa **por cima** do bolso (`rests clearly ON TOP OF the lower pocket seam`), que a aba abre reta como cartão grosso (`rigid cardstock flap, zero curling or bending at the tip`), e no Clipe 2 que a aba **já está aberta** e o cartão desliza **por trás** do bolso em V (`stays strictly BEHIND the front V-shaped pocket, never clipping through`) antes do zoom final.
```
Use the first image as the first frame and the second image as the last frame. Vertical 9:16 portrait video, completely locked top-down camera, zero camera shake, no cuts. [What loosens and how it leaves the frame], then [what opens, rigid and straight on its hinge], with real paper weight and soft moving shadows, revealing the inner card cleanly as in the last frame. Calm, elegant, continuous movement. No new objects, no hands, no text, no morphing, no sound.
```

## Conferir cada imagem antes de seguir
- Nenhuma letra, marca ou mão. Nada cortado que devia estar inteiro.
- O meio está vazio onde vai o texto.
- Papel, luz e cores iguais aos da referência. O modelo costuma inventar flor no meio do cartão: olhe.
- No `aberto`, o convite está no mesmo lugar e tamanho que no `fechado`.

Para corrigir, peça uma mudança só: `Keep everything exactly the same. Only [change].`
