import type { LegalTexts } from './types'

const texts: LegalTexts = {
  translationNote:
    'Esta es una traducción de cortesía. Celebrio se rige por la ley brasileña y, en caso de divergencia, prevalece la versión en portugués (Brasil).',
  privacy: {
    title: 'Política de Privacidad',
    intro: [
      'Esta política explica qué datos personales trata Celebrio, para qué, con quién se comparten y cómo puedes ejercer tus derechos, según la Ley General de Protección de Datos Personales de Brasil (Ley 13.709/2018, "LGPD").',
      '[[Celebrio es operada por {company}[[, CNPJ {cnpj}]][[, con domicilio en {address}]] ("Celebrio", "nosotros").]]',
    ],
    sections: [
      {
        id: 'quem',
        title: '1. Quién es responsable de los datos',
        body: [
          'Celebrio es la **responsable (controladora)** de los datos de tu cuenta y de los pagos.',
          'En cuanto a los datos de los invitados, quienes deciden a quién invitar y qué preguntar son los anfitriones (la pareja o quien organiza el evento). Celebrio trata esos datos para prestar el servicio a los anfitriones y sigue sus instrucciones, como borrar un invitado o una invitación.',
          '[[Encargado de protección de datos (DPO): {dpo}[[, en {email}]].]]',
        ],
      },
      {
        id: 'dados',
        title: '2. Qué datos tratamos',
        body: [
          '**Cuenta de los anfitriones:** nombre, correo electrónico, foto de perfil e identificador de la cuenta de Google (cuando entras con Google) o solo el correo (cuando entras con el enlace enviado por correo).',
          '**Contenido de la invitación:** nombres de quienes celebran, fecha, ciudad, lugares, textos, fotos, música, datos para regalos (como la clave Pix y el nombre del titular) y el nombre y correo de quien invites a editar la invitación contigo.',
          '**Invitados:** nombres, si la persona es un niño y su franja de edad, la respuesta de asistencia, restricciones alimentarias y observaciones, necesidad de transporte, fechas de llegada y salida, dónde se aloja y número de reserva, plato elegido en el menú, respuestas a las preguntas de los anfitriones, mensaje a los anfitriones, mesa y las fotos enviadas al álbum con el nombre de quien las envió. Si los anfitriones lo indican, también el WhatsApp de cada invitación, usado solo para abrir la conversación en el WhatsApp de los propios anfitriones con el enlace de la invitación (Celebrio no envía mensajes a los invitados) y para marcar a quién ya se le envió.',
          '**Pago:** el pago se hace en Mercado Pago. Solo recibimos el resultado (aprobado, pendiente o rechazado), el importe y el número de la transacción. No recibimos ni guardamos datos de tarjeta.',
          '**WhatsApp:** el número que indicas, si quieres, al pagar, y si aceptaste o no recibir novedades de Celebrio, con la fecha y el texto de la aceptación.',
          '**Datos técnicos:** dirección IP, fecha y hora de acceso e información del navegador registrados por nuestros proveedores de alojamiento, además de lo que se guarda en tu propio navegador (ver la sección de cookies).',
        ],
      },
      {
        id: 'finalidades',
        title: '3. Para qué los usamos y con qué base legal',
        body: [
          '- Crear y mantener tu cuenta, montar, publicar y mostrar la invitación, recibir las respuestas y el álbum de fotos: **ejecución de contrato** (art. 7, V, de la LGPD).',
          '- Procesar el pago, emitir documentos fiscales y cumplir obligaciones legales y regulatorias, incluido guardar registros de acceso durante 6 meses (Marco Civil de Internet de Brasil, art. 15): **cumplimiento de obligación legal** (art. 7, II).',
          '- Mantener la seguridad, evitar fraudes y abusos y mejorar el funcionamiento del servicio: **interés legítimo** (art. 7, IX), siempre de forma compatible con lo que esperas.',
          '- Restricciones alimentarias y observaciones que puedan revelar datos de salud (como alergias o intolerancias): **consentimiento específico y destacado** de quien responde (art. 11, I), solicitado en el propio formulario de confirmación.',
          '- Enviar avisos sobre tu pedido al WhatsApp indicado en el pago: **ejecución de contrato** (art. 7, V).',
          '- Enviar novedades y ofertas de la propia Celebrio por WhatsApp (por ejemplo, para la próxima celebración): **consentimiento** (art. 7, I), solo si marcas la casilla, que viene desmarcada. Puedes darte de baja cuando quieras respondiendo SALIR a cualquier mensaje o desmarcando la opción en [Mis datos](#/minha-conta), sin coste y sin afectar a tu invitación.',
          'No vendemos datos personales, no hacemos publicidad dirigida de terceros y no usamos los datos de los invitados para ninguna otra finalidad. Los mensajes de novedades solo llegan a los anfitriones que los pidieron.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '4. Con quién los compartimos',
        body: [
          'Solo con proveedores necesarios para que el servicio funcione, que tratan los datos según nuestras instrucciones:',
          '- **Supabase** (base de datos, inicio de sesión y almacenamiento de archivos);',
          '- **Google** (inicio de sesión con la cuenta de Google, cuando eliges esa opción);',
          '- **Mercado Pago** (pago; los datos de pago siguen la política de privacidad de Mercado Pago);',
          '- **GitHub** (alojamiento de las páginas del sitio);',
          '- **PostHog** (análisis de uso del sitio, solo si aceptas en el aviso de cookies);',
          '- **WhatsApp (Meta)** (envío de los avisos y, a quien aceptó, de las novedades);',
          '- **DeepL** (traducción automática del texto de la invitación, solo cuando esa función está activa).',
          'Algunos de estos proveedores guardan datos fuera de Brasil. En esos casos, la transferencia internacional se basa en el art. 33 de la LGPD, con garantías contractuales de protección.',
          'También podemos compartir datos cuando lo exija la ley o una orden de autoridad competente.',
        ],
      },
      {
        id: 'publico',
        title: '5. Qué queda visible en la invitación',
        body: [
          'La invitación publicada puede abrirla cualquier persona que tenga el enlace. Las fotos, música e imágenes enviadas son accesibles a través de la dirección del archivo. Cada invitado recibe un enlace individual; las respuestas de asistencia solo las ven los anfitriones.',
          'Por eso, comparte el enlace solo con quienes invitaste y no pongas en la invitación información que no quieras que vea quien tenga el enlace.',
        ],
      },
      {
        id: 'retencao',
        title: '6. Cuánto tiempo los guardamos',
        body: [
          'Los datos de la cuenta y de las invitaciones se guardan mientras tu cuenta exista. Puedes borrar un invitado o una invitación en cualquier momento en el panel, y eliminar toda la cuenta en [Mis datos](#/minha-conta).',
          'Al eliminar la cuenta, borramos al instante la cuenta, las invitaciones, los invitados, las respuestas y las fotos. Las copias de seguridad de los proveedores se sustituyen en sus ciclos normales.',
          'Guardamos durante el plazo legal solo lo obligatorio: registros de acceso (6 meses) y registros de pago y documentos fiscales. Los datos de la transacción también los conserva Mercado Pago, según su política.',
          'El WhatsApp se guarda mientras exista la cuenta o hasta que lo borres en [Mis datos](#/minha-conta). Si te das de baja de las novedades, dejamos de enviarlas al instante y solo guardamos el registro de cuándo aceptaste y cuándo saliste, para acreditar el consentimiento.',
        ],
      },
      {
        id: 'direitos',
        title: '7. Tus derechos',
        body: [
          'Según la LGPD (art. 18), puedes pedir en cualquier momento:',
          '- confirmación de que tratamos tus datos y acceso a ellos;',
          '- corrección de datos incompletos, inexactos o desactualizados;',
          '- anonimización, bloqueo o eliminación de datos innecesarios o tratados en desacuerdo con la ley;',
          '- portabilidad de los datos;',
          '- eliminación de los datos tratados con base en el consentimiento y revocación del consentimiento;',
          '- información sobre con quién compartimos los datos y sobre la posibilidad de no consentir.',
          '**Anfitriones:** en [Mis datos](#/minha-conta) puedes descargar una copia de todo lo que guardamos sobre tus invitaciones y eliminar tu cuenta. Allí también cambias tu WhatsApp y eliges si quieres recibir novedades.',
          '**Invitados:** puedes pedir a los anfitriones que corrijan o borren tu respuesta[[, o escribir a {email}. Indica el enlace de la invitación para que encontremos tus datos]].',
          'Respondemos en un plazo de 15 días. Si no quedas satisfecho, también puedes reclamar ante la Autoridad Nacional de Protección de Datos de Brasil (ANPD), en gov.br/anpd.',
        ],
      },
      {
        id: 'criancas',
        title: '8. Niños y adolescentes',
        body: [
          'La cuenta de anfitrión es solo para mayores de 18 años. Los nombres y franjas de edad de los niños solo los indica el adulto responsable que responde la confirmación, y se usan únicamente para organizar el evento, en el mejor interés del niño (art. 14 de la LGPD).',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Seguridad',
        body: [
          'Usamos conexión cifrada (HTTPS), reglas de acceso en la base de datos que limitan cada invitación a sus anfitriones y enlaces individuales difíciles de adivinar para los invitados. Ningún sistema es totalmente inmune a fallos; si ocurre un incidente de seguridad que pueda causar un riesgo o daño relevante, avisaremos a los afectados y a la ANPD, como exige la ley.',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookies y almacenamiento en el navegador',
        body: [
          'Celebrio no usa cookies de publicidad. Guardamos en tu navegador (almacenamiento local) lo esencial para que el sitio funcione:',
          '- la sesión iniciada, para que sigas conectado;',
          '- el idioma elegido;',
          '- el borrador de la invitación que aún no guardaste;',
          '- el registro de que ya viste el aviso de cookies y tu elección sobre la herramienta de análisis.',
          'Al ser esenciales, estos elementos no requieren consentimiento. Puedes borrarlos en la configuración del navegador, pero se cerrará tu sesión y perderás el borrador. Al entrar con Google o pagar en Mercado Pago, pasas por sus páginas, que tienen sus propias políticas de cookies.',
          '**Herramienta de análisis (solo con tu permiso):** si haces clic en “Aceptar” en el aviso de cookies, usamos PostHog (servidores en la Unión Europea) para contar visitas y entender en qué paso las personas abandonan la creación de la invitación, con mapas de clics y grabaciones de la navegación en el sitio. Nadie es identificado por nombre o correo, lo que escribes queda enmascarado, las direcciones se envían sin códigos de invitación y no se recoge nada en el panel ni en las invitaciones que abren los invitados. Si haces clic en “Rechazar”, nada de esto se carga. Puedes cambiar de opinión cuando quieras en “Preferencias de cookies”, en el pie del sitio.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Cambios en esta política',
        body: [
          'Podemos actualizar esta política para reflejar cambios en el servicio o en la ley. La fecha de la última actualización figura arriba en la página; los cambios importantes se avisarán en el sitio o por correo.',
        ],
      },
      {
        id: 'contato',
        title: '12. Contacto',
        body: ['[[Para cualquier asunto sobre privacidad o datos personales: {email}.]]'],
      },
    ],
  },
  terms: {
    title: 'Términos de Uso',
    intro: [
      'Estos términos regulan el uso del sitio y la plataforma Celebrio[[, operados por {company}[[, CNPJ {cnpj}]][[, con domicilio en {address}]]]]. Al crear una cuenta o comprar una invitación, los aceptas, junto con la [Política de Privacidad](#/privacidade).',
    ],
    sections: [
      {
        id: 'servico',
        title: '1. El servicio',
        body: [
          'Celebrio ofrece invitaciones digitales para celebraciones. Eliges un modelo, personalizas los textos, fotos y música, publicas la invitación y compartes el enlace con los invitados, que pueden confirmar asistencia y enviar fotos. En el panel sigues las respuestas y organizas invitados y mesas.',
        ],
      },
      {
        id: 'conta',
        title: '2. Tu cuenta',
        body: [
          'Para crear una cuenta debes tener al menos 18 años e indicar un correo válido. El acceso se hace con la cuenta de Google o con un enlace enviado a tu correo; eres responsable de mantener ese correo seguro. Puedes invitar a otra persona a editar la invitación contigo; tendrá acceso a la invitación y a los datos de los invitados.',
        ],
      },
      {
        id: 'preco',
        title: '3. Precio y pago',
        body: [
          'Crear y editar la invitación es gratis. Para publicarla hay un pago único de {price} por invitación, sin mensualidades. La confirmación de asistencia con Celebrio es un servicio opcional que se cobra aparte: {rsvpPrice} más por invitación, también en un pago único, que se puede contratar al publicar o después. El pago se hace con Mercado Pago (Pix, tarjeta o boleto) y la invitación se publica en cuanto Mercado Pago confirma la aprobación. El precio vigente es el mostrado en el sitio en el momento de la compra.',
        ],
      },
      {
        id: 'arrependimento',
        title: '4. Derecho de desistimiento y reembolso',
        body: [
          'Puedes desistir de la compra en un plazo de 7 días desde el pago, sin necesidad de justificarlo (art. 49 del Código de Defensa del Consumidor de Brasil). [[Basta con escribir a {email} indicando la invitación. ]]Se devuelve el importe íntegro por el mismo medio de pago, y la invitación vuelve a quedar como borrador.',
          'Si la invitación no puede publicarse por un fallo nuestro, devolvemos el importe pagado.',
        ],
      },
      {
        id: 'conteudo',
        title: '5. El contenido que pones en la invitación',
        body: [
          'Los textos, fotos, música y datos que pones en la invitación siguen siendo tuyos. Nos autorizas a guardarlos, adaptarlos al formato del modelo y mostrarlos a quien tenga el enlace, solo para prestar el servicio.',
          'Garantizas que tienes derecho a usar ese contenido (incluidas músicas y fotos de otras personas) y que estás autorizado a indicar los datos de tus invitados. Eres responsable de lo que publicas.',
        ],
      },
      {
        id: 'proibido',
        title: '6. Usos no permitidos',
        body: [
          'No está permitido usar Celebrio para:',
          '- publicar contenido ilegal, ofensivo, discriminatorio o que vulnere derechos de terceros;',
          '- enviar spam, estafas o enlaces maliciosos;',
          '- intentar acceder a invitaciones, cuentas o datos de otras personas, o perjudicar el funcionamiento de la plataforma.',
          'Podemos retirar contenido que infrinja estos términos o la ley y, en casos graves o repetidos, cerrar la cuenta.',
        ],
      },
      {
        id: 'propriedade',
        title: '7. Propiedad intelectual',
        body: [
          'Los modelos, ilustraciones, animaciones, la marca Celebrio y el código de la plataforma pertenecen a Celebrio o a sus licenciantes. La compra te da derecho a usar el modelo en tu invitación, dentro de la plataforma, pero no a copiarlo ni revenderlo.',
        ],
      },
      {
        id: 'disponibilidade',
        title: '8. Disponibilidad',
        body: [
          'Trabajamos para mantener la plataforma en línea todo el tiempo, pero puede haber interrupciones por mantenimiento o por fallos de proveedores. La invitación publicada sigue disponible mientras exista tu cuenta. Recomendamos guardar una copia de la lista de invitados y de las respuestas, que puedes descargar en el panel.',
        ],
      },
      {
        id: 'responsabilidade',
        title: '9. Responsabilidad',
        body: [
          'Celebrio responde por los daños que cause en la prestación del servicio, según el Código de Defensa del Consumidor de Brasil. No respondemos por el contenido publicado por los usuarios, por la organización del evento en sí ni por el uso del enlace por personas a quienes lo enviaste.',
        ],
      },
      {
        id: 'encerramento',
        title: '10. Cierre de la cuenta',
        body: [
          'Puedes eliminar tu cuenta en cualquier momento en [Mis datos](#/minha-conta). Con ello se borran las invitaciones y los datos de los invitados, y los enlaces dejan de funcionar. Los importes pagados hace más de 7 días no se reembolsan cuando cierras la cuenta por iniciativa propia.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Cambios en estos términos',
        body: [
          'Podemos actualizar estos términos. La fecha de la última actualización figura arriba en la página. Los cambios no afectarán de forma perjudicial a las invitaciones ya pagadas.',
        ],
      },
      {
        id: 'lei',
        title: '12. Ley aplicable y jurisdicción',
        body: [
          'Estos términos se rigen por la ley brasileña.[[ Se elige la jurisdicción de {forum}, sin perjuicio del derecho del consumidor a demandar ante los tribunales de su domicilio.]]',
        ],
      },
      {
        id: 'contato',
        title: '13. Contacto',
        body: ['[[Dudas, solicitudes de reembolso o reclamaciones: {email}.]]'],
      },
    ],
  },
}

export default texts
