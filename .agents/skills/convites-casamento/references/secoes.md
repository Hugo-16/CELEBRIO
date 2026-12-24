# Seções do convite

Todo trabalho é dividido por seção: a leitura da inspiração, o rascunho, a lista de imagens, os prompts e as pastas dos originais.
**Cada imagem pertence a uma seção só** e é gerada uma vez, mesmo que apareça em várias.

| Seção (chave e pasta) | O que é no convite | Como reconhecer na inspiração | Imagens próprias | Usa das gerais |
| --- | --- | --- | --- | --- |
| `abertura` | O que se vê antes do toque e o movimento | envelope, portas, laço, lacre, cortina | `fechado`, `abertura.mp4` | nenhuma |
| `capa` | Primeira tela aberta, com nomes, data e cidade | nomes grandes, monograma, "convidam" | `aberto` | nenhuma |
| `geral` | Peças que se repetem pelo convite | fundo, textura, faixas, ramos entre títulos, cantos | `papel`, `linho`, `papel-rasgado`, `divisor`, `arabesco` | |
| `contagem` | Contagem regressiva | dias, horas e minutos, calendário | nenhuma | `linho`, `papel-rasgado`, `divisor`, `arabesco` |
| `historia` | Nossa história | texto ou foto do casal, linha do tempo dos dois | nenhuma (a foto é do casal) | `papel` |
| `local` | Data e local | cerimônia, recepção, mapa, endereço | nenhuma | `papel`, `divisor` |
| `hospedagem` | Hospedagem | hotéis, tarifas, reservas | nenhuma | `papel`, `divisor` |
| `programacao` | Programação do dia | horários, "itinerário", ícones de brinde e jantar | `aliancas` | `papel`, `divisor` |
| `traje` | Trajes indicados | "dress code", roupas, amostras de cor | `casal`, `casal-noivas`, `casal-noivos` | `linho`, `papel-rasgado`, `divisor` |
| `presentes` | Lista de presentes, Pix | "gift", lojas, chave Pix | nenhuma | `papel`, `divisor` |
| `confirmacao` | Confirmação de presença | "RSVP", formulário, "confirme até" | `buque` | `papel`, `divisor`, `arabesco` |
| `perguntas` | Perguntas frequentes | lista de perguntas | nenhuma | `papel`, `divisor` |
| `fotos` | Fotos dos convidados | galeria, "envie suas fotos" | nenhuma | `linho`, `papel-rasgado`, `divisor` |
| `final` | Encerramento | agradecimento, nomes no fim | nenhuma | nenhuma (cor do texto como fundo) |

A mesma tabela está em `SECOES`, em `src/demo/rascunho/ficha.ts`. Se uma mudar, mude a outra.

## Como usar
1. **Reconheça.** Diga a que seção pertence cada imagem, tela ou trecho de vídeo recebido. Se a pessoa já disser
   ("esta é a abertura", "este é o traje"), vale o que ela disse. Na dúvida entre duas, escolha a mais provável e avise.
2. **Mostre a divisão** numa tabela curta: seção, o que veio da inspiração, o que será gerado. Seção sem inspiração
   segue o estilo do conjunto; diga isso.
3. **Registre** em `secoes` na ficha uma frase por seção que leva algo da inspiração.
4. **Gere seção por seção**, na ordem da tabela, dizendo em qual está: "Seção Traje, imagem 1 de 1".
   Ao fechar uma seção, mostre-a no rascunho antes de passar à próxima.

## Quando a inspiração pede algo que a seção não tem
Exemplos: desenho de caixa em Presentes, ilustração da igreja em Data e local, roupas separadas no Traje.
O convite ainda não tem lugar para essas imagens. Diga qual seção seria, que precisa de um lugar novo no site e o custo em imagens,
e espere o ok antes de pôr na lista. Não gere imagem que não tem onde entrar.
