import type { HomeEditorialContent } from '../types'

export const homeEditorialEs: HomeEditorialContent = {
  about: {
    heading: '¿Qué tipo de servicio es Destiny & Tarot?',
    paragraphs: [
      'Destiny & Tarot es un servicio de adivinación que reúne en una sola pantalla la lectura del saju oriental, la fortuna de hoy, las lecturas de cartas de tarot, la compatibilidad entre dos personas y el análisis de personalidad MBTI, todo a partir de tu fecha de nacimiento.',
      'No hace falta leer por tu cuenta una complicada tabla del calendario. Basta con introducir un nombre y una fecha de nacimiento para que la app ordene los cuatro pilares del saju y el equilibrio de los cinco elementos, y divida el flujo del día en fortuna general, dinero, trabajo, amor, relaciones sociales y salud. En el tarot eliges tú mismo una, tres o cinco cartas de una baraja de 78; en compatibilidad, la app coloca dos fechas de nacimiento una al lado de la otra y revisa el afecto, el vínculo y la confianza por separado.',
      'Puedes empezar al instante sin registrarte, y los perfiles que introduces se guardan en este dispositivo para tu próxima visita. Todos los resultados son contenido de referencia basado en métodos de interpretación tradicionales.',
    ],
  },
  howTo: {
    heading: 'Cómo se usa',
    intro: 'Elige la categoría que quieras y luego introduce tus datos o selecciona los elementos que te pida la pantalla.',
    steps: [
      {
        title: 'Elige una categoría',
        body: "En las categorías de la parte superior elige Zodiaco (Big 3) × Cinco Elementos, Saju oriental, fortuna de hoy, compatibilidad, tarot, MBTI o diccionario de sueños. En la primera visita, la fortuna de hoy ya está seleccionada.",
      },
      {
        title: 'Introduce tus datos básicos',
        body: 'Escribe un nombre y una fecha de nacimiento. Para la fecha, elige calendario solar o lunar según tu cumpleaños real y añade la hora de nacimiento si la conoces. Si no la sabes, selecciona «Desconocida (cálculo sin el pilar de la hora)».',
      },
      {
        title: 'Analiza y lee el resultado',
        body: 'Pulsa Analizar para ver el resultado. Los perfiles guardados permanecen para la próxima visita, así que puedes volver a abrir la lectura de la misma persona o cambiar la fecha y la categoría para una nueva.',
      },
      {
        title: 'Saca cartas de tarot',
        body: "En tarot primero elige un tema entre amor, dinero, carrera y salud, y luego una tirada de una, tres o cinco cartas. Añade tu preocupación en una línea y activa las cartas invertidas para una lectura más profunda; elige las cartas de las 78.",
      },
      {
        title: 'Compatibilidad y MBTI',
        body: 'En compatibilidad, elige dos perfiles guardados o introduce los datos de ambas personas. En MBTI, responde 12 preguntas y aparecerán el tipo y su interpretación.',
      },
    ],
    note: 'Los resultados se ofrecen como referencia y pueden diferir de tu situación real.',
  },
  features: {
    heading: 'Qué muestra cada función',
    intro: "De Zodiaco (Big 3) × Cinco Elementos, Saju oriental, fortuna de hoy, compatibilidad y tarot a MBTI, el diccionario de sueños y los números de la suerte semanales: descubre las funciones principales de un vistazo.",
    items: [
      {
        icon: '🌙',
        title: 'Saju oriental',
        summary: 'Analiza la personalidad y las fortunas de dinero, trabajo y amor a partir de tu fecha de nacimiento.',
        detail:
          'Muestra los cuatro pilares —año, mes, día y hora— junto con la distribución de los cinco elementos, para que veas de un vistazo qué energía actúa con más fuerza.',
        href: '/guide',
        linkLabel: 'Leer la guía de saju y fortuna',
      },
      {
        icon: '☀️',
        title: 'Fortuna de hoy',
        summary: 'Analiza la fortuna de hoy y el flujo del día a partir de tu fecha de nacimiento.',
        detail:
          'Separa la fortuna general, de dinero, de trabajo, de amor, social y de salud, y además indica el color y el número de la suerte del día.',
        href: '/guide',
        linkLabel: 'Cómo usar la fortuna de hoy',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Interpreta la situación actual y las posibilidades futuras mediante las cartas del tarot.',
        detail:
          "Elige un tema entre amor, dinero, carrera y salud y luego una tirada de una, tres o cinco cartas entre las 78. También admite una pregunta en una línea y cartas invertidas.",
        href: '/tarot-guide',
        linkLabel: 'Leer la guía de iniciación al tarot',
      },
      {
        icon: '💕',
        title: 'Compatibilidad',
        summary: 'Analiza las tendencias y la compatibilidad de dos personas a partir de sus fechas de nacimiento.',
        detail:
          'Junto con la puntuación general, revisa por separado la compatibilidad de afecto, vínculo y confianza, y resume el flujo de la relación, sus fortalezas y precauciones y los consejos para el futuro.',
        href: '/guide',
        linkLabel: 'Cómo se lee la compatibilidad',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Analiza tu tipo de personalidad y sus rasgos mediante preguntas.',
        detail:
          'Responde 12 preguntas para ver tu tipo de personalidad junto con sus rasgos, fortalezas y debilidades, estilo amoroso, tendencias profesionales y compatibilidad MBTI.',
        href: '/guide',
        linkLabel: 'Cómo aprovechar el MBTI',
      },
      {
        icon: "🌌",
        title: "Zodiaco (Big 3) × Cinco Elementos",
        summary: "Lectura cruzada del Sol, la Luna y el Ascendente con los cinco elementos.",
        detail: "Descubre tus signos Big 3 occidentales y los cinco elementos orientales en 20 combinaciones, guárdalo como tarjeta y compara la compatibilidad con un amigo.",
        href: "/zodiac-guide",
        linkLabel: "Abrir la guía del zodíaco",
      },
      {
        icon: "💭",
        title: "Diccionario de sueños",
        summary: "Símbolos y presagios por animal, dinero, naturaleza, personas, situación y lugar.",
        detail: "Busca entre 156 entradas de sueños por palabra clave y filtro de tema, y consulta gratis la fortuna onírica del día.",
        href: "/dreams",
        linkLabel: "Abrir el diccionario de sueños",
      },
      {
        icon: "🎰",
        title: "Números de la suerte semanales",
        summary: "Los números de la suerte de esta semana sacados en la máquina 3D.",
        detail: "Elige Lotto 6/45 de Corea, Lotería de Pensiones 720+, Powerball de EE. UU. o Mega Millions y saca números gratis; las últimas 10 tiradas se guardan solo en este dispositivo. No garantiza premios.",
        href: "/guide#lucky-numbers",
        linkLabel: "Ver cómo funcionan los números de la suerte",
      },
    ],
  },
  faq: {
    heading: 'Preguntas frecuentes',
    intro: 'Reunimos las dudas más habituales de quienes empiezan a usar el servicio.',
    items: [
      {
        question: '¿Debo elegir el calendario solar o el lunar?',
        answer:
          'Elige el calendario del día en que naciste realmente. En la pantalla de entrada puedes escoger solar o lunar, y la elección se guarda con la fecha de nacimiento y se refleja al construir los resultados de saju y fortuna. Cada perfil familiar puede usar un calendario distinto.',
      },
      {
        question: '¿Qué hago si no sé mi hora de nacimiento?',
        answer:
          'Selecciona «Desconocida (cálculo sin el pilar de la hora)» en el campo de la hora. El análisis omite entonces el pilar de la hora y trabaja con los pilares de año, mes y día. Si conoces la hora, incluir el pilar de la hora da una lectura de cuatro pilares más detallada.',
      },
      {
        question: '¿Hace falta registrarse o iniciar sesión?',
        answer:
          'Puedes usar el servicio de inmediato sin registrarte. Los perfiles que introduces se guardan en el almacenamiento del navegador de este dispositivo y continúan en tu próxima visita. Si cambias de dispositivo o borras el almacenamiento del navegador, tendrás que introducirlos de nuevo.',
      },
      {
        question: '¿Los análisis cuestan puntos?',
        answer:
          'Cada análisis de saju, fortuna, tarot, compatibilidad o MBTI utiliza 10 puntos. Los puntos se consiguen con el registro diario de la pantalla de perfil (20 puntos al día), viendo anuncios y recargando con Pi en la tienda de puntos. Mientras tengas una suscripción premium activa, el tarot, la compatibilidad y la fortuna se pueden ver sin gastar puntos.',
      },
      {
        question: '¿Puedo ver el saju de varias personas?',
        answer:
          'Sí. Guarda varios perfiles en los datos básicos y elige a la persona que quieras de la lista. Puedes alternar entre el saju de familiares o de tu pareja, o elegir dos perfiles guardados para ver la compatibilidad.',
      },
      {
        question: '¿Cómo se sacan las cartas de tarot?',
        answer:
          'Elige un tema, selecciona una tirada de una o de tres cartas y escoge tú mismo las cartas de la baraja extendida. En una tirada de tres, la primera carta se coloca como pasado, la segunda como presente y la tercera como futuro.',
      },
      {
        question: 'El resultado no coincide con mi situación real.',
        answer:
          'Los resultados de fortuna y tarot son contenido de referencia elaborado con cálculos tradicionales de saju y los símbolos de las cartas. No fijan el futuro y no son adecuados como base para decisiones importantes de tipo médico, legal o de inversión. Úsalos como una perspectiva más para mirar dónde estás ahora.',
      },
      {
        question: '¿Puedo usarlo en el móvil?',
        answer:
          'El servicio es un sitio web diseñado para pantallas móviles, así que funciona directamente en el navegador del teléfono. También se puede abrir en Pi Browser, y la función «Añadir a pantalla de inicio» del navegador permite abrirlo como una app.',
      },
    ],
  },
  related: {
    heading: 'Guías que merece la pena leer',
    items: [
      {
        href: '/guide',
        title: 'Guía de saju y fortuna',
        description: 'Yin-yang y los cinco elementos, los diez troncos y doce ramas, los cuatro pilares y cómo usar la fortuna de hoy.',
      },
      {
        href: '/tarot-guide',
        title: 'Guía de iniciación al tarot',
        description: 'Los símbolos de los 22 Arcanos Mayores y cómo leer una tirada de tres cartas pasado–presente–futuro.',
      },
      {
        href: '/announcements',
        title: 'Anuncios',
        description: 'Consulta las novedades sobre nuevas funciones y actualizaciones del servicio.',
      },
      {
        href: '/support',
        title: 'Apoyo y contacto',
        description: 'Cómo apoyar el servicio y cómo contactar con el operador.',
      },
      {
        href: '/privacy',
        title: 'Política de privacidad',
        description: 'Consulta cómo se tratan los datos que introduces.',
      },
      {
        href: '/terms',
        title: 'Términos del servicio',
        description: 'Las promesas básicas que se aplican al uso del servicio.',
      },
    ],
  },
  footer: {
    disclaimer: 'Los resultados de fortuna, saju y tarot son contenido de referencia basado en la interpretación tradicional y no garantizan el futuro.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
