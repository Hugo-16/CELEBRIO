# Créditos, fontes e licenças

## Imagens e ilustrações

Nenhuma fotografia ou imagem externa é usada. Logo (buquê de lírios), ornamentos,
ícones, convites de demonstração, envelope e moldura de celular foram criados
especificamente para a Celebrio, em SVG e CSS, dentro deste projeto.

A textura de papel é gerada por filtro SVG (`feTurbulence`) em `src/styles/tokens.css`.

## Fontes (auto-hospedadas via Fontsource)

| Fonte | Uso | Licença |
| --- | --- | --- |
| Allura (Robert Leuschke / TypeSETit) | logo, nomes, frases românticas | SIL Open Font License 1.1 |
| Cormorant Garamond (Christian Thalmann) | títulos e textos editoriais | SIL Open Font License 1.1 |
| DM Sans (Colophon Foundry / Google) | navegação, rótulos, textos pequenos | SIL Open Font License 1.1 |
| Great Vibes, Parisienne, Pinyon Script, Alex Brush, Tangerine, Dancing Script, Playfair Display, EB Garamond, Libre Baskerville, Lora, Cinzel, Marcellus, Italiana, Montserrat, Raleway, Josefin Sans, Jost | opções do editor para nomes, títulos e textos do convite (src/content/fonts.ts); cada uma só é baixada quando usada | SIL Open Font License 1.1 |

## Bibliotecas

| Pacote | Uso | Licença |
| --- | --- | --- |
| react, react-dom | interface | MIT |
| gsap, @gsap/react | animações de entrada, revelação e envelope | GSAP Standard "No Charge" License (uso gratuito, inclusive comercial) |
| @fontsource/* | arquivos de fonte | OFL 1.1 (fontes) / MIT (pacote) |
| React Bits — `Ribbons` (src/components/ribbons/) | rastro de fita no cursor; código fornecido pela marca a partir de reactbits.dev, com dois ajustes marcados `[Celebrio]` | MIT + Commons Clause (React Bits, David Haz): uso livre em projetos, inclusive comerciais; não pode ser revendido como componente isolado |
| React Bits — `SplitText` (src/components/reactbits/SplitText.tsx) | título do hero entra palavra por palavra, saindo do desfoque; usa o plugin SplitText do GSAP (gratuito desde o GSAP 3.13) | MIT + Commons Clause (React Bits, David Haz) |
| React Bits — `FoldText` (src/components/reactbits/FoldText.*) | títulos das seções se desdobram como papel ao entrar na tela; um ajuste marcado `[Celebrio]` | MIT + Commons Clause (React Bits, David Haz) |
| React Bits — `GlareHover` (src/components/reactbits/GlareHover.*) | brilho acetinado discreto nos cartões da galeria ao passar o mouse | MIT + Commons Clause (React Bits, David Haz) |
| vite, typescript, oxlint | ferramentas de desenvolvimento | MIT |

## Referências consultadas (sem reutilização de código, texto ou imagem)

- GSAP Skills — https://github.com/greensock/gsap-skills (MIT): padrões de `useGSAP`, escopo e limpeza.
- LottieFiles Motion Design Skill — https://github.com/lottiefiles/motion-design-skill (MIT):
  personalidade de movimento "premium", durações e curvas.
- img2threejs — https://github.com/img2threejs/img2threejs (Apache 2.0): avaliado, não utilizado.
- Registry pública do React Bits (https://reactbits.dev/r/registry.json): componentes acima baixados nas variantes TS + CSS.
- React Bits Pro, Ribbon Trail — https://pro.reactbits.dev/docs/components/ribbon-trail: referência visual.
- Sites de mercado citados no briefing: usados apenas como referência de ritmo e hierarquia.

## Bandeiras dos idiomas

As bandeiras em `src/assets/flags/` vêm do projeto [flag-icons](https://github.com/lipis/flag-icons) (versão 7.8.0, formato 1x1), de Panayiotis Lipiridis, sob a licença MIT.
