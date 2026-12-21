import type { LegalTexts } from './types'

const texts: LegalTexts = {
  translationNote: '',
  privacy: {
    title: 'Política de Privacidade',
    intro: [
      'Esta política explica quais dados pessoais a Celebrio trata, para quê, com quem eles são compartilhados e como você exerce os seus direitos, conforme a Lei Geral de Proteção de Dados Pessoais (Lei 13.709/2018, LGPD).',
      '[[A Celebrio é operada por {company}[[, CNPJ {cnpj}]][[, com sede em {address}]] ("Celebrio", "nós").]]',
    ],
    sections: [
      {
        id: 'quem',
        title: '1. Quem é responsável pelos dados',
        body: [
          'A Celebrio é a **controladora** dos dados da sua conta e dos pagamentos.',
          'Quanto aos dados dos convidados, quem decide quem convidar e o que perguntar são os anfitriões (o casal ou quem organiza o evento). A Celebrio trata esses dados para prestar o serviço aos anfitriões e segue as instruções deles, como apagar um convidado ou um convite.',
          '[[Encarregado pelo tratamento de dados (DPO): {dpo}[[, pelo e-mail {email}]].]]',
        ],
      },
      {
        id: 'dados',
        title: '2. Quais dados tratamos',
        body: [
          '**Conta dos anfitriões:** nome, e-mail, foto de perfil e identificador da conta Google (quando você entra com o Google) ou apenas o e-mail (quando entra pelo link enviado por e-mail).',
          '**Conteúdo do convite:** nomes de quem celebra, data, cidade, locais, textos, fotos, músicas, dados para presentes (como chave Pix e nome do titular) e o nome e e-mail de quem você convida para editar o convite com você.',
          '**Convidados:** nomes, se a pessoa é criança e a faixa de idade, a resposta de presença, restrições alimentares e observações, necessidade de transporte, datas de chegada e partida, onde vai se hospedar e número da reserva, prato escolhido no menu, respostas às perguntas dos anfitriões, mensagem aos anfitriões, mesa e as fotos enviadas ao álbum com o nome de quem enviou. Se os anfitriões informarem, também o WhatsApp de cada convite, usado só para abrir a conversa no WhatsApp dos próprios anfitriões com o link do convite (a Celebrio não envia mensagens aos convidados) e para marcar a quem o convite já foi enviado.',
          '**Pagamento:** o pagamento é feito no Mercado Pago. Recebemos só o resultado (aprovado, pendente ou recusado), o valor e o número da transação. Não recebemos nem guardamos dados de cartão.',
          '**WhatsApp:** o número que você informa, se quiser, na hora do pagamento, e se aceitou ou não receber novidades da Celebrio, com a data e o texto do aceite.',
          '**Dados técnicos:** endereço IP, data e hora de acesso e informações do navegador registrados pelos nossos provedores de hospedagem, além do que fica guardado no seu próprio navegador (veja a seção de cookies).',
        ],
      },
      {
        id: 'finalidades',
        title: '3. Para que usamos e com qual base legal',
        body: [
          '- Criar e manter a sua conta, montar, publicar e exibir o convite, receber as respostas e o álbum de fotos: **execução de contrato** (art. 7º, V, da LGPD).',
          '- Processar o pagamento, emitir documentos fiscais e cumprir obrigações legais e regulatórias, inclusive guardar registros de acesso por 6 meses (Marco Civil da Internet, art. 15): **cumprimento de obrigação legal** (art. 7º, II).',
          '- Manter a segurança, evitar fraudes e abusos e melhorar o funcionamento do serviço: **legítimo interesse** (art. 7º, IX), sempre de forma compatível com o que você espera.',
          '- Restrições alimentares e observações que possam revelar dados de saúde (como alergias ou intolerâncias): **consentimento específico e destacado** de quem responde (art. 11, I), pedido no próprio formulário de confirmação.',
          '- Enviar avisos sobre o seu pedido para o WhatsApp informado no pagamento: **execução de contrato** (art. 7º, V).',
          '- Enviar novidades e ofertas da própria Celebrio pelo WhatsApp (por exemplo, para a próxima comemoração): **consentimento** (art. 7º, I), só se você marcar a caixa, que vem desmarcada. Você pode sair quando quiser respondendo SAIR a qualquer mensagem ou desmarcando a opção em [Meus dados](#/minha-conta), sem custo e sem afetar o seu convite.',
          'Não vendemos dados pessoais, não fazemos publicidade direcionada de terceiros e não usamos os dados dos convidados para nenhuma outra finalidade. Mensagens de novidades só vão para anfitriões que pediram.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '4. Com quem compartilhamos',
        body: [
          'Só com fornecedores necessários para o serviço funcionar, que tratam os dados segundo as nossas instruções:',
          '- **Supabase** (banco de dados, login e armazenamento de arquivos);',
          '- **Google** (login com a conta Google, quando você escolhe essa opção);',
          '- **Mercado Pago** (pagamento; os dados de pagamento seguem a política de privacidade do Mercado Pago);',
          '- **GitHub** (hospedagem das páginas do site);',
          '- **PostHog** (análise de uso do site, só se você aceitar no aviso de cookies);',
          '- **WhatsApp (Meta)** (envio dos avisos e, para quem aceitou, das novidades);',
          '- **DeepL** (tradução automática do texto do convite, só quando essa função estiver ativa).',
          'Alguns desses fornecedores guardam dados fora do Brasil. Nesses casos, a transferência internacional acontece com base no art. 33 da LGPD, com garantias contratuais de proteção.',
          'Também podemos compartilhar dados quando exigido por lei ou por ordem de autoridade competente.',
        ],
      },
      {
        id: 'publico',
        title: '5. O que fica visível no convite',
        body: [
          'O convite publicado pode ser aberto por qualquer pessoa que tenha o link. As fotos, músicas e imagens enviadas ficam acessíveis pelo endereço do arquivo. Cada convidado recebe um link individual; as respostas de presença só aparecem para os anfitriões.',
          'Por isso, compartilhe o link só com quem você convidou e não coloque no convite informações que não queira tornar visíveis a quem tiver o link.',
        ],
      },
      {
        id: 'retencao',
        title: '6. Por quanto tempo guardamos',
        body: [
          'Os dados da conta e dos convites ficam guardados enquanto a sua conta existir. Você pode apagar um convidado ou um convite a qualquer momento no painel, e excluir a conta inteira em [Meus dados](#/minha-conta).',
          'Ao excluir a conta, apagamos na hora a conta, os convites, os convidados, as respostas e as fotos. Cópias de segurança dos provedores são substituídas nos ciclos normais deles.',
          'Guardamos pelo prazo exigido em lei apenas o que for obrigatório: registros de acesso (6 meses) e registros de pagamento e documentos fiscais. Os dados da transação também ficam com o Mercado Pago, conforme a política dele.',
          'O WhatsApp fica guardado enquanto a conta existir ou até você apagá-lo em [Meus dados](#/minha-conta). Se você sair das novidades, paramos de enviá-las na hora e guardamos só o registro de quando aceitou e de quando saiu, para comprovar o consentimento.',
        ],
      },
      {
        id: 'direitos',
        title: '7. Seus direitos',
        body: [
          'Pela LGPD (art. 18), você pode pedir a qualquer momento:',
          '- confirmação de que tratamos seus dados e acesso a eles;',
          '- correção de dados incompletos, inexatos ou desatualizados;',
          '- anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei;',
          '- portabilidade dos dados;',
          '- eliminação dos dados tratados com base no consentimento e revogação do consentimento;',
          '- informação sobre com quem compartilhamos os dados e sobre a possibilidade de não consentir.',
          '**Anfitriões:** em [Meus dados](#/minha-conta) você baixa uma cópia de tudo o que guardamos sobre os seus convites e pode excluir a sua conta. Lá você também muda o seu WhatsApp e escolhe se quer receber novidades.',
          '**Convidados:** você pode pedir aos anfitriões que corrijam ou apaguem a sua resposta[[, ou escrever para {email}. Nesse caso, informe o link do convite para encontrarmos os seus dados]].',
          'Respondemos em até 15 dias. Se não ficar satisfeito, você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.',
        ],
      },
      {
        id: 'criancas',
        title: '8. Crianças e adolescentes',
        body: [
          'A conta de anfitrião é só para maiores de 18 anos. Nomes e faixas de idade de crianças só entram no convite quando informados pelo adulto responsável que responde a confirmação, e são usados apenas para a organização do evento, no melhor interesse da criança (art. 14 da LGPD).',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Segurança',
        body: [
          'Usamos conexão criptografada (HTTPS), regras de acesso no banco de dados que limitam cada convite aos seus anfitriões e links individuais difíceis de adivinhar para os convidados. Nenhum sistema é totalmente imune a falhas; se acontecer um incidente de segurança que possa causar risco ou dano relevante, avisaremos os afetados e a ANPD, como manda a lei.',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookies e armazenamento no navegador',
        body: [
          'A Celebrio não usa cookies de publicidade. Guardamos no seu navegador (armazenamento local) o que é essencial para o site funcionar:',
          '- a sessão de login, para você continuar conectado;',
          '- o idioma escolhido;',
          '- o rascunho do convite que você ainda não salvou;',
          '- o registro de que você já viu o aviso de cookies e a sua escolha sobre a ferramenta de análise.',
          'Por serem essenciais, esses itens não dependem de consentimento. Você pode apagá-los nas configurações do navegador, mas aí sairá da conta e perderá o rascunho. Ao entrar com o Google ou pagar no Mercado Pago, você passa pelas páginas deles, que têm suas próprias políticas de cookies.',
          '**Ferramenta de análise (só com a sua permissão):** se você clicar em “Aceitar” no aviso de cookies, usamos o PostHog (servidores na União Europeia) para contar visitas e entender em que etapa as pessoas desistem de criar o convite, com mapas de cliques e gravações da navegação no site. Ninguém é identificado pelo nome ou e-mail, os campos que você digita ficam mascarados, endereços vão sem códigos de convite e nada é coletado no painel nem nos convites abertos pelos convidados. Se clicar em “Recusar”, nada disso é carregado. Você pode mudar de ideia quando quiser em “Preferências de cookies”, no rodapé do site.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Alterações desta política',
        body: [
          'Podemos atualizar esta política para refletir mudanças no serviço ou na lei. A data da última atualização fica no topo da página; mudanças importantes serão avisadas no site ou por e-mail.',
        ],
      },
      {
        id: 'contato',
        title: '12. Contato',
        body: ['[[Para qualquer assunto sobre privacidade ou dados pessoais: {email}.]]'],
      },
    ],
  },
  terms: {
    title: 'Termos de Uso',
    intro: [
      'Estes termos regem o uso do site e da plataforma Celebrio[[, operados por {company}[[, CNPJ {cnpj}]][[, com sede em {address}]]]]. Ao criar uma conta ou comprar um convite, você concorda com eles e com a [Política de Privacidade](#/privacidade).',
    ],
    sections: [
      {
        id: 'servico',
        title: '1. O serviço',
        body: [
          'A Celebrio oferece convites digitais para celebrações. Você escolhe um modelo, personaliza os textos, fotos e músicas, publica o convite e compartilha o link com os convidados, que podem confirmar presença e enviar fotos. No painel, você acompanha as respostas e organiza convidados e mesas.',
        ],
      },
      {
        id: 'conta',
        title: '2. Sua conta',
        body: [
          'Para criar uma conta, você precisa ter pelo menos 18 anos e informar um e-mail válido. O acesso é feito pela conta Google ou por um link enviado ao seu e-mail; você é responsável por manter esse e-mail seguro. Você pode convidar outra pessoa para editar o convite com você; ela terá acesso ao convite e aos dados dos convidados.',
        ],
      },
      {
        id: 'preco',
        title: '3. Preço e pagamento',
        body: [
          'Criar e editar o convite é grátis. Para publicá-lo, há um pagamento único de {price} por convite, sem mensalidade. A confirmação de presença pela Celebrio é um serviço opcional, cobrado à parte: mais {rsvpPrice} por convite, também em pagamento único, que pode ser contratado ao publicar ou depois. O pagamento é feito pelo Mercado Pago (Pix, cartão ou boleto), e o convite é publicado assim que o Mercado Pago confirma a aprovação. O preço em vigor é o mostrado no site no momento da compra.',
        ],
      },
      {
        id: 'arrependimento',
        title: '4. Direito de arrependimento e reembolso',
        body: [
          'Você pode desistir da compra em até 7 dias a contar do pagamento, sem precisar justificar (art. 49 do Código de Defesa do Consumidor). [[Basta escrever para {email} informando o convite. ]]O valor é devolvido integralmente pelo mesmo meio de pagamento, e o convite volta a ficar como rascunho.',
          'Se o convite não puder ser publicado por falha nossa, devolvemos o valor pago.',
        ],
      },
      {
        id: 'conteudo',
        title: '5. O conteúdo que você coloca no convite',
        body: [
          'Os textos, fotos, músicas e dados que você coloca no convite continuam sendo seus. Você nos autoriza a guardá-los, adaptá-los ao formato do modelo e exibi-los a quem tiver o link, só para prestar o serviço.',
          'Você garante que tem direito de usar esse conteúdo (inclusive músicas e fotos de outras pessoas) e que tem autorização para informar os dados dos seus convidados. Você é responsável pelo que publica.',
        ],
      },
      {
        id: 'proibido',
        title: '6. Usos não permitidos',
        body: [
          'Não é permitido usar a Celebrio para:',
          '- publicar conteúdo ilegal, ofensivo, discriminatório ou que viole direitos de terceiros;',
          '- enviar spam, golpes ou links maliciosos;',
          '- tentar acessar convites, contas ou dados de outras pessoas, ou prejudicar o funcionamento da plataforma.',
          'Podemos retirar do ar conteúdo que viole estes termos ou a lei e, em casos graves ou repetidos, encerrar a conta.',
        ],
      },
      {
        id: 'propriedade',
        title: '7. Propriedade intelectual',
        body: [
          'Os modelos, ilustrações, animações, a marca Celebrio e o código da plataforma pertencem à Celebrio ou aos seus licenciadores. A compra dá a você o direito de usar o modelo no seu convite, dentro da plataforma, mas não de copiá-lo ou revendê-lo.',
        ],
      },
      {
        id: 'disponibilidade',
        title: '8. Disponibilidade',
        body: [
          'Trabalhamos para manter a plataforma no ar o tempo todo, mas podem ocorrer interrupções para manutenção ou por falhas de fornecedores. O convite publicado fica disponível enquanto a sua conta existir. Recomendamos guardar uma cópia da lista de convidados e das respostas, que você pode baixar no painel.',
        ],
      },
      {
        id: 'responsabilidade',
        title: '9. Responsabilidade',
        body: [
          'A Celebrio responde pelos danos que causar na prestação do serviço, nos termos do Código de Defesa do Consumidor. Não respondemos pelo conteúdo publicado pelos usuários, pela organização do evento em si nem pelo uso do link por pessoas a quem você o enviou.',
        ],
      },
      {
        id: 'encerramento',
        title: '10. Encerramento',
        body: [
          'Você pode excluir a sua conta a qualquer momento em [Meus dados](#/minha-conta). Com isso, os convites e os dados dos convidados são apagados e os links deixam de funcionar. Valores pagos há mais de 7 dias não são reembolsados no encerramento por iniciativa sua.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Alterações destes termos',
        body: [
          'Podemos atualizar estes termos. A data da última atualização fica no topo da página. Mudanças não afetam convites já pagos de forma prejudicial a você.',
        ],
      },
      {
        id: 'lei',
        title: '12. Lei aplicável e foro',
        body: [
          'Estes termos seguem a lei brasileira.[[ Fica eleito o foro de {forum}, sem prejuízo do direito do consumidor de propor ação no foro do seu domicílio.]]',
        ],
      },
      {
        id: 'contato',
        title: '13. Contato',
        body: ['[[Dúvidas, pedidos de reembolso ou reclamações: {email}.]]'],
      },
    ],
  },
}

export default texts
