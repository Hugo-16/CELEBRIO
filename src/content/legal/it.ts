import type { LegalTexts } from './types'

const texts: LegalTexts = {
  translationNote:
    'Questa è una traduzione di cortesia. Celebrio è soggetta alla legge brasiliana e, in caso di divergenza, prevale la versione in portoghese (Brasile).',
  privacy: {
    title: 'Informativa sulla Privacy',
    intro: [
      'Questa informativa spiega quali dati personali tratta Celebrio, per quali scopi, con chi vengono condivisi e come puoi esercitare i tuoi diritti, ai sensi della Legge generale brasiliana sulla protezione dei dati personali (Legge 13.709/2018, "LGPD").',
      '[[Celebrio è gestita da {company}[[, CNPJ {cnpj}]][[, con sede in {address}]] ("Celebrio", "noi").]]',
    ],
    sections: [
      {
        id: 'quem',
        title: '1. Chi è responsabile dei dati',
        body: [
          'Celebrio è il **titolare del trattamento** dei dati del tuo account e dei pagamenti.',
          'Per i dati degli invitati, sono i padroni di casa (la coppia o chi organizza l’evento) a decidere chi invitare e cosa chiedere. Celebrio tratta questi dati per fornire il servizio ai padroni di casa e segue le loro istruzioni, come eliminare un invitato o un invito.',
          '[[Responsabile della protezione dei dati (DPO): {dpo}[[, all’indirizzo {email}]].]]',
        ],
      },
      {
        id: 'dados',
        title: '2. Quali dati trattiamo',
        body: [
          '**Account dei padroni di casa:** nome, e-mail, foto del profilo e identificativo dell’account Google (se accedi con Google) oppure solo l’e-mail (se accedi con il link inviato per e-mail).',
          '**Contenuto dell’invito:** nomi di chi festeggia, data, città, luoghi, testi, foto, musica, dati per i regali (come la chiave Pix e il nome dell’intestatario) e il nome e l’e-mail di chi inviti a modificare l’invito con te.',
          '**Invitati:** nomi, se la persona è un bambino e la fascia d’età, la risposta di partecipazione, restrizioni alimentari e note, necessità di trasporto, date di arrivo e partenza, dove alloggia e numero di prenotazione, piatto scelto nel menu, risposte alle domande dei padroni di casa, messaggio ai padroni di casa, tavolo e le foto inviate all’album con il nome di chi le ha inviate. Se i padroni di casa lo indicano, anche il WhatsApp di ogni invito, usato solo per aprire la chat nel WhatsApp dei padroni di casa con il link dell’invito (Celebrio non invia messaggi agli invitati) e per segnare a chi è già stato inviato.',
          '**Pagamento:** il pagamento avviene su Mercado Pago. Riceviamo solo l’esito (approvato, in attesa o rifiutato), l’importo e il numero della transazione. Non riceviamo né conserviamo dati della carta.',
          '**WhatsApp:** il numero che indichi, se vuoi, al momento del pagamento, e se hai accettato o meno di ricevere novità da Celebrio, con la data e il testo del consenso.',
          '**Dati tecnici:** indirizzo IP, data e ora di accesso e informazioni sul browser registrati dai nostri fornitori di hosting, oltre a ciò che resta salvato nel tuo browser (vedi la sezione sui cookie).',
        ],
      },
      {
        id: 'finalidades',
        title: '3. Per cosa li usiamo e su quale base giuridica',
        body: [
          '- Creare e mantenere il tuo account, comporre, pubblicare e mostrare l’invito, ricevere le risposte e l’album fotografico: **esecuzione di un contratto** (art. 7, V, LGPD).',
          '- Elaborare il pagamento, emettere documenti fiscali e adempiere obblighi legali e regolamentari, compresa la conservazione dei log di accesso per 6 mesi (Marco Civil da Internet brasiliano, art. 15): **obbligo legale** (art. 7, II).',
          '- Garantire la sicurezza, prevenire frodi e abusi e migliorare il servizio: **legittimo interesse** (art. 7, IX), sempre in modo compatibile con le tue aspettative.',
          '- Restrizioni alimentari e note che possono rivelare dati sulla salute (come allergie o intolleranze): **consenso specifico ed evidenziato** di chi risponde (art. 11, I), richiesto nel modulo di conferma stesso.',
          '- Inviare avvisi sul tuo ordine al WhatsApp indicato nel pagamento: **esecuzione del contratto** (art. 7, V).',
          '- Inviare novità e offerte di Celebrio su WhatsApp (ad esempio, per la prossima celebrazione): **consenso** (art. 7, I), solo se selezioni la casella, che è deselezionata. Puoi disiscriverti quando vuoi rispondendo STOP a qualsiasi messaggio o togliendo la spunta in [I miei dati](#/minha-conta), gratuitamente e senza conseguenze sul tuo invito.',
          'Non vendiamo dati personali, non facciamo pubblicità mirata di terzi e non usiamo i dati degli invitati per nessun altro scopo. I messaggi con le novità arrivano solo ai padroni di casa che li hanno richiesti.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '4. Con chi li condividiamo',
        body: [
          'Solo con i fornitori necessari al funzionamento del servizio, che trattano i dati secondo le nostre istruzioni:',
          '- **Supabase** (database, accesso e archiviazione dei file);',
          '- **Google** (accesso con account Google, se scegli questa opzione);',
          '- **Mercado Pago** (pagamento; i dati di pagamento seguono l’informativa privacy di Mercado Pago);',
          '- **GitHub** (hosting delle pagine del sito);',
          '- **PostHog** (analisi dell’uso del sito, solo se accetti nell’avviso sui cookie);',
          '- **WhatsApp (Meta)** (invio degli avvisi e, a chi ha accettato, delle novità);',
          '- **DeepL** (traduzione automatica del testo dell’invito, solo quando questa funzione è attiva).',
          'Alcuni di questi fornitori conservano dati fuori dal Brasile. In questi casi, il trasferimento internazionale si basa sull’art. 33 della LGPD, con garanzie contrattuali di protezione.',
          'Possiamo inoltre condividere dati quando richiesto dalla legge o da un ordine dell’autorità competente.',
        ],
      },
      {
        id: 'publico',
        title: '5. Cosa è visibile nell’invito',
        body: [
          'L’invito pubblicato può essere aperto da chiunque abbia il link. Le foto, la musica e le immagini caricate sono raggiungibili tramite l’indirizzo del file. Ogni invitato riceve un link individuale; le risposte di partecipazione sono visibili solo ai padroni di casa.',
          'Per questo, condividi il link solo con chi hai invitato e non inserire nell’invito informazioni che non vuoi rendere visibili a chi ha il link.',
        ],
      },
      {
        id: 'retencao',
        title: '6. Per quanto tempo li conserviamo',
        body: [
          'I dati dell’account e degli inviti restano conservati finché il tuo account esiste. Puoi eliminare un invitato o un invito in qualsiasi momento dal pannello, e cancellare l’intero account in [I miei dati](#/minha-conta).',
          'Quando elimini l’account, cancelliamo subito l’account, gli inviti, gli invitati, le risposte e le foto. Le copie di backup dei fornitori vengono sostituite nei loro cicli normali.',
          'Conserviamo per il periodo previsto dalla legge solo ciò che è obbligatorio: log di accesso (6 mesi) e registrazioni di pagamento e documenti fiscali. I dati della transazione restano anche presso Mercado Pago, secondo la sua informativa.',
          'Il numero WhatsApp resta conservato finché l’account esiste o finché non lo cancelli in [I miei dati](#/minha-conta). Se ti disiscrivi dalle novità, smettiamo subito di inviarle e conserviamo solo la registrazione di quando hai accettato e di quando sei uscito, come prova del consenso.',
        ],
      },
      {
        id: 'direitos',
        title: '7. I tuoi diritti',
        body: [
          'Ai sensi della LGPD (art. 18), puoi chiedere in qualsiasi momento:',
          '- conferma che trattiamo i tuoi dati e accesso agli stessi;',
          '- rettifica di dati incompleti, inesatti o non aggiornati;',
          '- anonimizzazione, blocco o cancellazione di dati non necessari o trattati in violazione della legge;',
          '- portabilità dei dati;',
          '- cancellazione dei dati trattati sulla base del consenso e revoca del consenso;',
          '- informazioni su con chi condividiamo i dati e sulla possibilità di non dare il consenso.',
          '**Padroni di casa:** in [I miei dati](#/minha-conta) puoi scaricare una copia di tutto ciò che conserviamo sui tuoi inviti ed eliminare il tuo account. Lì puoi anche cambiare il tuo WhatsApp e scegliere se ricevere novità.',
          '**Invitati:** puoi chiedere ai padroni di casa di correggere o cancellare la tua risposta[[, oppure scrivere a {email}. Indica il link dell’invito, così troviamo i tuoi dati]].',
          'Rispondiamo entro 15 giorni. Se non sei soddisfatto, puoi anche presentare reclamo all’Autorità nazionale brasiliana per la protezione dei dati (ANPD), su gov.br/anpd.',
        ],
      },
      {
        id: 'criancas',
        title: '8. Bambini e adolescenti',
        body: [
          'L’account di padrone di casa è riservato ai maggiori di 18 anni. I nomi e le fasce d’età dei bambini vengono inseriti solo dall’adulto responsabile che risponde alla conferma e sono usati unicamente per organizzare l’evento, nel superiore interesse del bambino (art. 14 LGPD).',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Sicurezza',
        body: [
          'Usiamo connessioni cifrate (HTTPS), regole di accesso al database che limitano ogni invito ai suoi padroni di casa e link individuali difficili da indovinare per gli invitati. Nessun sistema è del tutto immune da guasti; se si verifica un incidente di sicurezza che possa comportare un rischio o un danno rilevante, avviseremo gli interessati e l’ANPD, come previsto dalla legge.',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookie e memoria del browser',
        body: [
          'Celebrio non usa cookie pubblicitari. Salviamo nel tuo browser (memoria locale) ciò che è essenziale per il funzionamento del sito:',
          '- la sessione di accesso, per restare collegato;',
          '- la lingua scelta;',
          '- la bozza dell’invito non ancora salvata;',
          '- l’indicazione che hai visto l’avviso sui cookie e la tua scelta sullo strumento di analisi.',
          'Essendo essenziali, questi elementi non richiedono consenso. Puoi cancellarli dalle impostazioni del browser, ma verrai disconnesso e perderai la bozza. Quando accedi con Google o paghi su Mercado Pago, passi per le loro pagine, che hanno proprie politiche sui cookie.',
          '**Strumento di analisi (solo con il tuo consenso):** se clicchi su “Accetta” nell’avviso sui cookie, usiamo PostHog (server nell’Unione Europea) per contare le visite e capire in quale passaggio le persone abbandonano la creazione dell’invito, con mappe dei clic e registrazioni della navigazione sul sito. Nessuno viene identificato per nome o e-mail, ciò che scrivi viene mascherato, gli indirizzi sono inviati senza codici d’invito e nulla viene raccolto nel pannello né negli inviti aperti dagli ospiti. Se clicchi su “Rifiuta”, niente di tutto questo viene caricato. Puoi cambiare idea quando vuoi da “Preferenze cookie”, in fondo al sito.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Modifiche a questa informativa',
        body: [
          'Possiamo aggiornare questa informativa per riflettere cambiamenti del servizio o della legge. La data dell’ultimo aggiornamento è in cima alla pagina; le modifiche importanti saranno comunicate sul sito o via e-mail.',
        ],
      },
      {
        id: 'contato',
        title: '12. Contatti',
        body: ['[[Per qualsiasi questione su privacy o dati personali: {email}.]]'],
      },
    ],
  },
  terms: {
    title: 'Termini di Utilizzo',
    intro: [
      'Questi termini regolano l’uso del sito e della piattaforma Celebrio[[, gestiti da {company}[[, CNPJ {cnpj}]][[, con sede in {address}]]]]. Creando un account o acquistando un invito, li accetti insieme all’[Informativa sulla Privacy](#/privacidade).',
    ],
    sections: [
      {
        id: 'servico',
        title: '1. Il servizio',
        body: [
          'Celebrio offre inviti digitali per le celebrazioni. Scegli un modello, personalizzi testi, foto e musica, pubblichi l’invito e condividi il link con gli invitati, che possono confermare la presenza e inviare foto. Nel pannello segui le risposte e organizzi invitati e tavoli.',
        ],
      },
      {
        id: 'conta',
        title: '2. Il tuo account',
        body: [
          'Per creare un account devi avere almeno 18 anni e indicare un’e-mail valida. L’accesso avviene con l’account Google o con un link inviato alla tua e-mail; sei responsabile di mantenere sicura quell’e-mail. Puoi invitare un’altra persona a modificare l’invito con te; avrà accesso all’invito e ai dati degli invitati.',
        ],
      },
      {
        id: 'preco',
        title: '3. Prezzo e pagamento',
        body: [
          'Creare e modificare l’invito è gratuito. Per pubblicarlo è previsto un pagamento unico di {price} per invito, senza abbonamento. La conferma di partecipazione con Celebrio è un servizio facoltativo a parte: {rsvpPrice} in più per invito, sempre in un pagamento unico, che si può aggiungere alla pubblicazione o in seguito. Il pagamento avviene tramite Mercado Pago (Pix, carta o boleto) e l’invito viene pubblicato non appena Mercado Pago conferma l’approvazione. Vale il prezzo indicato sul sito al momento dell’acquisto.',
        ],
      },
      {
        id: 'arrependimento',
        title: '4. Diritto di recesso e rimborso',
        body: [
          'Puoi recedere dall’acquisto entro 7 giorni dal pagamento, senza doverne indicare il motivo (art. 49 del Codice brasiliano di tutela del consumatore). [[Basta scrivere a {email} indicando l’invito. ]]L’importo viene rimborsato per intero con lo stesso metodo di pagamento e l’invito torna in bozza.',
          'Se l’invito non può essere pubblicato per un nostro errore, rimborsiamo l’importo pagato.',
        ],
      },
      {
        id: 'conteudo',
        title: '5. Il contenuto che inserisci nell’invito',
        body: [
          'I testi, le foto, la musica e i dati che inserisci nell’invito restano tuoi. Ci autorizzi a conservarli, adattarli al formato del modello e mostrarli a chi ha il link, al solo scopo di fornire il servizio.',
          'Garantisci di avere il diritto di usare tale contenuto (comprese musica e foto di altre persone) e di essere autorizzato a fornire i dati dei tuoi invitati. Sei responsabile di ciò che pubblichi.',
        ],
      },
      {
        id: 'proibido',
        title: '6. Usi non consentiti',
        body: [
          'Non è consentito usare Celebrio per:',
          '- pubblicare contenuti illegali, offensivi, discriminatori o che violino diritti di terzi;',
          '- inviare spam, truffe o link dannosi;',
          '- tentare di accedere a inviti, account o dati di altre persone, o compromettere il funzionamento della piattaforma.',
          'Possiamo rimuovere contenuti che violano questi termini o la legge e, nei casi gravi o ripetuti, chiudere l’account.',
        ],
      },
      {
        id: 'propriedade',
        title: '7. Proprietà intellettuale',
        body: [
          'I modelli, le illustrazioni, le animazioni, il marchio Celebrio e il codice della piattaforma appartengono a Celebrio o ai suoi licenzianti. L’acquisto ti dà il diritto di usare il modello per il tuo invito, all’interno della piattaforma, ma non di copiarlo o rivenderlo.',
        ],
      },
      {
        id: 'disponibilidade',
        title: '8. Disponibilità',
        body: [
          'Lavoriamo per mantenere la piattaforma sempre online, ma possono verificarsi interruzioni per manutenzione o per guasti dei fornitori. L’invito pubblicato resta disponibile finché esiste il tuo account. Ti consigliamo di conservare una copia dell’elenco degli invitati e delle risposte, scaricabile dal pannello.',
        ],
      },
      {
        id: 'responsabilidade',
        title: '9. Responsabilità',
        body: [
          'Celebrio risponde dei danni che causa nella fornitura del servizio, secondo il Codice brasiliano di tutela del consumatore. Non rispondiamo dei contenuti pubblicati dagli utenti, dell’organizzazione dell’evento in sé né dell’uso del link da parte delle persone a cui l’hai inviato.',
        ],
      },
      {
        id: 'encerramento',
        title: '10. Chiusura dell’account',
        body: [
          'Puoi eliminare il tuo account in qualsiasi momento in [I miei dati](#/minha-conta). In tal caso, gli inviti e i dati degli invitati vengono cancellati e i link smettono di funzionare. Gli importi pagati da più di 7 giorni non vengono rimborsati in caso di chiusura su tua iniziativa.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Modifiche a questi termini',
        body: [
          'Possiamo aggiornare questi termini. La data dell’ultimo aggiornamento è in cima alla pagina. Le modifiche non incideranno in modo sfavorevole sugli inviti già pagati.',
        ],
      },
      {
        id: 'lei',
        title: '12. Legge applicabile e foro',
        body: [
          'Questi termini sono regolati dalla legge brasiliana.[[ È competente il foro di {forum}, fatto salvo il diritto del consumatore di agire davanti al foro del proprio domicilio.]]',
        ],
      },
      {
        id: 'contato',
        title: '13. Contatti',
        body: ['[[Domande, richieste di rimborso o reclami: {email}.]]'],
      },
    ],
  },
}

export default texts
