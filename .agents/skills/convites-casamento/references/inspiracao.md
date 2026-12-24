# Inspiração

## Como ler uma inspiração
Anote, nesta ordem: **material** (papel, tecido, flor), **cores** (4 a 6, com HEX), **luz**, **gesto da abertura**
(o que solta, o que se move, o que aparece), **ritmo** (segundos de cada momento), **letras** e **o que se repete** pelo convite.
**Divida por seção** com a tabela de `secoes.md`: de um vídeo, anote de que segundo a que segundo vai cada seção.
Separe o que é ideia (pode usar) do que é arte de alguém (não pode).

Depois procure no que já temos algo que resolva. Reaproveitar uma abertura pronta sai mais barato que criar outra.

## O que já temos no repositório
| Onde | O que ensina |
| --- | --- |
| `src/content/templates.ts`, modelo `laco-cetim` | O modelo completo: abertura, peças, textos |
| `src/assets/convites/laco-cetim/` | Tamanho e acabamento das peças finais |
| `src/app/invite/VideoOpening.tsx` | Abertura em vídeo: nomes presos ao cartão e passagem sem corte para a capa |
| `src/app/invite/ribbonTint.ts` | Trocar a cor do laço sem outro vídeo |
| `src/components/floral-curtain/` (`glicinias.html`) | Flores penduradas com física, reagem ao dedo |
| `src/components/pearl-curtain/` (`cortina.html`) | Fios de pérolas com física |
| `src/components/fabric-curtain/` (`glicinias.html?efeito=cortina`) | Cortina de tecido que corre pelo varão |
| `scripts/glicinias/PROMPTS.md` | Prompts de flores recortadas que funcionaram |
| `src/lib/motion.ts` | Curva e durações de movimento da marca |

## Sites de referência (ritmo e ideias, nunca arte ou texto)
- Sponsalia: https://sponsalia.app/pt · convite com envelope, cores e fontes trocáveis, decorações por seção
- Enlázate: https://enlazate.es/en
- VibeInvite: https://www.vibeinvite.me/en/wedding-invitations
- Greenvelope: https://www.greenvelope.com/wedding-invitations
- Invita: https://hello.invita.id/

Abra no navegador antes de citar o que cada um faz hoje: os sites mudam. Se não abrir, diga que não conseguiu ver.

## Repositórios de movimento
- GSAP Skills, https://github.com/greensock/gsap-skills: uso correto do GSAP com React.
- Motion Design Skill, https://github.com/lottiefiles/motion-design-skill: escolher personalidade e ritmo. A nossa é "premium".
- React Bits, https://reactbits.dev: efeitos prontos. O projeto já aceita `npx shadcn@latest add @react-bits/<Nome>-TS-CSS`.
- img2threejs, https://github.com/img2threejs/img2threejs: objetos 3D. Só se o 3D for a própria ideia; pesa no celular.

Antes de trazer código de fora, confira a licença, registre em `CREDITOS.md` e não some dependência se o GSAP resolver.

## Sugestões
Em toda proposta, traga pelo menos uma sugestão ligada à história do casal, ao lugar ou à estação, e diga o custo dela:
quantas imagens a mais e se a abertura já existe ou precisa ser feita.
