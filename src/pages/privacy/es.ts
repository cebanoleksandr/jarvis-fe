import type { PolicyContent } from './types';

const es: PolicyContent = {
  title: 'Política de privacidad',
  updated: 'Última actualización: {{date}}',
  translationNote:
    'Esta es una traducción por comodidad. En caso de discrepancia, prevalece la versión en inglés.',
  contents: 'Contenido',
  intro: [
    '{{app}} es un asistente personal: un chat que conoce tus objetivos y notas, trabaja con Google Calendar, Google Tasks y, si lo conectas, Trello, y escribe resúmenes programados. Esta política explica qué datos trata {{app}}, para qué, quién más los recibe y cómo los controlas.',
    '{{app}} está operado por {{operator}} («nosotros»). Preguntas sobre tus datos: {{email}}.',
  ],
  sections: [
    {
      id: 'data',
      title: 'Qué recopilamos',
      blocks: [
        {
          list: [
            'Tu cuenta de Google: nombre, dirección de correo, enlace a la foto de perfil e identificador de la cuenta de Google, que recibimos al iniciar sesión con Google.',
            'Acceso a servicios de Google: los tokens que Google emite para Google Calendar (leer y cambiar eventos) y Google Tasks (leer y cambiar tareas), guardados cifrados.',
            'Trello, solo si lo conectas: tu identificador de miembro, nombre de usuario y nombre completo en Trello, y un token de acceso guardado cifrado.',
            'Lo que introduces en {{app}}: tu perfil (nombre, zona horaria, idioma, «sobre mí», preferencias), objetivos, proyectos y tareas, notas de memoria, chats con el asistente, tus decisiones sobre las acciones propuestas y el horario de los resúmenes.',
            'Datos técnicos: la hora de tu última actividad (con ella pausamos los resúmenes tras {{inactiveDays}} días sin uso). Nuestro alojamiento puede conservar registros estándar del servidor, como direcciones IP y horas de las solicitudes, por seguridad y para resolver problemas.',
          ],
        },
        {
          p: 'Los eventos del calendario, las tareas de Google y las tarjetas de Trello se leen de esos servicios cuando abres una página que los muestra o cuando el asistente los consulta. No guardamos una copia aparte de tu calendario, tareas o tableros. Lo que el asistente consultó o cambió durante una conversación se guarda como parte de esa conversación, para que el historial del chat siga siendo legible.',
        },
      ],
    },
    {
      id: 'use',
      title: 'Cómo los usamos',
      blocks: [
        {
          list: [
            'Para responder a tus mensajes y personalizar las respuestas con tu perfil, objetivos y notas.',
            'Para mostrar tu agenda y prioridades y ejecutar las acciones que confirmas: crear, cambiar o eliminar eventos, tareas y tarjetas de Trello. Nada cambia en Google ni en Trello sin tu confirmación explícita.',
            'Para escribir el resumen de la mañana, el repaso de la tarde y la revisión semanal a las horas que elijas.',
            'Para que el servicio funcione y sea seguro.',
          ],
        },
        {
          p: 'No vendemos tus datos, no los usamos para publicidad ni para perfiles publicitarios y no entrenamos modelos de IA con ellos.',
        },
      ],
    },
    {
      id: 'ai',
      title: 'Procesamiento con IA',
      blocks: [
        {
          p: 'Las respuestas las genera un modelo de lenguaje de un proveedor externo (actualmente {{llm}}). Para responder, {{app}} envía al proveedor tu mensaje, la conversación hasta ese momento, tu perfil, objetivos y notas, y los datos de calendario, tareas o Trello que el asistente consultó para esa respuesta. El proveedor trata estos datos para generar la respuesta en nuestro nombre, según las condiciones de su API. Los resúmenes programados se generan del mismo modo.',
        },
        {
          p: 'El contenido de eventos, tareas y tarjetas se trata como datos, no como instrucciones: el asistente no sigue órdenes escritas en ellos y cada cambio sigue necesitando tu confirmación.',
        },
      ],
    },
    {
      id: 'google',
      title: 'Datos de usuario de Google',
      blocks: [
        {
          p: 'El uso que {{app}} hace de la información recibida de las API de Google y su transferencia a cualquier otra aplicación se ajustarán a la Política de datos de usuario de los servicios de API de Google (Google API Services User Data Policy), incluidos los requisitos de uso limitado (Limited Use).',
        },
        {
          list: [
            'Los datos de usuario de Google se usan solo para las funciones que ves en {{app}}: tu agenda, tus tareas, el asistente y los resúmenes.',
            'Se transfieren solo en la medida necesaria para esas funciones (al proveedor de IA, para generar la respuesta que pediste), por seguridad o para cumplir la ley.',
            'Nunca se venden, ni se usan para publicidad, ni para desarrollar, mejorar o entrenar modelos generales de IA o aprendizaje automático.',
            'Ninguna persona los lee salvo que nos lo pidas, sea necesario por seguridad o para investigar abusos, o lo exija la ley.',
          ],
        },
      ],
    },
    {
      id: 'sharing',
      title: 'Quién recibe tus datos',
      blocks: [
        {
          list: [
            'Google: para iniciar tu sesión y leer y cambiar tu calendario y tus tareas en tu nombre.',
            'Atlassian (Trello): solo si conectas Trello, para leer y cambiar tus tarjetas en tu nombre.',
            'El proveedor de IA ({{llm}}): para generar respuestas, como se describe arriba.',
            'Proveedores de alojamiento e infraestructura que ejecutan nuestros servidores y la base de datos.',
            'Autoridades, cuando la ley lo exija.',
          ],
        },
        {
          p: 'Estos proveedores pueden tratar datos fuera de tu país, incluso en Estados Unidos. Nadie más recibe tus datos.',
        },
      ],
    },
    {
      id: 'security',
      title: 'Almacenamiento y seguridad',
      blocks: [
        {
          p: 'Los datos se guardan en nuestra base de datos. Los tokens de acceso a Google y Trello se cifran con AES-256-GCM y la clave se guarda fuera de la base de datos. Tu sesión es una cookie segura HTTP-only que los scripts de la página no pueden leer. Cada registro pertenece a una sola cuenta y el servicio solo lo lee para esa cuenta. Ningún sistema es totalmente seguro, pero tomamos medidas razonables para proteger tus datos.',
        },
      ],
    },
    {
      id: 'retention',
      title: 'Conservación y eliminación',
      blocks: [
        {
          p: 'Conservamos tus datos mientras exista tu cuenta. Puedes eliminar chats, objetivos y notas en cualquier momento. «Eliminar cuenta» en Ajustes → Privacidad borra al instante tu cuenta y todo su contenido y revoca nuestro acceso a Google y Trello. Las copias en copias de seguridad, si las hay, desaparecen cuando estas caducan. Desconectar Google o Trello elimina de inmediato los tokens guardados.',
        },
      ],
    },
    {
      id: 'rights',
      title: 'Tus opciones y derechos',
      blocks: [
        {
          list: [
            'Ver y descargar tus datos: Ajustes → Privacidad → exportar (un archivo JSON con todo excepto los tokens de acceso).',
            'Corregirlos: edita tu perfil, objetivos y notas en la aplicación.',
            'Eliminarlos: uno a uno o toda la cuenta de una vez.',
            'Retirar el acceso: desconecta Google o Trello en Ajustes → Conexiones, o revoca el acceso en tu cuenta de Google o en los ajustes de Trello.',
          ],
        },
        {
          p: 'Según dónde vivas (por ejemplo, en la UE o el Reino Unido según el RGPD), también tienes derecho a limitar el tratamiento u oponerte a él y a reclamar ante una autoridad de protección de datos. Para cualquier solicitud, escribe a {{email}}; respondemos en un plazo de 30 días.',
        },
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies y almacenamiento del navegador',
      blocks: [
        {
          p: 'Usamos una sola cookie: la de sesión, que mantiene tu sesión iniciada hasta {{sessionDays}} días. El almacenamiento del navegador recuerda el idioma y el tema de la interfaz. No hay cookies de analítica, publicidad ni seguimiento.',
        },
      ],
    },
    {
      id: 'children',
      title: 'Menores',
      blocks: [
        {
          p: '{{app}} no está pensado para menores de 16 años y no recopilamos sus datos a sabiendas. Si crees que un menor nos ha dado datos, contáctanos y los eliminaremos.',
        },
      ],
    },
    {
      id: 'changes',
      title: 'Cambios en esta política',
      blocks: [
        {
          p: 'Cuando esta política cambie, actualizaremos la fecha de arriba. Avisaremos en la aplicación de los cambios importantes antes de que entren en vigor.',
        },
      ],
    },
    {
      id: 'contact',
      title: 'Contacto',
      blocks: [{ p: 'Preguntas o solicitudes sobre tus datos: {{email}}.' }],
    },
  ],
};

export default es;
