# Como ligar contas, Google, tradução e pagamento

Enquanto nada disto estiver configurado, a plataforma funciona em **modo demonstração**:
o cliente cria o convite, "entra", edita, cadastra convidados e até "paga", mas tudo fica
salvo só no navegador dele. Siga os passos abaixo, na ordem, para virar o serviço real.

Custo inicial: zero. Supabase, DeepL (até 500 mil caracteres por mês) e Google têm
planos grátis; o Mercado Pago cobra só a taxa de cada venda.

---

## 1. Supabase (contas, banco de dados e fotos)

1. Crie uma conta em https://supabase.com e um projeto novo (região **São Paulo**).
   Guarde a senha do banco num lugar seguro.
2. No projeto, abra **SQL Editor › New query**, cole todo o conteúdo de
   `supabase/migrations/0001_plataforma.sql` e clique em **Run**.
   Isso cria as tabelas (convites, convidados, fotos, pagamentos), as regras de acesso
   e as duas pastas de arquivos. Depois, numa nova query, rode também
   `supabase/migrations/0002_seguranca.sql` (reforços de segurança),
   `supabase/migrations/0003_radar_uso.sql` (medidor de uso para o radar do passo 8),
   `supabase/migrations/0004_musica.sql` (pasta só para a música do convite: áudio até 10 MB,
   20 envios por hora e até 30 arquivos por convite) e, por último,
   `supabase/migrations/0005_permissoes.sql` (libera as tabelas para quem está logado:
   projetos novos do Supabase não liberam sozinhos e o painel dá "permission denied") e
   `supabase/migrations/0006_whatsapp.sql` (WhatsApp do pagamento e quem aceitou receber
   novidades; no fim do arquivo estão a consulta da lista de remarketing e o comando para
   tirar da lista quem responder SAIR),
   `supabase/migrations/0007_convidados_whatsapp.sql` (WhatsApp de cada convidado para o
   envio guiado do painel; a página do convidado não mostra esse número) e
   `supabase/migrations/0008_convite_pago_fixo.sql` (depois de pago, nomes, data e modelo
   do convite não mudam mais; o resto continua editável),
   `supabase/migrations/0009_email_publicado.sql` (e-mail de convite publicado) e
   `supabase/migrations/0010_confirmacao_paga.sql` (confirmação de presença como
   adicional pago; quem já tinha publicado continua com ela).
3. Em **Project Settings › API**, copie:
   - **Project URL** (ex.: `https://abcd1234.supabase.co`)
   - **anon public key**
   Essas duas são públicas por natureza e podem ir para o site.
   **Nunca** coloque a `service_role key` no site nem no GitHub.
4. Em **Authentication › URL Configuration**:
   - **Site URL**: `https://hugo-16.github.io/CELEBRIO/`
   - **Redirect URLs**: adicione `https://hugo-16.github.io/CELEBRIO/**` e,
     para testar no computador, `http://localhost:5173/**`
5. Em **Authentication › Providers › Email**, deixe ligado (é o "link mágico" por e-mail).

## 2. Entrar com Google

1. Acesse https://console.cloud.google.com, crie um projeto (ex.: "Celebrio").
2. **APIs e serviços › Tela de consentimento OAuth**: tipo **Externo**, nome "Celebrio",
   seu e-mail de suporte, e publique o app (status "Em produção").
3. **APIs e serviços › Credenciais › Criar credenciais › ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**
   - Origens JavaScript autorizadas: `https://hugo-16.github.io`
   - URIs de redirecionamento autorizados:
     `https://SEU-PROJETO.supabase.co/auth/v1/callback`
     (o endereço exato aparece no Supabase, no passo seguinte)
4. Copie o **ID do cliente** e a **Chave secreta**.
5. No Supabase, **Authentication › Providers › Google**: ligue, cole os dois valores e salve.

## 3. Publicar o site já conectado

No GitHub, em **Settings › Secrets and variables › Actions › aba Variables**, crie:

| Nome | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL do passo 1.3 |
| `VITE_SUPABASE_ANON_KEY` | anon public key do passo 1.3 |

Depois rode **Actions › Deploy no GitHub Pages › Run workflow** (ou faça qualquer
push na `main`). A partir daí o login com Google e o banco de verdade já funcionam.

## 4. Tradução automática dos convites (DeepL)

1. Crie uma conta em https://www.deepl.com/pro-api (plano **API Free**).
2. Copie a chave de autenticação (a grátis termina em `:fx`).

## 5. Pagamento (Mercado Pago, Pix e cartão)

1. Em https://www.mercadopago.com.br/developers/panel crie uma aplicação
   (produto: **Checkout Pro**).
2. Em **Credenciais de produção**, copie o **Access Token** (`APP_USR-...`).
   Para testar antes, use as credenciais de teste.
3. Em **Webhooks**, cadastre a URL
   `https://SEU-PROJETO.supabase.co/functions/v1/mp-webhook`
   com o evento **Pagamentos**.
4. Na mesma tela, revele a **assinatura secreta** (secret) e guarde: ela vai no
   `MP_WEBHOOK_SECRET` do passo 6. Com ela, avisos falsos são recusados.

### E-mail de "convite publicado" (opcional)

Quando o pagamento é aprovado, o dono do convite recebe um e-mail com o link do
convite e um botão para compartilhar no WhatsApp (uma única vez por convite, no
idioma do convite).

1. Rode a migration `supabase/migrations/0009_email_publicado.sql` no SQL Editor.
2. Crie uma conta grátis em https://resend.com e uma **API Key** (permissão *Sending access*).
3. Nos segredos das funções, crie `RESEND_API_KEY` com essa chave.
4. Sem domínio próprio, o remetente é `onboarding@resend.dev` e o Resend só entrega
   para o e-mail da sua própria conta (bom para testar). Para enviar a qualquer
   cliente, verifique um domínio no Resend (**Domains**) e crie o segredo
   `EMAIL_FROM`, por exemplo `Celebrio <convites@seudominio.com.br>`.
5. Publique de novo a função `mp-webhook`. Sem `RESEND_API_KEY`, nada muda.

## 6. Enviar as funções do servidor

Precisa do Supabase CLI no computador (https://supabase.com/docs/guides/cli).
Na pasta do projeto:

```bash
supabase login
supabase link --project-ref SEU-PROJETO

supabase secrets set \
  DEEPL_API_KEY="sua-chave-deepl" \
  MP_ACCESS_TOKEN="APP_USR-..." \
  SITE_URL="https://hugo-16.github.io/CELEBRIO/" \
  SITE_ORIGIN="https://hugo-16.github.io" \
  INVITE_PRICE="57.90" \
  RSVP_PRICE="17.90" \
  MP_WEBHOOK_SECRET="assinatura-secreta-do-webhook"

supabase functions deploy translate
supabase functions deploy create-checkout
supabase functions deploy mp-webhook --no-verify-jwt
supabase functions deploy delete-account
supabase functions deploy delete-invite
supabase functions deploy usage-report --no-verify-jwt
```

Se preferir, eu (Claude) posso rodar esses comandos por você no seu computador.

## 7. Ajustes de segurança no painel do Supabase

- **Authentication › Providers › Email**: deixe **Confirm email** ligado (o acesso
  de parceiro é pelo e-mail da conta, então o e-mail precisa ser confirmado).
- **Authentication › Sign In / Providers**: deixe **Anonymous sign-ins** desligado.
- **Authentication › Rate Limits**: mantenha os limites padrão de envio de e-mail.
- **Project Settings › Data API**: só o esquema `public` exposto (padrão).
- Rode o **Security Advisor** (Database › Advisors) depois das migrations e confira
  que não aparece nenhuma tabela sem RLS.
- Guarde a `service_role key` só nos segredos das funções. Ela nunca vai para o site,
  para o GitHub nem para variáveis `VITE_`.

## 8. Radar diário de uso (plano grátis)

Todo dia às 8h (Brasília) o GitHub roda **Actions › Radar do Supabase**, que mede o
tamanho do banco (limite grátis 500 MB), as fotos no Storage (1 GB) e os usuários
ativos no mês (50 mil). Se algum passar de **50%**, abre um aviso (issue com a etiqueta
`radar-supabase`) atribuído a você; enquanto continuar acima, comenta lá todo dia.
Abaixo disso, só registra os números no resumo da execução. De quebra, a consulta
diária evita que o projeto grátis seja pausado por falta de uso.

Para ligar:

1. Gere um token aleatório (uma senha longa, 32+ caracteres, só letras e números).
2. No computador: `supabase secrets set RADAR_TOKEN="o-token"`
3. No GitHub, **Settings › Secrets and variables › Actions › aba Secrets › New repository
   secret**: nome `RADAR_TOKEN`, valor o mesmo token.
4. Rode **Actions › Radar do Supabase › Run workflow** uma vez para conferir.

O token só dá acesso aos números de uso. Para mudar o ponto de alerta, crie a variável
`RADAR_ALERT_AT` (ex.: `0.7` para 70%). A transferência de dados (egress, 5 GB/mês no
grátis) não aparece por SQL: confira em **Organization › Usage** no painel do Supabase.

## O que cada peça faz

| Peça | Para quê |
| --- | --- |
| Supabase Auth | Contas, "Entrar com Google" e link por e-mail |
| Tabelas + regras (RLS) | Cada casal só vê e edita os próprios convites; convidados só leem o convite publicado e respondem a confirmação |
| Storage | Fotos do casal (`invite-media`) e fotos enviadas pelos convidados (`guest-photos`) |
| `translate` | Traduz os textos do convite para as línguas escolhidas (DeepL) |
| `create-checkout` | Abre o pagamento no Mercado Pago: convite (R$ 57,90), confirmação de presença (mais R$ 17,90) ou os dois |
| `mp-webhook` | Recebe a confirmação do Mercado Pago e publica o convite e/ou ativa a confirmação de presença (só o servidor consegue marcar como pago) |
| `usage-report` | Números de uso para o radar diário (só com o `RADAR_TOKEN`) |
| `delete-account` | Botão "Excluir minha conta" em Meus dados (LGPD): apaga arquivos, convites e o usuário |
| `delete-invite` | Botão "Excluir convite" no painel: apaga os arquivos (fotos, música) e o convite; só rascunho (não pago) e só da dona ou do dono |

## Privacidade e termos (LGPD)

As páginas `#/privacidade`, `#/termos` e `#/minha-conta` já estão no site, nas 6 línguas
(textos em `src/content/legal/`). Antes do lançamento, preencha em `src/config/site.ts`:

- `legal.companyName` (razão social), `legal.cnpj`, `legal.address`
- `legal.dpoName` (encarregado de dados) e `legal.privacyEmail` (ou `contact.email`)
- `legal.forum` (cidade do foro) e, ao mudar o texto, `legal.updatedAt`

Campo vazio simplesmente não aparece: o trecho da frase que o usa some da página (por
exemplo, sem CNPJ a frase fica só com a razão social). Os textos são um modelo: vale a
revisão de um advogado.
