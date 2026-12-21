import type { LegalTexts } from './types'

const texts: LegalTexts = {
  translationNote:
    'Esta é uma adaptação para português europeu. A Celebrio rege-se pela lei brasileira e, em caso de divergência, prevalece a versão em português do Brasil.',
  privacy: {
    title: 'Política de Privacidade',
    intro: [
      'Esta política explica que dados pessoais a Celebrio trata, para quê, com quem são partilhados e como pode exercer os seus direitos, nos termos da Lei Geral de Proteção de Dados Pessoais do Brasil (Lei 13.709/2018, "LGPD").',
      '[[A Celebrio é operada por {company}[[, CNPJ {cnpj}]][[, com sede em {address}]] ("Celebrio", "nós").]]',
    ],
    sections: [
      {
        id: 'quem',
        title: '1. Quem é responsável pelos dados',
        body: [
          'A Celebrio é a **responsável pelo tratamento** dos dados da sua conta e dos pagamentos.',
          'Quanto aos dados dos convidados, quem decide quem convidar e o que perguntar são os anfitriões (o casal ou quem organiza o evento). A Celebrio trata esses dados para prestar o serviço aos anfitriões e segue as instruções deles, como apagar um convidado ou um convite.',
          '[[Encarregado da proteção de dados (DPO): {dpo}[[, através do e-mail {email}]].]]',
        ],
      },
      {
        id: 'dados',
        title: '2. Que dados tratamos',
        body: [
          '**Conta dos anfitriões:** nome, e-mail, fotografia de perfil e identificador da conta Google (quando entra com o Google) ou apenas o e-mail (quando entra pela ligação enviada por e-mail).',
          '**Conteúdo do convite:** nomes de quem celebra, data, cidade, locais, textos, fotografias, músicas, dados para presentes (como a chave Pix e o nome do titular) e o nome e e-mail de quem convidar para editar o convite consigo.',
          '**Convidados:** nomes, se a pessoa é criança e a faixa etária, a resposta de presença, restrições alimentares e observações, necessidade de transporte, datas de chegada e partida, onde vai ficar alojado e número da reserva, prato escolhido no menu, respostas às perguntas dos anfitriões, mensagem aos anfitriões, mesa e as fotografias enviadas para o álbum com o nome de quem as enviou. Se os anfitriões o indicarem, também o WhatsApp de cada convite, usado apenas para abrir a conversa no WhatsApp dos próprios anfitriões com o link do convite (a Celebrio não envia mensagens aos convidados) e para marcar a quem o convite já foi enviado.',
          '**Pagamento:** o pagamento é feito no Mercado Pago. Recebemos apenas o resultado (aprovado, pendente ou recusado), o valor e o número da transação. Não recebemos nem guardamos dados de cartão.',
          '**WhatsApp:** o número que indica, se quiser, no momento do pagamento, e se aceitou ou não receber novidades da Celebrio, com a data e o texto da aceitação.',
          '**Dados técnicos:** endereço IP, data e hora de acesso e informações do navegador registados pelos nossos fornecedores de alojamento, além do que fica guardado no seu próprio navegador (veja a secção de cookies).',
        ],
      },
      {
        id: 'finalidades',
        title: '3. Para que usamos e com que fundamento legal',
        body: [
          '- Criar e manter a sua conta, montar, publicar e mostrar o convite, receber as respostas e o álbum de fotografias: **execução de contrato** (art. 7.º, V, da LGPD).',
          '- Processar o pagamento, emitir documentos fiscais e cumprir obrigações legais e regulamentares, incluindo guardar registos de acesso durante 6 meses (Marco Civil da Internet do Brasil, art. 15): **cumprimento de obrigação legal** (art. 7.º, II).',
          '- Manter a segurança, evitar fraudes e abusos e melhorar o funcionamento do serviço: **interesse legítimo** (art. 7.º, IX), sempre de forma compatível com o que espera.',
          '- Restrições alimentares e observações que possam revelar dados de saúde (como alergias ou intolerâncias): **consentimento específico e destacado** de quem responde (art. 11.º, I), pedido no próprio formulário de confirmação.',
          '- Enviar avisos sobre a sua encomenda para o WhatsApp indicado no pagamento: **execução de contrato** (art. 7.º, V).',
          '- Enviar novidades e ofertas da própria Celebrio pelo WhatsApp (por exemplo, para a próxima celebração): **consentimento** (art. 7.º, I), apenas se assinalar a caixa, que vem desmarcada. Pode sair quando quiser respondendo SAIR a qualquer mensagem ou desmarcando a opção em [Os meus dados](#/minha-conta), sem custos e sem afetar o seu convite.',
          'Não vendemos dados pessoais, não fazemos publicidade direcionada de terceiros e não usamos os dados dos convidados para nenhuma outra finalidade. As mensagens de novidades só vão para anfitriões que as pediram.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '4. Com quem partilhamos',
        body: [
          'Apenas com fornecedores necessários para o serviço funcionar, que tratam os dados segundo as nossas instruções:',
          '- **Supabase** (base de dados, início de sessão e armazenamento de ficheiros);',
          '- **Google** (início de sessão com a conta Google, quando escolhe essa opção);',
          '- **Mercado Pago** (pagamento; os dados de pagamento seguem a política de privacidade do Mercado Pago);',
          '- **GitHub** (alojamento das páginas do site);',
          '- **PostHog** (análise de utilização do site, apenas se aceitar no aviso de cookies);',
          '- **WhatsApp (Meta)** (envio dos avisos e, para quem aceitou, das novidades);',
          '- **DeepL** (tradução automática do texto do convite, apenas quando essa função estiver ativa).',
          'Alguns destes fornecedores guardam dados fora do Brasil. Nesses casos, a transferência internacional baseia-se no art. 33.º da LGPD, com garantias contratuais de proteção.',
          'Também podemos partilhar dados quando exigido por lei ou por ordem de autoridade competente.',
        ],
      },
      {
        id: 'publico',
        title: '5. O que fica visível no convite',
        body: [
          'O convite publicado pode ser aberto por qualquer pessoa que tenha a ligação. As fotografias, músicas e imagens enviadas ficam acessíveis pelo endereço do ficheiro. Cada convidado recebe uma ligação individual; as respostas de presença só aparecem aos anfitriões.',
          'Por isso, partilhe a ligação apenas com quem convidou e não coloque no convite informações que não queira tornar visíveis a quem tiver a ligação.',
        ],
      },
      {
        id: 'retencao',
        title: '6. Durante quanto tempo guardamos',
        body: [
          'Os dados da conta e dos convites ficam guardados enquanto a sua conta existir. Pode apagar um convidado ou um convite a qualquer momento no painel, e eliminar a conta inteira em [Os meus dados](#/minha-conta).',
          'Ao eliminar a conta, apagamos de imediato a conta, os convites, os convidados, as respostas e as fotografias. As cópias de segurança dos fornecedores são substituídas nos ciclos normais deles.',
          'Guardamos pelo prazo exigido por lei apenas o que for obrigatório: registos de acesso (6 meses) e registos de pagamento e documentos fiscais. Os dados da transação ficam também com o Mercado Pago, conforme a política deste.',
          'O WhatsApp fica guardado enquanto a conta existir ou até o apagar em [Os meus dados](#/minha-conta). Se deixar de receber novidades, paramos de as enviar de imediato e guardamos apenas o registo de quando aceitou e de quando saiu, para comprovar o consentimento.',
        ],
      },
      {
        id: 'direitos',
        title: '7. Os seus direitos',
        body: [
          'Nos termos da LGPD (art. 18.º), pode pedir a qualquer momento:',
          '- confirmação de que tratamos os seus dados e acesso aos mesmos;',
          '- correção de dados incompletos, inexatos ou desatualizados;',
          '- anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade com a lei;',
          '- portabilidade dos dados;',
          '- eliminação dos dados tratados com base no consentimento e retirada do consentimento;',
          '- informação sobre com quem partilhamos os dados e sobre a possibilidade de não consentir.',
          '**Anfitriões:** em [Os meus dados](#/minha-conta) pode descarregar uma cópia de tudo o que guardamos sobre os seus convites e eliminar a sua conta. Aí também pode alterar o seu WhatsApp e escolher se quer receber novidades.',
          '**Convidados:** pode pedir aos anfitriões que corrijam ou apaguem a sua resposta[[, ou escrever para {email}. Indique a ligação do convite para encontrarmos os seus dados]].',
          'Respondemos no prazo de 15 dias. Se não ficar satisfeito, pode também apresentar reclamação à Autoridade Nacional de Proteção de Dados do Brasil (ANPD), em gov.br/anpd.',
        ],
      },
      {
        id: 'criancas',
        title: '8. Crianças e adolescentes',
        body: [
          'A conta de anfitrião é apenas para maiores de 18 anos. Os nomes e faixas etárias de crianças só são indicados pelo adulto responsável que responde à confirmação, e são usados apenas para organizar o evento, no superior interesse da criança (art. 14.º da LGPD).',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Segurança',
        body: [
          'Usamos ligação cifrada (HTTPS), regras de acesso na base de dados que limitam cada convite aos seus anfitriões e ligações individuais difíceis de adivinhar para os convidados. Nenhum sistema é totalmente imune a falhas; se ocorrer um incidente de segurança que possa causar risco ou dano relevante, avisaremos os afetados e a ANPD, como a lei exige.',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookies e armazenamento no navegador',
        body: [
          'A Celebrio não usa cookies de publicidade. Guardamos no seu navegador (armazenamento local) o essencial para o site funcionar:',
          '- a sessão iniciada, para continuar ligado;',
          '- o idioma escolhido;',
          '- o rascunho do convite que ainda não guardou;',
          '- o registo de que já viu o aviso de cookies e a sua escolha sobre a ferramenta de análise.',
          'Por serem essenciais, estes elementos não dependem de consentimento. Pode apagá-los nas definições do navegador, mas terminará a sessão e perderá o rascunho. Ao entrar com o Google ou pagar no Mercado Pago, passa pelas páginas deles, que têm as suas próprias políticas de cookies.',
          '**Ferramenta de análise (só com a sua autorização):** se clicar em “Aceitar” no aviso de cookies, usamos o PostHog (servidores na União Europeia) para contar visitas e perceber em que etapa as pessoas desistem de criar o convite, com mapas de cliques e gravações da navegação no site. Ninguém é identificado pelo nome ou e-mail, os campos que escreve ficam mascarados, os endereços seguem sem códigos de convite e nada é recolhido no painel nem nos convites abertos pelos convidados. Se clicar em “Recusar”, nada disto é carregado. Pode mudar de ideia quando quiser em “Preferências de cookies”, no rodapé do site.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Alterações a esta política',
        body: [
          'Podemos atualizar esta política para refletir alterações no serviço ou na lei. A data da última atualização aparece no topo da página; alterações importantes serão avisadas no site ou por e-mail.',
        ],
      },
      {
        id: 'contato',
        title: '12. Contacto',
        body: ['[[Para qualquer assunto sobre privacidade ou dados pessoais: {email}.]]'],
      },
    ],
  },
  terms: {
    title: 'Termos de Utilização',
    intro: [
      'Estes termos regem a utilização do site e da plataforma Celebrio[[, operados por {company}[[, CNPJ {cnpj}]][[, com sede em {address}]]]]. Ao criar uma conta ou comprar um convite, aceita-os, bem como a [Política de Privacidade](#/privacidade).',
    ],
    sections: [
      {
        id: 'servico',
        title: '1. O serviço',
        body: [
          'A Celebrio oferece convites digitais para celebrações. Escolhe um modelo, personaliza os textos, fotografias e músicas, publica o convite e partilha a ligação com os convidados, que podem confirmar presença e enviar fotografias. No painel, acompanha as respostas e organiza convidados e mesas.',
        ],
      },
      {
        id: 'conta',
        title: '2. A sua conta',
        body: [
          'Para criar uma conta, tem de ter pelo menos 18 anos e indicar um e-mail válido. O acesso é feito pela conta Google ou por uma ligação enviada para o seu e-mail; é responsável por manter esse e-mail seguro. Pode convidar outra pessoa para editar o convite consigo; essa pessoa terá acesso ao convite e aos dados dos convidados.',
        ],
      },
      {
        id: 'preco',
        title: '3. Preço e pagamento',
        body: [
          'Criar e editar o convite é gratuito. Para o publicar, há um pagamento único de {price} por convite, sem mensalidades. A confirmação de presença pela Celebrio é um serviço opcional, cobrado à parte: mais {rsvpPrice} por convite, também num pagamento único, que pode ser contratado ao publicar ou depois. O pagamento é feito pelo Mercado Pago (Pix, cartão ou boleto) e o convite é publicado assim que o Mercado Pago confirma a aprovação. O preço em vigor é o apresentado no site no momento da compra.',
        ],
      },
      {
        id: 'arrependimento',
        title: '4. Direito de livre resolução e reembolso',
        body: [
          'Pode desistir da compra no prazo de 7 dias a contar do pagamento, sem necessidade de justificação (art. 49.º do Código de Defesa do Consumidor do Brasil). [[Basta escrever para {email} indicando o convite. ]]O valor é devolvido na íntegra pelo mesmo meio de pagamento e o convite volta a ficar em rascunho.',
          'Se o convite não puder ser publicado por falha nossa, devolvemos o valor pago.',
        ],
      },
      {
        id: 'conteudo',
        title: '5. O conteúdo que coloca no convite',
        body: [
          'Os textos, fotografias, músicas e dados que coloca no convite continuam a ser seus. Autoriza-nos a guardá-los, adaptá-los ao formato do modelo e mostrá-los a quem tiver a ligação, apenas para prestar o serviço.',
          'Garante que tem direito a usar esse conteúdo (incluindo músicas e fotografias de outras pessoas) e que tem autorização para indicar os dados dos seus convidados. É responsável pelo que publica.',
        ],
      },
      {
        id: 'proibido',
        title: '6. Utilizações não permitidas',
        body: [
          'Não é permitido usar a Celebrio para:',
          '- publicar conteúdo ilegal, ofensivo, discriminatório ou que viole direitos de terceiros;',
          '- enviar spam, burlas ou ligações maliciosas;',
          '- tentar aceder a convites, contas ou dados de outras pessoas, ou prejudicar o funcionamento da plataforma.',
          'Podemos retirar conteúdo que viole estes termos ou a lei e, em casos graves ou repetidos, encerrar a conta.',
        ],
      },
      {
        id: 'propriedade',
        title: '7. Propriedade intelectual',
        body: [
          'Os modelos, ilustrações, animações, a marca Celebrio e o código da plataforma pertencem à Celebrio ou aos seus licenciadores. A compra dá-lhe o direito de usar o modelo no seu convite, dentro da plataforma, mas não de o copiar ou revender.',
        ],
      },
      {
        id: 'disponibilidade',
        title: '8. Disponibilidade',
        body: [
          'Trabalhamos para manter a plataforma sempre disponível, mas podem ocorrer interrupções para manutenção ou por falhas de fornecedores. O convite publicado fica disponível enquanto a sua conta existir. Recomendamos guardar uma cópia da lista de convidados e das respostas, que pode descarregar no painel.',
        ],
      },
      {
        id: 'responsabilidade',
        title: '9. Responsabilidade',
        body: [
          'A Celebrio responde pelos danos que causar na prestação do serviço, nos termos do Código de Defesa do Consumidor do Brasil. Não respondemos pelo conteúdo publicado pelos utilizadores, pela organização do evento em si nem pelo uso da ligação por pessoas a quem a enviou.',
        ],
      },
      {
        id: 'encerramento',
        title: '10. Encerramento',
        body: [
          'Pode eliminar a sua conta a qualquer momento em [Os meus dados](#/minha-conta). Com isso, os convites e os dados dos convidados são apagados e as ligações deixam de funcionar. Valores pagos há mais de 7 dias não são reembolsados no encerramento por sua iniciativa.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Alterações a estes termos',
        body: [
          'Podemos atualizar estes termos. A data da última atualização aparece no topo da página. As alterações não afetam de forma prejudicial convites já pagos.',
        ],
      },
      {
        id: 'lei',
        title: '12. Lei aplicável e foro',
        body: [
          'Estes termos regem-se pela lei brasileira.[[ É eleito o foro de {forum}, sem prejuízo do direito do consumidor de intentar ação no foro do seu domicílio.]]',
        ],
      },
      {
        id: 'contato',
        title: '13. Contacto',
        body: ['[[Dúvidas, pedidos de reembolso ou reclamações: {email}.]]'],
      },
    ],
  },
}

export default texts
