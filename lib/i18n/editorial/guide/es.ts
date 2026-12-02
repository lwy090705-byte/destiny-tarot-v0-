import type { GuideEditorialContent } from '../types'

export const guideEditorialEs: GuideEditorialContent = {
  nav: {
    backHome: '← Inicio',
    pageTitle: 'Guía de saju y fortuna',
  },
  hero: {
    title: 'Guía de saju y fortuna',
    intro:
      'El saju oriental y la fortuna de hoy de Destiny & Tarot siguen el método tradicional de leer el año, el mes, el día y la hora de nacimiento como ocho caracteres. Esta página está pensada para quien encuentra extraños los términos de la pantalla de resultados: recorre paso a paso desde qué es el saju hasta cómo aprovechar la fortuna de hoy. No hay una única forma correcta de interpretar un resultado, pero conocer los conceptos básicos permite leer mucho más en él.',
  },
  toc: {
    heading: 'Índice',
    ariaLabel: 'Índice',
    items: [
      { href: '#what-is-saju', label: '¿Qué es el saju?' },
      { href: '#stems-branches', label: 'Troncos celestes y ramas terrestres: el armazón de los ocho caracteres' },
      { href: '#five-elements', label: 'Yin-yang y los cinco elementos en equilibrio' },
      { href: '#read-result', label: 'El orden para leer un resultado de saju' },
      { href: '#daily-fortune', label: 'Cómo usar la fortuna de hoy' },
      { href: '#compatibility', label: 'Cómo leer un resultado de compatibilidad' },
      { href: '#input-tips', label: 'Consejos de entrada para resultados precisos' },
      { href: '#misconceptions', label: 'Malentendidos habituales' },
    ],
  },
  pillars: [
    {
      name: 'Pilar del año',
      meaning: 'Influencia de los antepasados, primera infancia',
      body: 'La energía del año en que naciste; simboliza el ambiente de tu hogar y el entorno de tus primeros años.',
    },
    {
      name: 'Pilar del mes',
      meaning: 'Influencia de los padres, vida social',
      body: 'La energía del mes en que naciste; simboliza tu papel y tus relaciones en la sociedad desde la juventud.',
    },
    {
      name: 'Pilar del día',
      meaning: 'Tu propio destino, el más importante',
      body: 'La energía del día en que naciste; en el saju es la posición que más directamente te representa a ti.',
    },
    {
      name: 'Pilar de la hora',
      meaning: 'Influencia de los hijos, vejez',
      body: 'La energía de la hora en que naciste; simboliza el curso de la segunda mitad de la vida y tu relación con la siguiente generación, como hijos y discípulos.',
    },
  ],
  fiveElements: {
    caption: 'Temperamento y símbolos de cada uno de los cinco elementos',
    headers: ['Elemento', 'Temperamento', 'Color', 'Números', 'Dirección'],
    rows: [
      { name: 'Madera', nature: 'Crecimiento, creación, paciencia', color: 'Verde, azul', numbers: '3, 8', direction: 'Este' },
      { name: 'Fuego', nature: 'Pasión, arte, energía', color: 'Rojo, morado', numbers: '2, 7', direction: 'Sur' },
      { name: 'Tierra', nature: 'Estabilidad, confianza, mediación', color: 'Amarillo, marrón', numbers: '5, 10', direction: 'Centro' },
      { name: 'Metal', nature: 'Decisión, sentido de la justicia, dignidad', color: 'Blanco, dorado', numbers: '4, 9', direction: 'Oeste' },
      { name: 'Agua', nature: 'Sabiduría, emoción, comunicación, adaptabilidad', color: 'Negro, azul', numbers: '1, 6', direction: 'Norte' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. ¿Qué es el saju?',
      paragraphs: [
        'El saju es un sistema tradicional de interpretación oriental que escribe el año, el mes, el día y la hora del nacimiento de una persona con dos caracteres cada uno, formando ocho caracteres. Los cuatro pilares le dan el nombre de saju (四柱), los ocho caracteres el de palja (八字), y ambos juntos se llaman saju-palja.',
        'Cada pilar consta de un tronco celeste, que representa la energía del cielo, y una rama terrestre, que representa la energía de la tierra. Aunque dos personas nazcan el mismo año, si difieren el mes, el día y la hora sus ocho caracteres cambian, y por eso el saju se presenta de forma distinta en cada persona.',
        'Destiny & Tarot muestra estos cuatro pilares tal cual en la pantalla de resultados. Si no sabes la hora de nacimiento y seleccionas «Desconocida (cálculo sin el pilar de la hora)», se omite el pilar de la hora y la lectura usa tres pilares.',
      ],
    },
    stemsBranches: {
      heading: '2. Troncos celestes y ramas terrestres, el armazón de los ocho caracteres',
      paragraphs: [
        'Hay diez troncos celestes: 甲 (gap), 乙 (eul), 丙 (byeong), 丁 (jeong), 戊 (mu), 己 (gi), 庚 (gyeong), 辛 (sin), 壬 (im) y 癸 (gye). Se emparejan de dos en dos y se asignan a las cinco energías de madera, fuego, tierra, metal y agua; 甲, 丙, 戊, 庚 y 壬 son yang, mientras que 乙, 丁, 己, 辛 y 癸 son yin.',
        'Hay doce ramas terrestres: 子 (ja), 丑 (chuk), 寅 (in), 卯 (myo), 辰 (jin), 巳 (sa), 午 (o), 未 (mi), 申 (sin), 酉 (yu), 戌 (sul) y 亥 (hae). Son los caracteres que casi todos conocen como los doce animales del zodíaco, y cada uno lleva una estación, una franja horaria y una cualidad de los cinco elementos.',
        'Troncos y ramas se emparejan por turno y forman 60 combinaciones, conocidas como el ciclo sexagenario. Gracias a ese ciclo, en el saju los años se cuentan como si volvieran cada 60 años.',
        'La hora de nacimiento se divide en periodos de dos horas llamados sizin (時辰). Hay doce, desde la hora de la rata (23:00–01:00) y la hora del buey (01:00–03:00) hasta la hora del tigre (03:00–05:00) y siguientes, y la selección de hora de Destiny & Tarot usa esos mismos periodos. Si no conoces la hora exacta, es mejor elegir «Desconocida» que adivinar.',
      ],
    },
    fiveElements: {
      heading: '3. Yin-yang y los cinco elementos en equilibrio',
      paragraphs: [
        'El yin y el yang son dos cualidades opuestas pero siempre juntas, como la noche y el día o la luna y el sol. En el saju, un estado que no se inclina hacia ningún lado se considera equilibrio, y cuando un lado es fuerte se interpreta que ese temperamento se muestra con claridad en la actitud ante la vida.',
        'Los cinco elementos son madera, fuego, tierra, metal y agua. La relación que nutre se llama saeng (相生): la madera alimenta el fuego, el fuego la tierra, la tierra el metal, el metal el agua y el agua de nuevo la madera. La relación opuesta, que presiona y mantiene el equilibrio, se llama geuk (相剋): la madera controla la tierra, la tierra el agua, el agua el fuego, el fuego el metal y el metal la madera.',
        'En el resultado de saju, Destiny & Tarot muestra la distribución de los cinco elementos de los ocho caracteres en barras, señala el más fuerte como «elemento principal» y explica sus símbolos. Los colores, números, direcciones y temperamentos vinculados tradicionalmente a cada elemento son los siguientes.',
      ],
      note: 'Los colores, números y direcciones son símbolos tradicionales. Basta con tomarlos como una referencia ligera en la vida diaria.',
    },
    readResult: {
      heading: '4. El orden para leer un resultado de saju',
      intro: 'Si la pantalla de resultados te parece larga, léela en el orden siguiente.',
      steps: [
        {
          title: 'Revisa primero los cuatro pilares',
          body: 'Mira qué troncos celestes y ramas terrestres ocupan los pilares de año, mes, día y hora. El pilar del día te representa más directamente, así que míralo primero.',
        },
        {
          title: 'Observa la distribución de los cinco elementos',
          body: 'Comprueba si las cinco energías están equilibradas y cuáles son inusualmente abundantes o casi inexistentes. La inclinación en sí no es buena ni mala.',
        },
        {
          title: 'Lee los símbolos del elemento principal',
          body: 'Revisa el temperamento, el color, el número y la dirección del elemento más fuerte. Ayuda a entender tus fortalezas y hacia dónde se dirige tu energía.',
        },
        {
          title: 'Lee despacio la interpretación que sigue',
          body: 'Las secciones de personalidad, dinero, trabajo y amor son lecturas construidas combinando los pilares y los cinco elementos. Más que tomar al pie de la letra las expresiones categóricas, fíjate en las palabras clave que se repiten.',
        },
        {
          title: 'Anótalo y vuelve a leerlo',
          body: 'Leerlo en relación con una preocupación actual lo hace mucho más concreto. Cuando releas el mismo resultado más adelante, algunas partes te parecerán distintas.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. Cómo usar la fortuna de hoy',
      paragraphs: [
        'La fortuna de hoy divide el flujo del día en seis áreas a partir de tu fecha de nacimiento. La general cubre el ánimo de todo el día, la de dinero las decisiones sobre gastos, la de trabajo el empleo y los resultados, la de amor las relaciones cercanas, la social la comunicación entre personas y la de salud el estado del cuerpo y la mente.',
        'El color y el número de la suerte que aparecen junto a ellas son elementos que puedes tener en cuenta ligeramente al empezar el día. Lo importante es la frase más que la puntuación en sí. Si la fortuna del dinero sale baja, por ejemplo, busca una frase que puedas llevar a la acción, como «hoy, aplaza los gastos grandes y haz primero lo que necesitas comprobar».',
        'Si llevas un registro de varios días, verás patrones sobre qué días y en qué áreas te cuesta más. La fortuna resulta más útil cuando se usa como un pequeño hábito para ordenar el día que como una predicción.',
      ],
    },
    compatibility: {
      heading: '6. Cómo leer un resultado de compatibilidad',
      paragraphs: [
        'La compatibilidad coloca juntas las fechas de nacimiento de dos personas y observa sus tendencias y el flujo de la relación. El resultado muestra una puntuación general junto con la compatibilidad de afecto, vínculo y confianza por separado.',
        'La puntuación es solo un resumen. Para que sea de verdad útil, lee también el análisis del flujo de la relación, la compatibilidad de personalidad, las fortalezas y precauciones y la dirección y los consejos para el futuro. Toma un área con puntuación baja como una lista de lo que los dos deberíais cuidar.',
        'La compatibilidad se usa mejor como material para entender las diferencias y empezar una conversación que como herramienta para juzgar a la otra persona.',
      ],
    },
    inputTips: {
      heading: '7. Consejos de entrada para resultados precisos',
      tips: [
        'Introduce la fecha de nacimiento según el cumpleaños real y ten cuidado de no intercambiar solar y lunar. La elección del calendario se refleja en el cálculo.',
        'La hora de nacimiento se elige entre los periodos de dos horas. Si no conoces la hora exacta, selecciona «Desconocida (cálculo sin el pilar de la hora)».',
        'El nombre no se usa directamente en el resultado, pero sirve para distinguir los perfiles. Guardar juntos los perfiles de familiares o de tu pareja resulta cómodo.',
        'Puedes guardar varios perfiles y la información del perfil seleccionado se usa tal cual en cada análisis. Comprueba el nombre para no confundirlo con el resultado de otra persona.',
        'Los perfiles guardados se conservan en el almacenamiento del navegador de este dispositivo. Si cambias de dispositivo o borras el almacenamiento, tendrás que introducirlos otra vez.',
      ],
    },
    misconceptions: {
      heading: '8. Malentendidos habituales',
      items: [
        {
          question: '¿Las personas con el mismo saju tienen la misma vida?',
          answer:
            'No. El saju es solo un marco que ordena la energía del momento del nacimiento, y la vida real varía con la familia, el entorno, las decisiones y el esfuerzo. Lo mejor es entenderlo como compartir un punto de partida de tendencias parecidas.',
        },
        {
          question: '¿Tener una energía mala en el saju significa algo malo?',
          answer:
            'La inclinación de los cinco elementos es una característica, no algo bueno o malo. Una energía fuerte puede usarse como fortaleza y una débil puede completarse con el apoyo de quienes te rodean y con hábitos. No tomes las expresiones de un resultado como un veredicto.',
        },
        {
          question: '¿La fortuna decide el futuro?',
          answer:
            'No. La fortuna y el tarot son material de referencia que te ayuda a mirar tu estado actual desde otro ángulo. Para decisiones donde el resultado importa, como asuntos médicos, legales o de inversión, pon primero la verificación de los hechos y el consejo de profesionales.',
        },
      ],
    },
  },
  related: {
    heading: 'Para leer después',
    items: [
      { href: '/tarot-guide', title: 'Guía de iniciación al tarot', description: 'Los 22 Arcanos Mayores y cómo leer una tirada de tres cartas' },
      { href: '/', title: 'Volver al inicio', description: 'Saju, fortuna, tarot, compatibilidad y MBTI de un vistazo' },
      { href: '/announcements', title: 'Anuncios', description: 'Novedades del servicio' },
      { href: '/support', title: 'Apoyo y contacto', description: 'Contactar con el operador' },
      { href: '/privacy', title: 'Política de privacidad', description: 'Cómo se tratan los datos que introduces' },
      { href: '/terms', title: 'Términos del servicio', description: 'Las promesas de uso del servicio' },
    ],
  },
  footerNote:
    'El contenido de esta página es material de referencia para presentar los conceptos básicos de la disciplina tradicional del saju, y los resultados de fortuna no garantizan el futuro.',
}
