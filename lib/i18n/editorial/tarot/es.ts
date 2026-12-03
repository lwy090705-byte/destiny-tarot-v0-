import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialEs: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Inicio',
    pageTitle: 'Guía de iniciación al tarot',
  },
  hero: {
    title: 'Guía de iniciación al tarot',
    intro:
      'El tarot es una herramienta que te permite mirar tu situación actual desde otro ángulo a través de los símbolos que llevan sus 78 cartas. Esta página explica cómo se compone la baraja, qué dice cada uno de los 22 Arcanos Mayores y cómo leer mejor una tirada de tres cartas en Destiny & Tarot. Si es la primera vez que extiendes las cartas, leer en orden hará tus lecturas mucho más fáciles.',
  },
  toc: {
    heading: 'Índice',
    ariaLabel: 'Índice',
    items: [
      { href: '#what-is-tarot', label: '¿Cómo se compone una baraja de tarot?' },
      { href: '#major-arcana', label: 'Los símbolos de los 22 Arcanos Mayores' },
      { href: '#minor-arcana', label: 'Cómo leer los Arcanos Menores' },
      { href: '#three-card', label: 'La tirada de tres cartas pasado–presente–futuro' },
      { href: '#good-questions', label: 'Cómo hacer una buena pregunta' },
      { href: '#how-to-draw', label: 'Cómo sacar cartas en Destiny & Tarot' },
      { href: '#attitude', label: 'La actitud ante el tarot' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'El Loco', keyword: 'Comienzos, libertad, nuevas posibilidades' },
    { number: 1, name: 'El Mago', keyword: 'Voluntad, creación, el poder de hacer' },
    { number: 2, name: 'La Sacerdotisa', keyword: 'Intuición, secretos, la voz interior' },
    { number: 3, name: 'La Emperatriz', keyword: 'Abundancia, cuidado, fruto creativo' },
    { number: 4, name: 'El Emperador', keyword: 'Orden, responsabilidad, una base estable' },
    { number: 5, name: 'El Hierofante', keyword: 'Tradición, aprendizaje, un consejero' },
    { number: 6, name: 'Los Enamorados', keyword: 'Elección, relación, valores compartidos' },
    { number: 7, name: 'El Carro', keyword: 'Avance, voluntad, control hacia una meta' },
    { number: 8, name: 'La Fuerza', keyword: 'Valor, paciencia, una victoria serena' },
    { number: 9, name: 'El Ermitaño', keyword: 'Reflexión, distancia, tiempo a solas' },
    { number: 10, name: 'La Rueda de la Fortuna', keyword: 'Un punto de giro, flujo, una fase que se repite' },
    { number: 11, name: 'La Justicia', keyword: 'Equilibrio, juicio, responsabilidad y consecuencia' },
    { number: 12, name: 'El Colgado', keyword: 'Pausa, otro punto de vista, espera' },
    { number: 13, name: 'La Muerte', keyword: 'Fin y comienzo, cambio, despejar' },
    { number: 14, name: 'La Templanza', keyword: 'Ajuste, equilibrio, recuperación que lleva tiempo' },
    { number: 15, name: 'El Diablo', keyword: 'Apego, tentación, hábitos de los que liberarse' },
    { number: 16, name: 'La Torre', keyword: 'Cambio repentino, derrumbe, reconstrucción' },
    { number: 17, name: 'La Estrella', keyword: 'Esperanza, recuperación, luz de un futuro lejano' },
    { number: 18, name: 'La Luna', keyword: 'Ansiedad, confusión, lo que no se ve' },
    { number: 19, name: 'El Sol', keyword: 'Alegría, logro, una respuesta que se aclara' },
    { number: 20, name: 'El Juicio', keyword: 'Despertar, una llamada, cerrar el pasado' },
    { number: 21, name: 'El Mundo', keyword: 'Realización, integración, el cierre de un ciclo' },
  ],
  suits: [
    {
      name: 'Copas',
      theme: 'Emoción y relaciones',
      body: 'Tratan lo que mueve el corazón: el cariño, la amistad y el amor, el consuelo y la pérdida. Una copa llena se lee como sentimiento abundante; una vacía, como un momento en que el corazón necesita espacio.',
    },
    {
      name: 'Oros',
      theme: 'Dinero y vida diaria',
      body: 'Tratan lo visible: ingresos y gastos, trabajo y resultados, salud y la base de la vida cotidiana. Muchos de sus mensajes hablan de preparación práctica y constancia.',
    },
    {
      name: 'Espadas',
      theme: 'Pensamiento y juicio',
      body: 'Tratan lo que hace la cabeza: ideas, conversaciones, conflictos y decisiones. Tan afiladas como son, también llevan tensión y malentendidos.',
    },
    {
      name: 'Bastos',
      theme: 'Pasión y acción',
      body: 'Tratan la fuerza que impulsa cuerpo y mente hacia delante: motivación, desafío, creación y crecimiento. Muchas de sus cartas hablan de empezar y de empuje.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. ¿Cómo se compone una baraja de tarot?',
      paragraphs: [
        'Una baraja de tarot tiene 78 cartas. Se divide en los 22 Arcanos Mayores, que tratan las grandes corrientes de la vida, y los 56 Arcanos Menores, que tratan situaciones concretas de la vida diaria. Destiny & Tarot usa esas mismas 78 cartas.',
        'Los Arcanos Mayores van numerados del 0, El Loco, al 21, El Mundo. Como simbolizan las grandes fases de la vida y las etapas del crecimiento, cuando aparece una carta Mayor en una lectura se considera que el tema es más importante y duradero.',
        'Los Arcanos Menores se dividen en cuatro palos —Copas, Oros, Espadas y Bastos— y cada palo tiene cartas numéricas del As al 10 más cuatro cartas de corte (Sota, Caballo, Reina y Rey), lo que da 14 cartas por palo y 56 en total.',
      ],
    },
    majorArcana: {
      heading: '2. Los símbolos de los 22 Arcanos Mayores',
      intro:
        'La palabra o dos que acompañan al nombre de cada carta es el tema central que esa carta transmite con más frecuencia. En una lectura, amplía esa palabra clave según tu pregunta.',
      note: 'Los nombres siguen los nombres en español que se muestran en Destiny & Tarot. La carta 12 se llama tradicionalmente El Colgado (The Hanged Man).',
    },
    minorArcana: {
      heading: '3. Cómo leer los Arcanos Menores',
      paragraphs: [
        'En los Arcanos Menores el palo da el tema y el número da la etapa de ese tema. Aprender primero el carácter de los cuatro palos hace que las 56 cartas sean mucho más sencillas de leer.',
      ],
      numbersParagraph:
        'Los números se leen como un flujo del comienzo a la realización. El As es una semilla nueva; el 2 y el 3 son equilibrio y expansión; el 4 y el 5, estabilidad y agitación; el 6 y el 7, recuperación y elección; el 8 y el 9, concentración y madurez; el 10 es la culminación de un ciclo. La Sota, el Caballo, la Reina y el Rey muestran no una situación sino la actitud de la persona que está en ella.',
    },
    threeCard: {
      heading: '4. La tirada de tres cartas pasado–presente–futuro',
      intro:
        'La tirada de tres cartas es la disposición más utilizada. También en Destiny & Tarot, cuando sacas tres cartas la primera se lee como pasado, la segunda como presente y la tercera como futuro. La clave es interpretarlas por separado y después enlazarlas en una sola historia.',
      labels: { past: 'Pasado', present: 'Presente', future: 'Futuro' },
      meanings: {
        past: 'El trasfondo que produjo la situación actual. Mira lo que ya pasó pero sigue influyendo, y las decisiones que has ido repitiendo.',
        present: 'El lugar donde estás ahora. Muestra tus sentimientos y tu situación, y la naturaleza de la decisión que acabas de tomar.',
        future: 'La posibilidad que aparece si el flujo actual continúa. No un resultado fijo, sino una dirección que puede cambiar si cambias tus decisiones ahora.',
      },
      example:
        'Si en el pasado sale El Ermitaño, en el presente El Carro y en el futuro La Estrella, por ejemplo, podría leerse así: pasaste un tiempo pensando a solas y ordenando tu ánimo (pasado), ahora has fijado una dirección y has empezado a moverte (presente), y ese movimiento puede llevar a la recuperación y la esperanza (futuro). Preguntarte en este punto «¿hacia qué conduzco el carro?» hace la lectura mucho más concreta.',
    },
    goodQuestions: {
      heading: '5. Cómo hacer una buena pregunta',
      intro:
        'La respuesta del tarot se parece a la forma de la pregunta. La misma carta cuenta una historia completamente distinta cuando cambia la pregunta. Respetar solo los cinco puntos siguientes cambia la calidad de una lectura.',
      items: [
        'Pregunta por un solo tema a la vez. Si metes el amor y un cambio de trabajo en una misma pregunta, las cartas no pueden decirte de cuál hablan.',
        'Pregunta por el proceso más que por el sí o no. «¿Qué puedo hacer por esta relación?» es una pregunta mucho más útil que «¿Le gusto a esa persona?».',
        'Fija un plazo. Añadir un periodo como «en los próximos tres meses» hace concreta la interpretación.',
        'Céntrate en tus propias decisiones más que en los sentimientos de otra persona. Una pregunta que decide por otro sus intenciones difícilmente ayuda aunque obtengas respuesta.',
        'Pregunta por lo que puedes controlar ahora. Es mejor preguntar por tu actitud futura que por cambiar algo ya pasado.',
      ],
    },
    howToDraw: {
      heading: '6. Cómo sacar cartas en Destiny & Tarot',
      paragraphs: [
        'En la app, selecciona la categoría de tarot y elige un tema entre amor, dinero, carrera y salud. Después escoge una tirada de una o de tres cartas y elige tú mismo la carta que te atraiga de la baraja extendida.',
        'Una tirada de una carta sirve para el mensaje central sobre lo que más te interesa ahora, mientras que la de tres sirve para ver el flujo de pasado, presente y futuro. Escribir tu pregunta en una frase antes de elegir las cartas hace que el resultado se lea mucho más claro.',
        'Una lectura de tarot utiliza 10 puntos cada vez, y mientras tengas una suscripción premium activa puede verse sin gastar puntos. Los puntos se consiguen con el registro diario, viendo anuncios y recargando con Pi en la tienda de puntos.',
      ],
    },
    attitude: {
      heading: '7. La actitud ante el tarot',
      paragraphs: [
        'El tarot no fija el futuro. Lo que muestran las cartas es el flujo actual y las posibilidades que se abren si ese flujo continúa. Incluso con la misma carta, el resultado cambia según las decisiones que vienen después.',
        'Si haces la misma pregunta una y otra vez por ansiedad, la ansiedad decide la respuesta antes que las cartas. Después de una lectura, decide una cosa: «¿y qué voy a probar hoy?». El tarot no es una herramienta que decide por ti, sino una que te ayuda a prepararte para decidir.',
        'En asuntos donde el resultado importa, como preguntas médicas, legales o de inversión, pon primero el consejo de profesionales y la comprobación de los hechos.',
      ],
    },
  },
  related: {
    heading: 'Para leer después',
    items: [
      { href: '/guide', title: 'Guía de saju y fortuna', description: 'Yin-yang y los cinco elementos, los cuatro pilares y cómo usar la fortuna de hoy' },
      { href: '/', title: 'Volver al inicio', description: 'Tarot, saju, fortuna, compatibilidad y MBTI de un vistazo' },
      { href: '/announcements', title: 'Anuncios', description: 'Novedades del servicio' },
      { href: '/support', title: 'Apoyo y contacto', description: 'Contactar con el operador' },
      { href: '/privacy', title: 'Política de privacidad', description: 'Cómo se tratan los datos que introduces' },
      { href: '/terms', title: 'Términos del servicio', description: 'Las promesas de uso del servicio' },
    ],
  },
  footerNote:
    'El contenido de esta página es material de referencia para presentar los símbolos básicos del tarot y su método de interpretación, y los resultados de las lecturas no garantizan el futuro.',
}
