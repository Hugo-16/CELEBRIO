# Celebrio — site institucional

Site público da **Celebrio**, marca de convites digitais para casamentos.
Esta etapa cobre apenas a apresentação da marca e dos modelos de demonstração.
Criação de convites, RSVP, painel dos noivos e pagamentos ficam para fases seguintes.

## Como rodar

Requisitos: Node.js 20 ou superior.

```bash
npm install
npm run dev       # ambiente de desenvolvimento em http://localhost:5173
npm run build     # gera a versão de produção em dist/
npm run preview   # serve o build localmente em http://localhost:4173
npm run lint      # verificação de código (oxlint)
npm run test:e2e  # testes de ponta a ponta no celular (Playwright, modo demonstração)
```

O conteúdo de `dist/` é estático e pode ser publicado em qualquer hospedagem
(Vercel, Netlify, Cloudflare Pages, GitHub Pages, servidor próprio). O build usa
caminhos relativos, então funciona também dentro de uma subpasta.

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Contato, redes sociais, link de lista de espera, navegação, efeitos | `src/config/site.ts` |
| Textos do site e do painel, nas 6 línguas | `src/i18n/site/*.ts` e `src/i18n/app/*.ts` |
| Categorias de evento e estilos dos filtros | `src/content/events.ts` |
| Modelos de convite por categoria (nomes, cores, dados de exemplo) | `src/content/templates.ts` |
| Ilustrações das categorias e dos convites | `src/components/EventMotifs.tsx` e `src/components/Ornament.tsx` |
| Criar um modelo de casamento novo no Antigravity (rascunho, peças, abertura, montagem) | skill `.agents/skills/convites-casamento/`, fichas em `modelos/`, página `rascunho.html` (só com `npm run dev`) |
| Convite sob medida (valor em `pricing.customPrice`; com `contact.whatsapp` vazio, o botão usa o e-mail) | `src/config/site.ts` e `src/components/CustomInvite.tsx` |
| Preço do convite e da confirmação de presença | `pricing` em `src/config/site.ts` e `supabase/functions/_shared/price.ts` |
| Plataforma (criação, painel, convite do convidado) | `src/app/` |
| Banco, login, tradução e pagamento | `supabase/` (veja `docs/CONFIGURAR.md`) |
| Perguntas frequentes | `src/content/faq.ts` |
| Cores, fontes, espaçamentos e curvas de animação | `src/styles/tokens.css` e `src/lib/motion.ts` |

Campos vazios em `src/config/site.ts` **não aparecem no site**. Por exemplo, o botão
"Acompanhar o lançamento" só surge quando `launchSignupUrl` é preenchido, e o bloco
de contato do rodapé só surge quando há e-mail, WhatsApp ou redes sociais.

## Paleta Pantone

As três cores da marca estão em `src/styles/tokens.css`, com o valor sRGB da
amostra digital publicada pela Pantone no Color Finder (pantone.com):

| Pantone | HEX | RGB |
| --- | --- | --- |
| P 17-1 C (creme) | `#F5E1C1` | 245, 225, 193 |
| P 102-8 C (índigo) | `#39418A` | 57, 65, 138 |
| P 50-16 C (vinho) | `#742428` | 116, 36, 40 |

Os demais tons do site são apenas misturas dessas três com branco ou preto.

## Fluxo "Escolher meu convite"

Rotas por hash, que funcionam no GitHub Pages sem configuração extra (`src/lib/router.ts`):

1. `#/convites`: escolha do tipo de evento
2. `#/convites/<categoria>?estilo=<estilo>`: modelos da categoria, com filtros
3. `#/convites/<categoria>/<modelo>`: detalhes do modelo
4. `#/criar?modelo=<modelo>`: assistente de criação em 4 passos (sem login)
5. `#/entrar`: login com Google ou link por e-mail
6. `#/painel/<id>/<seção>`: painel com editor, convidados, confirmações, mesas, fotos e pagamento
7. `#/c/<endereço>?g=<código>`: convite do convidado (envelope animado e confirmação)

Para incluir um modelo novo, basta acrescentar um item em `src/content/templates.ts`
com o `category` de uma categoria existente e `ready: true` (sem isso ele fica guardado, fora
do site; evento sem modelo pronto mostra "Em breve"). Ele aparece na listagem, nos filtros e
ganha página própria automaticamente.

## Modo demonstração e servidor

Sem as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, a plataforma roda em
**modo demonstração**: tudo fica salvo só no navegador e o pagamento é simulado.
Com elas, usa o Supabase (contas, Google, banco, fotos), a tradução automática (DeepL)
e o Mercado Pago. O passo a passo está em [`docs/CONFIGURAR.md`](docs/CONFIGURAR.md).

## Estrutura

```
src/
  App.tsx                 composição da página
  config/site.ts          dados ajustáveis da marca (único ponto de configuração)
  content/                textos, modelos e FAQ
  components/
    LilyMark.tsx          símbolo: buquê de lírios em SVG (versões completa e compacta)
    Logo.tsx              símbolo + nome em caligrafia
    Header.tsx            navegação fixa + menu mobile acessível
    Hero.tsx              abertura com prévia no celular
    Gallery.tsx           galeria de modelos + prévia em diálogo
    HowItWorks.tsx        fluxo planejado em 3 passos
    Benefits.tsx          diferenciais + itens "em desenvolvimento"
    Featured.tsx          convite em destaque com abertura de envelope (GSAP)
    About.tsx, Faq.tsx, FinalCta.tsx, Footer.tsx
    InviteCard.tsx        convite de demonstração em HTML/SVG (escala por container queries)
    Ornament.tsx          ornamentos botânicos originais
    PhoneFrame.tsx        moldura de celular em CSS
    RibbonTrail.tsx       rastro de fita no cursor (usa ribbons/Ribbons.jsx do React Bits)
    FoldTitle.tsx         títulos de seção que se desdobram como papel (FoldText)
    reactbits/            SplitText e FoldText do React Bits (TS + CSS)
  hooks/                  useReducedMotion, useReveal
  lib/motion.ts           GSAP + identidade de movimento
  styles/                 tokens.css e global.css
```

## Decisões principais

- **Stack:** Vite + React 19 + TypeScript. O projeto estava vazio; escolhemos a base mais
  simples compatível com React, GSAP e com o ecossistema shadcn/React Bits.
- **Sem fotos externas:** todos os convites, o logo, os ornamentos e o celular são desenhados
  em SVG/CSS. Isso evita problemas de licença, imagens quebradas e peso extra. Veja `CREDITOS.md`.
- **Fontes auto-hospedadas** via Fontsource (sem depender do Google Fonts em tempo real):
  Allura (logo, nomes, frases), Cormorant Garamond (títulos e textos editoriais),
  DM Sans (navegação e textos funcionais).
- **Movimento:** GSAP com `useGSAP` (limpeza automática), seguindo as orientações do
  repositório `greensock/gsap-skills` e a personalidade "premium" do `motion-design-skill`
  (uma curva assinatura, três durações, sem efeito elástico). Tudo respeita
  `prefers-reduced-motion`; nesse caso o conteúdo aparece já no estado final.
- **Rastro de fita:** componente `<Ribbons />` do React Bits (variante JS + CSS) em
  `src/components/ribbons/`, envolvido por `RibbonTrail.tsx`. Cores da paleta: verde folhagem ao
  fundo, lavanda no meio e ameixa como fio fino de contraste, com opacidade 0,4 e bordas suaves.
  A camada tem `pointer-events: none` e não troca o cursor. Só ativa com mouse/trackpad, desliga com
  movimento reduzido, economia de dados ou aparelhos modestos, e sem WebGL2 não desenha nada.
  Dois ajustes no código original, marcados com `[Celebrio]`: o loop dorme após 1,6 s sem
  movimento e o efeito ignora toque. Pode ser desligado em `siteConfig.effects.ribbonTrail`.
- **Animações do React Bits** (baixadas da registry pública, variantes TS + CSS, em
  `src/components/reactbits/`), escolhidas por combinarem com papelaria fina:
  - `SplitText`: o título do hero entra palavra por palavra, saindo de um leve desfoque.
  - `FoldText` (via `FoldTitle.tsx`): os títulos das seções se desdobram pela borda de cima,
    como um convite sendo aberto, com sombra de vinco bem leve.
  Com `prefers-reduced-motion`, título e seções renderizam texto puro e o brilho não corre.
  Descartados por destoarem da marca: efeitos de glitch, neon, partículas, 3D, cursores extras.
- **Three.js / img2threejs:** avaliado e **não usado**. Um objeto 3D não acrescentaria clareza
  à proposta de papelaria fina e custaria ~150 KB+ de JavaScript e GPU no celular.
- **Conteúdo honesto:** nenhum preço, depoimento, número de clientes ou link inventado.
  Os modelos são marcados como demonstração; RSVP e lista de convidados aparecem como
  "em desenvolvimento".

## Pendências de configuração

- [ ] E-mail, WhatsApp e redes sociais (`src/config/site.ts`)
- [ ] Link para acompanhar o lançamento (`launchSignupUrl`)
- [ ] URL pública do site (`url`) e imagem de compartilhamento (`og:image` no `index.html`)
- [ ] Valores e políticas comerciais, quando definidos (FAQ em `src/content/faq.ts`)
- [ ] Revisão final dos textos pela marca

## Acessibilidade e qualidade

- HTML semântico, link "Pular para o conteúdo", foco visível em todos os controles.
- Menu mobile com `aria-expanded`, fecha com Esc, clique fora ou ao escolher um link; foco
  preso no menu enquanto aberto e devolvido ao botão ao fechar.
- Prévia dos modelos em `<dialog>` nativo (foco gerenciado, Esc fecha, setas trocam o modelo).
- FAQ com `<details>/<summary>` nativos, operáveis por teclado.
- Áreas de toque de no mínimo 44–48 px; textos com contraste confortável sobre o marfim.

## shadcn MCP e registry do React Bits

O projeto já vem configurado:

- `components.json` declara a registry `@react-bits` (`https://reactbits.dev/r/{name}.json`)
  e o alias `@/` → `src/` (também em `tsconfig.app.json` e `vite.config.ts`).
- `.mcp.json` registra o servidor MCP do shadcn (`npx shadcn@latest mcp`) para o Claude Code.

Ao abrir a pasta do projeto no Claude Code, aceite o servidor `shadcn` quando ele pedir.
Depois disso dá para pedir, por exemplo, "procure componentes de texto no @react-bits".

Pela linha de comando:

```bash
npx shadcn@latest view @react-bits/Ribbons-TS-CSS   # ver o código antes de instalar
npx shadcn@latest add @react-bits/Ribbons-TS-CSS    # instalar
```

O site não usa Tailwind. Prefira as variantes `-TS-CSS` dos componentes do React Bits e
revise cada componente (dependências e licença) antes de adicioná-lo. Os nomes diferenciam
maiúsculas: `SplitText-TS-CSS`, não `split-text`. A lista completa está em
`https://reactbits.dev/r/registry.json`.
