# Cortina de pérolas interativa (InteractivePearlCurtain)

Abertura de convite com dezenas de fios de pérolas que reagem ao dedo/mouse em tempo real.
Demonstração isolada: `cortina.html` (não passa pelo App do site). `?painel=0` esconde o painel de ajustes.

## Canvas 2D × Three.js (escolha: Canvas 2D)

| | Canvas 2D (escolhido) | Three.js / WebGL |
|---|---|---|
| Peso no pacote | 0 KB extra (cortina inteira ≈ 11 KB gzip) | +150 KB gzip só da biblioteca |
| Pérola realista | Esfera sombreada pixel a pixel uma vez (luz difusa, Fresnel, madrepérola iridescente, 2 brilhos, sombra de contato) e reutilizada de um atlas | Shader por pérola com InstancedMesh |
| Diferença visual | Câmera ortográfica + luz fixa: um sprite esférico é igual a uma esfera 3D iluminada | Ganharia só se a câmera ou a luz se movessem |
| Compatibilidade | Safari iOS e Chrome Android sem surpresas, sem perda de contexto WebGL | Perda de contexto em iOS com pouca memória, aquecimento de shaders |
| Custo por quadro | ~2.600 pérolas no celular (1 drawImage cada, do mesmo atlas) + física ~0,7 ms | Menor no desenho, igual na física |

A física é a parte cara de pensar, não de rodar: Verlet com restrições de distância + "long range attachment" custa < 1 ms por quadro no celular.

## Física

- Verlet, passo fixo de 1/120 s, gravidade, amortecimento e brisa suave.
- Restrições de distância entre pérolas vizinhas + "long range attachment" (Kim, Chentanez e Müller, 2012): o fio não estica.
  O "follow the leader" foi testado e descartado: ele fazia os fios se enrolarem sozinhos depois de alguns segundos.
- Dedo/mouse = cápsula que varre o trajeto do último passo. Empurra só o que está no raio, transfere parte da velocidade
  (direção + rapidez) e deixa o fio escorregar quando ele já está muito inclinado: o dedo passa entre as pérolas em vez de arrastar a cortina.
- Mouse com botão pressionado agarra a pérola mais próxima (o alcance é limitado ao comprimento do fio).
- Fios vizinhos da mesma camada colidem (círculo-círculo, com limite de empurrão).

## Desempenho

- devicePixelRatio limitado a 2 (1,6 e 1,25 nos níveis de qualidade mais baixos).
- Se o quadro passa de ~11 ms em média, o motor baixa a resolução e depois a densidade de fios (no máximo 2 vezes).
- Pausa com a aba em segundo plano; ao abrir, cancela o laço, remove os eventos e zera os canvas.
- `prefers-reduced-motion`: sem brisa, toque mais suave e abertura por esmaecimento.

## Referências e licenças

- guerrillacontra/html5-es6-physics-rope: MIT. Serviu de referência conceitual; nenhum código copiado.
- Os CodePens citados (soju22, guerrillacontra) e o codemyui não puderam ser abertos daqui (rede bloqueada).
  Nada deles foi copiado; CodePen públicos são MIT por padrão, mas não foi necessário reutilizar.
- makemyinvite.in/t/secret-garden: só referência estética.
