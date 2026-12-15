# Análise de visitantes (funil) com o PostHog

O site já manda os eventos do funil para o PostHog **só quando a pessoa clica em
"Aceitar" no aviso de cookies**. Enquanto a chave não for configurada, nada de
análise é carregado e o aviso continua só informativo.

## 1. Criar a conta (grátis)

1. Abra https://eu.posthog.com/signup (servidor na **Europa**, melhor para a LGPD).
2. Crie a conta com o seu Google ou e-mail. O plano grátis dá 1 milhão de eventos e
   5 mil gravações de sessão por mês. Não precisa cadastrar cartão.
3. Quando ele perguntar o que instalar, escolha **Web / JavaScript** e pule a parte de
   colar código (o código já está no site).
4. Copie a **Project API key** (começa com `phc_`). Ela também fica em
   *Settings → Project → General*. Essa chave é pública, pode ficar no site.

## 2. Colocar a chave no GitHub

1. Abra https://github.com/Hugo-16/CELEBRIO/settings/variables/actions
2. Clique em **New repository variable**.
3. Name: `VITE_POSTHOG_KEY` · Value: a chave `phc_...` · **Add variable**.
4. Abra https://github.com/Hugo-16/CELEBRIO/actions/workflows/deploy.yml e clique em
   **Run workflow** (ou espere o próximo push na main).

Depois de uns minutos, o aviso de cookies passa a ter "Recusar" e "Aceitar".

## 3. Ligar gravações e mapa de calor

Em *Settings → Project*:

- **Session replay**: ligue "Record user sessions".
- **Heatmaps** (ou *Toolbar → Authorized URLs*): adicione `https://hugo-16.github.io`.

## 4. Montar o funil

*Product analytics → New insight → Funnels*, e adicione os passos nesta ordem:

| Passo | Evento | Quando acontece |
|---|---|---|
| 1 | `Entrou no site` | abriu qualquer página do site (uma vez por visita) |
| 2 | `Começou a criar` | abriu a criação do convite |
| 3 | `Clicou em finalizar` | terminou as etapas e clicou em finalizar |
| 4 | `Convite criado` | fez login e o convite foi salvo |
| 5 | `Clicou em pagar` | clicou para pagar no painel |
| 6 | `Convite publicado` | pagamento confirmado |

Eventos extras para entender o caminho:

- `Viu os modelos` (propriedade `evento`) e `Abriu um modelo` (`evento`, `modelo`).
- `Avançou na criação` com `etapa` e `numero`: use *Breakdown by → etapa* para ver em
  qual etapa da criação as pessoas param.
- `Viu o login` e `Abriu o pagamento`.

Salve o funil num *Dashboard*. Em *Session replay* dá para assistir as visitas de quem
desistiu (clique na barra do passo do funil → *Watch recordings*).

## O que fica de fora (privacidade)

- Convite aberto pelo convidado (`#/c/...`) e prévia: nada é coletado.
- Painel: as telas não entram nas gravações nem nos cliques automáticos (classe
  `ph-no-capture`); só os eventos "Abriu o pagamento", "Clicou em pagar" e
  "Convite publicado".
- Ninguém é identificado; campos digitados e a prévia do convite ficam mascarados;
  endereços vão sem códigos de convite, tokens ou parâmetros.
- Quem clicar em "Recusar" (ou mudar em "Preferências de cookies", no rodapé) não
  carrega nada do PostHog.

Código: `src/lib/analytics.ts`, `src/components/legal/CookieNotice.tsx`.
