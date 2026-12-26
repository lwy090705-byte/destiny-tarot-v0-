/**
 * ✋ 손금 풀이 — 0원 흑백 자동 보정(보정 전/후) · 4대선 참고 그림 · 촬영 안내 문구 (17개국어)
 *
 * PR #22 손금 사진 모드에서 색깔 3대선 자동 검출(ONNX)을 제거하고
 * 신내린 AI v24.1(4bd03e8)의 검증된 구성을 이식하면서
 *  · 새 UI(보정 전/보정 후 토글, 보정 배지·안내, 4대선 참고 그림 카드·4색 범례)
 *  · 자동 선 검출을 더 이상 하지 않는다는 정직한 안내(기존 키 덮어쓰기)
 *  · 촬영 가이드 문구("손가락 끝부터 손목까지 테두리 안에")
 * 를 17개 언어로 담는다. 키 목록은 enhanceKo 가 기준이다.
 */

export const enhanceKo: Record<string, string> = {
  // 보정 전/후 토글 · 배지 · 안내
  'palm.photo.viewOrig': '보정 전',
  'palm.photo.viewAfter': '보정 후',
  'palm.photo.enhancedBadge': '보정 후 · 선명',
  'palm.photo.enhancedNote': '손금 주름이 또렷하도록 흑백으로 자동 보정했어요 · 사진은 어디에도 저장하지 않아요',
  // 4대선 참고 그림 카드
  'palm.guideRef.title': '4대선 참고 그림',
  'palm.guideRef.open': '크게 보기',
  'palm.guideRef.close': '접기',
  'palm.guideRef.alt': '손금 4대선 참고 그림 — 분홍 감정선, 하늘 두뇌선, 초록 생명선, 금색 운명선(일·재물)',
  'palm.guideRef.sub1': '내 사진과 함께 참고용으로 봐 주세요',
  'palm.guideRef.sub2': '손금은 사람마다 달라요. 그림은 모양 참고용이에요',
  'palm.guideRef.legendHeart': '분홍 감정선',
  'palm.guideRef.legendHead': '하늘 두뇌선',
  'palm.guideRef.legendLife': '초록 생명선',
  'palm.guideRef.legendFate': '금색 운명선(일·재물)',
  // 자동 선 검출 제거에 맞춘 정직한 안내 (기존 키 덮어쓰기)
  'palm.photo.subtitle':
    '손바닥 사진으로 손형·손가락 비율·엄지 각도를 기기 안에서 분석하고, 손금 선 3개는 직접 골라요.',
  'palm.photo.honest1':
    '사진에서 손 관절 21개를 찾아 손형(불·땅·공기·물)·검지/약지 비율·엄지 각도를 기기 안에서 측정합니다. 손금 선 3개는 사진에서 자동으로 긋지 않고 직접 고릅니다.',
  'palm.photo.honest2':
    '손형·비율·각도 측정은 참고용이에요. 사진은 서버로 보내지 않고 기기 안에서만 분석돼요.',
  'palm.photo.summarySub': '사진에서 측정한 손 모양이에요. 이어서 손금 선 3개를 직접 골라 주세요.',
  'palm.photo.summaryNote':
    '사진은 기기 안에서만 분석되고 서버로 보내지 않아요. 손금 선 3개는 다음 단계에서 직접 골라요.',
  'palm.photo.resultSub': '사진에서 측정한 손 모양',
  'palm.photo.resultNote':
    '사진 분석은 손 관절 21개 위치로 손형·비율·각도를 측정합니다. 아래 손금 풀이는 이 측정과 직접 고른 3개 선을 결합한 엔터테인먼트 결과예요.',
  'palm.photo.continue': '3개 선 직접 고르기',
  'palm.camera.title': '손가락 끝부터 손목까지 테두리 안에',
  'palm.camera.subtitle': '손바닥을 활짝 펴고 밝은 곳에서 정면으로 찍어 주세요',
}

export const enhanceEn: Record<string, string> = {
  'palm.photo.viewOrig': 'Before',
  'palm.photo.viewAfter': 'After',
  'palm.photo.enhancedBadge': 'Enhanced · Sharp',
  'palm.photo.enhancedNote': 'Auto-enhanced in black and white for sharper palm creases · Your photo is never stored',
  'palm.guideRef.title': 'Four main lines reference',
  'palm.guideRef.open': 'View larger',
  'palm.guideRef.close': 'Collapse',
  'palm.guideRef.alt':
    'Palm four main lines reference — pink heart line, sky-blue head line, green life line, gold fate line (work & wealth)',
  'palm.guideRef.sub1': 'Use it as a reference alongside your photo',
  'palm.guideRef.sub2': 'Palm lines differ for everyone. The drawing is just a shape reference.',
  'palm.guideRef.legendHeart': 'Pink heart line',
  'palm.guideRef.legendHead': 'Sky-blue head line',
  'palm.guideRef.legendLife': 'Green life line',
  'palm.guideRef.legendFate': 'Gold fate line (work & wealth)',
  'palm.photo.subtitle':
    'Analyze your hand type, finger ratios, and thumb angle on-device from a palm photo — then choose the three palm lines yourself.',
  'palm.photo.honest1':
    'Finds 21 hand landmarks in your photo and measures hand type (fire, earth, air, water), index/ring finger ratio, and thumb angle on-device. The three palm lines are not drawn automatically — you choose them yourself.',
  'palm.photo.honest2':
    'Hand type, ratios, and angle are a guide only. Your photo is never sent to a server — it is analyzed only on your device.',
  'palm.photo.summarySub': 'Your hand shape measured from the photo. Next, choose the three palm lines yourself.',
  'palm.photo.summaryNote':
    'The photo is analyzed only on your device and never sent to a server. You will choose the three palm lines in the next step.',
  'palm.photo.resultSub': 'Hand shape measured from your photo',
  'palm.photo.resultNote':
    'Photo analysis measures hand shape, ratios, and angle from 21 landmarks. The reading below is an entertainment result combining these measurements with the three lines you chose.',
  'palm.photo.continue': 'Choose the 3 lines myself',
  'palm.camera.title': 'Fingertips to wrist, inside the frame',
  'palm.camera.subtitle': 'Spread your palm open and shoot straight on in a bright spot',
}

export const enhanceJa: Record<string, string> = {
  'palm.photo.viewOrig': '補正前',
  'palm.photo.viewAfter': '補正後',
  'palm.photo.enhancedBadge': '補正後・鮮明',
  'palm.photo.enhancedNote': '手相のしわがはっきり見えるよう白黒で自動補正しました · 写真はどこにも保存しません',
  'palm.guideRef.title': '4大線の参考図',
  'palm.guideRef.open': '大きく見る',
  'palm.guideRef.close': '閉じる',
  'palm.guideRef.alt': '手相の4大線の参考図 — ピンクの感情線、空色の知能線、緑の生命線、金色の運命線（仕事・財運）',
  'palm.guideRef.sub1': 'ご自身の写真と一緒に参考としてご覧ください',
  'palm.guideRef.sub2': '手相は人によって違います。図は形の参考用です。',
  'palm.guideRef.legendHeart': 'ピンクの感情線',
  'palm.guideRef.legendHead': '空色の知能線',
  'palm.guideRef.legendLife': '緑の生命線',
  'palm.guideRef.legendFate': '金色の運命線（仕事・財運）',
  'palm.photo.subtitle':
    '手のひらの写真から手の形・指の比率・親指の角度を端末内で分析し、3本の手相線は自分で選びます。',
  'palm.photo.honest1':
    '写真から手の関節21点を見つけ、手の形（火・地・風・水）・人差し指と薬指の比率・親指の角度を端末内で測ります。3本の手相線は写真から自動で引かず、ご自身で選びます。',
  'palm.photo.honest2': '手の形・比率・角度の測定は参考程度です。写真はサーバーに送信せず、端末内だけで分析します。',
  'palm.photo.summarySub': '写真から測った手の形です。続けて3本の手相線を自分で選んでください。',
  'palm.photo.summaryNote':
    '写真は端末内だけで分析し、サーバーには送信しません。3本の手相線は次のステップで自分で選びます。',
  'palm.photo.resultSub': '写真から測った手の形',
  'palm.photo.resultNote':
    '写真分析は手の関節21点から手の形・比率・角度を測ります。下の手相は、この測定と自分で選んだ3本の線を組み合わせたエンターテインメントです。',
  'palm.photo.continue': '3本の線を自分で選ぶ',
  'palm.camera.title': '指先から手首まで枠の中に',
  'palm.camera.subtitle': '手のひらを大きく開いて、明るい場所で正面から撮ってください',
}

export const enhanceZh: Record<string, string> = {
  'palm.photo.viewOrig': '校正前',
  'palm.photo.viewAfter': '校正后',
  'palm.photo.enhancedBadge': '校正后 · 清晰',
  'palm.photo.enhancedNote': '已自动转为黑白并增强，让掌纹更清晰 · 照片不会保存在任何地方',
  'palm.guideRef.title': '四大线参考图',
  'palm.guideRef.open': '放大查看',
  'palm.guideRef.close': '收起',
  'palm.guideRef.alt': '手相四大线参考图 — 粉红感情线、天蓝智慧线、绿色生命线、金色命运线（工作·财运）',
  'palm.guideRef.sub1': '请与自己的照片对照参考',
  'palm.guideRef.sub2': '每个人的手相都不同，插图仅供形状参考。',
  'palm.guideRef.legendHeart': '粉红感情线',
  'palm.guideRef.legendHead': '天蓝智慧线',
  'palm.guideRef.legendLife': '绿色生命线',
  'palm.guideRef.legendFate': '金色命运线（工作·财运）',
  'palm.photo.subtitle': '从手掌照片在设备内分析手型、手指比例和拇指角度，三条手相线由您自己选择。',
  'palm.photo.honest1':
    '在照片中找到21个手部关节点，在设备内测量手型（火·地·风·水）、食指/无名指比例和拇指角度。三条手相线不会从照片自动绘制，由您自己选择。',
  'palm.photo.honest2': '手型、比例和角度的测量仅供参考。照片不会发送到服务器，只在设备内分析。',
  'palm.photo.summarySub': '这是从照片测得的手型。接下来请自己选择三条手相线。',
  'palm.photo.summaryNote': '照片仅在设备内分析，不会发送到服务器。三条手相线将在下一步由您自己选择。',
  'palm.photo.resultSub': '从照片测得的手型',
  'palm.photo.resultNote':
    '照片分析通过21个关节点测量手型、比例和角度。下方手相是将这些测量与您选择的三条线结合的娱乐内容。',
  'palm.photo.continue': '自己选择三条线',
  'palm.camera.title': '从指尖到手腕，放进框内',
  'palm.camera.subtitle': '请张开手掌，在明亮处正面拍摄',
}

export const enhanceEs: Record<string, string> = {
  'palm.photo.viewOrig': 'Antes',
  'palm.photo.viewAfter': 'Después',
  'palm.photo.enhancedBadge': 'Corregida · Nítida',
  'palm.photo.enhancedNote':
    'Corregida automáticamente en blanco y negro para resaltar los pliegues · Tu foto no se guarda en ningún lado',
  'palm.guideRef.title': 'Guía de las cuatro líneas',
  'palm.guideRef.open': 'Ver en grande',
  'palm.guideRef.close': 'Cerrar',
  'palm.guideRef.alt':
    'Guía de las cuatro líneas de la palma — línea del corazón rosa, línea de la cabeza azul cielo, línea de la vida verde, línea del destino dorada (trabajo y riqueza)',
  'palm.guideRef.sub1': 'Míralo como referencia junto con tu foto',
  'palm.guideRef.sub2': 'Las líneas de la palma cambian según la persona. El dibujo es solo una referencia de forma.',
  'palm.guideRef.legendHeart': 'Línea del corazón rosa',
  'palm.guideRef.legendHead': 'Línea de la cabeza azul cielo',
  'palm.guideRef.legendLife': 'Línea de la vida verde',
  'palm.guideRef.legendFate': 'Línea del destino dorada (trabajo y riqueza)',
  'palm.photo.subtitle':
    'Analiza en tu dispositivo la forma de mano, las proporciones de los dedos y el ángulo del pulgar desde una foto de la palma; las tres líneas las eliges tú.',
  'palm.photo.honest1':
    'Detecta 21 puntos articulares de la mano en tu foto y mide en el dispositivo la forma de mano (fuego, tierra, aire, agua), la proporción índice/anular y el ángulo del pulgar. Las tres líneas no se dibujan automáticamente: las eliges tú.',
  'palm.photo.honest2':
    'La forma de mano, las proporciones y el ángulo son solo orientativos. Tu foto no se envía a ningún servidor: se analiza solo en tu dispositivo.',
  'palm.photo.summarySub': 'Esta es la forma de tu mano medida en la foto. Ahora elige tú las tres líneas de la palma.',
  'palm.photo.summaryNote':
    'La foto se analiza solo en tu dispositivo y nunca se envía a un servidor. Las tres líneas las elegirás en el siguiente paso.',
  'palm.photo.resultSub': 'Forma de mano medida en tu foto',
  'palm.photo.resultNote':
    'El análisis mide la forma de la mano, proporciones y ángulo con 21 puntos. La lectura de abajo es entretenimiento que combina esas mediciones con las tres líneas que elegiste.',
  'palm.photo.continue': 'Elegir yo las 3 líneas',
  'palm.camera.title': 'De las puntas de los dedos a la muñeca, dentro del marco',
  'palm.camera.subtitle': 'Abre bien la palma y toma la foto de frente en un lugar iluminado',
}

export const enhanceFr: Record<string, string> = {
  'palm.photo.viewOrig': 'Avant',
  'palm.photo.viewAfter': 'Après',
  'palm.photo.enhancedBadge': 'Corrigée · Nette',
  'palm.photo.enhancedNote':
    'Corrigée automatiquement en noir et blanc pour des plis plus nets · Ta photo n’est enregistrée nulle part',
  'palm.guideRef.title': 'Schéma des quatre lignes',
  'palm.guideRef.open': 'Voir en grand',
  'palm.guideRef.close': 'Réduire',
  'palm.guideRef.alt':
    'Schéma des quatre lignes de la paume — ligne de cœur rose, ligne de tête bleu ciel, ligne de vie verte, ligne du destin dorée (travail et richesse)',
  'palm.guideRef.sub1': 'À regarder comme référence avec ta photo',
  'palm.guideRef.sub2': 'Les lignes de la paume diffèrent selon les personnes. Le dessin est une simple référence de forme.',
  'palm.guideRef.legendHeart': 'Ligne de cœur rose',
  'palm.guideRef.legendHead': 'Ligne de tête bleu ciel',
  'palm.guideRef.legendLife': 'Ligne de vie verte',
  'palm.guideRef.legendFate': 'Ligne du destin dorée (travail et richesse)',
  'palm.photo.subtitle':
    'Analyse sur ton appareil la forme de la main, les proportions des doigts et l’angle du pouce à partir d’une photo de paume ; tu choisis toi-même les trois lignes de la main.',
  'palm.photo.honest1':
    'Repère 21 points articulaires de la main sur ta photo et mesure sur l’appareil la forme de la main (feu, terre, air, eau), le rapport index/annulaire et l’angle du pouce. Les trois lignes ne sont pas tracées automatiquement : tu les choisis toi-même.',
  'palm.photo.honest2':
    'La forme de la main, les proportions et l’angle sont donnés à titre indicatif. Ta photo n’est jamais envoyée à un serveur : elle est analysée uniquement sur ton appareil.',
  'palm.photo.summarySub': 'Voici la forme de ta main mesurée sur la photo. Choisis maintenant les trois lignes de la paume.',
  'palm.photo.summaryNote':
    'La photo est analysée uniquement sur ton appareil et n’est jamais envoyée à un serveur. Tu choisiras les trois lignes à l’étape suivante.',
  'palm.photo.resultSub': 'Forme de main mesurée sur ta photo',
  'palm.photo.resultNote':
    'L’analyse photo mesure la forme de la main, les proportions et l’angle à partir de 21 points. La lecture ci-dessous combine ces mesures et les trois lignes choisies, à titre de divertissement.',
  'palm.photo.continue': 'Choisir moi-même les 3 lignes',
  'palm.camera.title': 'Du bout des doigts jusqu’au poignet, dans le cadre',
  'palm.camera.subtitle': 'Ouvre bien la paume et photographie de face dans un endroit lumineux',
}

export const enhanceDe: Record<string, string> = {
  'palm.photo.viewOrig': 'Vorher',
  'palm.photo.viewAfter': 'Nachher',
  'palm.photo.enhancedBadge': 'Korrigiert · Scharf',
  'palm.photo.enhancedNote':
    'Automatisch in Schwarz-Weiß verbessert für klarere Handlinien · Dein Foto wird nirgends gespeichert',
  'palm.guideRef.title': 'Vier Hauptlinien als Beispiel',
  'palm.guideRef.open': 'Groß ansehen',
  'palm.guideRef.close': 'Zuklappen',
  'palm.guideRef.alt':
    'Vier Handlinien als Beispiel — rosa Herzlinie, hellblaue Kopflinie, grüne Lebenslinie, goldene Schicksalslinie (Arbeit und Reichtum)',
  'palm.guideRef.sub1': 'Als Orientierungshilfe neben deinem eigenen Foto',
  'palm.guideRef.sub2': 'Handlinien sind bei jedem Menschen anders. Die Zeichnung ist nur eine Form-Referenz.',
  'palm.guideRef.legendHeart': 'Rosa Herzlinie',
  'palm.guideRef.legendHead': 'Hellblaue Kopflinie',
  'palm.guideRef.legendLife': 'Grüne Lebenslinie',
  'palm.guideRef.legendFate': 'Goldene Schicksalslinie (Arbeit und Reichtum)',
  'palm.photo.subtitle':
    'Analysiere direkt auf deinem Gerät Handform, Fingerproportionen und Daumenwinkel aus einem Handflächenfoto – die drei Handlinien wählst du selbst.',
  'palm.photo.honest1':
    'Findet 21 Handgelenkpunkte im Foto und misst auf dem Gerät Handtyp (Feuer, Erde, Luft, Wasser), Zeige-/Ringfinger-Verhältnis und Daumenwinkel. Die drei Handlinien werden nicht automatisch gezogen – du wählst sie selbst.',
  'palm.photo.honest2':
    'Handtyp, Proportionen und Winkel sind nur ein Anhaltspunkt. Dein Foto wird nie an einen Server gesendet, sondern nur auf deinem Gerät analysiert.',
  'palm.photo.summarySub': 'Deine aus dem Foto gemessene Handform. Wähle als Nächstes die drei Handlinien selbst.',
  'palm.photo.summaryNote':
    'Das Foto wird nur auf deinem Gerät analysiert und nie an einen Server gesendet. Die drei Handlinien wählst du im nächsten Schritt.',
  'palm.photo.resultSub': 'Aus dem Foto gemessene Handform',
  'palm.photo.resultNote':
    'Die Foto-Analyse misst Handform, Proportionen und Winkel aus 21 Gelenkpunkten. Die Deutung unten ist Unterhaltung und kombiniert diese Messungen mit den drei gewählten Linien.',
  'palm.photo.continue': 'Die 3 Linien selbst wählen',
  'palm.camera.title': 'Von den Fingerspitzen bis zum Handgelenk im Rahmen',
  'palm.camera.subtitle': 'Öffne deine Handfläche weit und fotografiere frontal bei gutem Licht',
}

export const enhancePt: Record<string, string> = {
  'palm.photo.viewOrig': 'Antes',
  'palm.photo.viewAfter': 'Depois',
  'palm.photo.enhancedBadge': 'Corrigida · Nítida',
  'palm.photo.enhancedNote':
    'Corrigida automaticamente em preto e branco para destacar as linhas · Sua foto não é salva em lugar nenhum',
  'palm.guideRef.title': 'Referência das quatro linhas',
  'palm.guideRef.open': 'Ver ampliado',
  'palm.guideRef.close': 'Recolher',
  'palm.guideRef.alt':
    'Referência das quatro linhas da palma — linha do coração rosa, linha da cabeça azul-clara, linha da vida verde, linha do destino dourada (trabalho e riqueza)',
  'palm.guideRef.sub1': 'Veja como referência junto com sua foto',
  'palm.guideRef.sub2': 'As linhas da palma variam de pessoa para pessoa. O desenho é só referência de formato.',
  'palm.guideRef.legendHeart': 'Linha do coração rosa',
  'palm.guideRef.legendHead': 'Linha da cabeça azul-clara',
  'palm.guideRef.legendLife': 'Linha da vida verde',
  'palm.guideRef.legendFate': 'Linha do destino dourada (trabalho e riqueza)',
  'palm.photo.subtitle':
    'Analise no seu aparelho a forma da mão, as proporções dos dedos e o ângulo do polegar a partir de uma foto da palma; as três linhas você mesmo escolhe.',
  'palm.photo.honest1':
    'Encontra 21 pontos articulares da mão na foto e mede no aparelho a forma da mão (fogo, terra, ar, água), a proporção indicador/anular e o ângulo do polegar. As três linhas não são desenhadas automaticamente: você as escolhe.',
  'palm.photo.honest2':
    'A forma da mão, as proporções e o ângulo são só orientativos. Sua foto não é enviada a nenhum servidor: é analisada apenas no seu aparelho.',
  'palm.photo.summarySub': 'Esta é a forma da sua mão medida na foto. Agora escolha você as três linhas da palma.',
  'palm.photo.summaryNote':
    'A foto é analisada só no seu aparelho e nunca é enviada a um servidor. As três linhas você escolhe na próxima etapa.',
  'palm.photo.resultSub': 'Forma da mão medida na sua foto',
  'palm.photo.resultNote':
    'A análise mede forma da mão, proporções e ângulo com 21 pontos. A leitura abaixo é entretenimento que combina essas medições com as três linhas escolhidas.',
  'palm.photo.continue': 'Escolher eu mesmo as 3 linhas',
  'palm.camera.title': 'Das pontas dos dedos até o pulso, dentro da moldura',
  'palm.camera.subtitle': 'Abra bem a palma e fotografe de frente em um local iluminado',
}

export const enhanceHi: Record<string, string> = {
  'palm.photo.viewOrig': 'पहले',
  'palm.photo.viewAfter': 'बाद',
  'palm.photo.enhancedBadge': 'सुधारा · स्पष्ट',
  'palm.photo.enhancedNote': 'हस्तरेखाएँ साफ़ दिखें इसलिए श्वेत-श्याम में अपने आप सुधारा · फोटो कहीं भी सेव नहीं होती',
  'palm.guideRef.title': 'चार प्रमुख रेखाओं का चित्र',
  'palm.guideRef.open': 'बड़ा देखें',
  'palm.guideRef.close': 'समेटें',
  'palm.guideRef.alt':
    'हस्तरेखा की चार प्रमुख रेखाओं का चित्र — गुलाबी हृदय रेखा, आसमानी मस्तिष्क रेखा, हरी जीवन रेखा, सुनहरी भाग्य रेखा (काम·धन)',
  'palm.guideRef.sub1': 'अपनी फोटो के साथ संदर्भ के लिए देखें',
  'palm.guideRef.sub2': 'हस्तरेखाएँ हर व्यक्ति में अलग होती हैं। चित्र सिर्फ़ आकृति का संदर्भ है।',
  'palm.guideRef.legendHeart': 'गुलाबी हृदय रेखा',
  'palm.guideRef.legendHead': 'आसमानी मस्तिष्क रेखा',
  'palm.guideRef.legendLife': 'हरी जीवन रेखा',
  'palm.guideRef.legendFate': 'सुनहरी भाग्य रेखा (काम·धन)',
  'palm.photo.subtitle':
    'हथेली की फोटो से हाथ का आकार, उँगलियों का अनुपात और अँगूठे का कोण आपके डिवाइस पर ही विश्लेषित करें; तीनों हस्तरेखाएँ आप खुद चुनते हैं।',
  'palm.photo.honest1':
    'फोटो में हाथ के 21 जोड़ पॉइंट ढूँढकर डिवाइस पर ही हाथ का प्रकार (अग्नि, पृथ्वी, वायु, जल), तर्जनी/अनामिका अनुपात और अँगूठे का कोण मापता है। तीनों हस्तरेखाएँ फोटो से अपने आप नहीं खींची जातीं, आप उन्हें खुद चुनते हैं।',
  'palm.photo.honest2':
    'हाथ का प्रकार, अनुपात और कोण केवल मार्गदर्शक हैं। फोटो कभी सर्वर पर नहीं भेजी जाती, सिर्फ़ आपके डिवाइस पर ही विश्लेषित होती है।',
  'palm.photo.summarySub': 'यह फोटो से मापी गई आपकी हथेली का आकार है। अब तीनों हस्तरेखाएँ आप खुद चुनें।',
  'palm.photo.summaryNote':
    'फोटो सिर्फ़ आपके डिवाइस पर विश्लेषित होती है और सर्वर पर नहीं भेजी जाती। तीनों हस्तरेखाएँ अगले चरण में आप खुद चुनेंगे।',
  'palm.photo.resultSub': 'फोटो से मापा हाथ का आकार',
  'palm.photo.resultNote':
    'फोटो विश्लेषण 21 पॉइंट से हाथ का आकार, अनुपात और कोण मापता है। नीचे का पाठ इन मापों और चुनी गई तीन रेखाओं को मिलाकर बना मनोरंजन है।',
  'palm.photo.continue': 'तीनों रेखाएँ खुद चुनें',
  'palm.camera.title': 'उँगलियों के सिरों से कलाई तक, फ़्रेम के अंदर',
  'palm.camera.subtitle': 'हथेली को खुला फैलाकर रोशनी वाली जगह पर सामने से फोटो लें',
}

export const enhanceVi: Record<string, string> = {
  'palm.photo.viewOrig': 'Trước',
  'palm.photo.viewAfter': 'Sau',
  'palm.photo.enhancedBadge': 'Đã chỉnh · Rõ nét',
  'palm.photo.enhancedNote': 'Tự động chỉnh đen trắng để đường chỉ tay rõ hơn · Ảnh không được lưu ở bất kỳ đâu',
  'palm.guideRef.title': 'Hình tham khảo bốn đường chính',
  'palm.guideRef.open': 'Xem lớn',
  'palm.guideRef.close': 'Thu gọn',
  'palm.guideRef.alt':
    'Hình tham khảo bốn đường chính — đường tình cảm hồng, đường trí đạo xanh da trời, đường sinh mệnh xanh lá, đường định mệnh vàng kim (công việc·tài lộc)',
  'palm.guideRef.sub1': 'Xem để tham khảo cùng với ảnh của bạn',
  'palm.guideRef.sub2': 'Chỉ tay mỗi người một khác. Hình vẽ chỉ để tham khảo dáng đường.',
  'palm.guideRef.legendHeart': 'Đường tình cảm hồng',
  'palm.guideRef.legendHead': 'Đường trí đạo xanh da trời',
  'palm.guideRef.legendLife': 'Đường sinh mệnh xanh lá',
  'palm.guideRef.legendFate': 'Đường định mệnh vàng kim (công việc·tài lộc)',
  'palm.photo.subtitle':
    'Phân tích ngay trên thiết bị hình dáng bàn tay, tỉ lệ ngón và góc ngón cái từ ảnh lòng bàn tay; ba đường chỉ tay do bạn tự chọn.',
  'palm.photo.honest1':
    'Tìm 21 điểm khớp của bàn tay trong ảnh và đo ngay trên thiết bị kiểu bàn tay (lửa, đất, khí, nước), tỉ lệ ngón trỏ/ngón áp út và góc ngón cái. Ba đường chỉ tay không được vẽ tự động mà do bạn tự chọn.',
  'palm.photo.honest2':
    'Hình dáng bàn tay, tỉ lệ và góc chỉ mang tính tham khảo. Ảnh không bao giờ gửi lên máy chủ mà chỉ được phân tích trên thiết bị.',
  'palm.photo.summarySub': 'Đây là hình dáng bàn tay đo từ ảnh. Tiếp theo hãy tự chọn ba đường chỉ tay.',
  'palm.photo.summaryNote':
    'Ảnh chỉ được phân tích trên thiết bị và không gửi lên máy chủ. Ba đường chỉ tay bạn sẽ tự chọn ở bước tiếp theo.',
  'palm.photo.resultSub': 'Hình dáng bàn tay đo từ ảnh',
  'palm.photo.resultNote':
    'Phân tích ảnh đo hình dáng bàn tay, tỉ lệ và góc từ 21 điểm. Phần chỉ tay bên dưới là nội dung giải trí kết hợp các số đo này với ba đường bạn đã chọn.',
  'palm.photo.continue': 'Tự chọn 3 đường',
  'palm.camera.title': 'Từ đầu ngón tay đến cổ tay, gọn trong khung',
  'palm.camera.subtitle': 'Mở rộng lòng bàn tay và chụp chính diện ở nơi sáng',
}

export const enhanceTh: Record<string, string> = {
  'palm.photo.viewOrig': 'ก่อน',
  'palm.photo.viewAfter': 'หลัง',
  'palm.photo.enhancedBadge': 'ปรับแล้ว · คมชัด',
  'palm.photo.enhancedNote': 'ปรับเป็นขาวดำอัตโนมัติให้เส้นฝ่ามือชัดขึ้น · รูปจะไม่ถูกบันทึกไว้ที่ไหน',
  'palm.guideRef.title': 'ภาพอ้างอิงสี่เส้นหลัก',
  'palm.guideRef.open': 'ดูขนาดใหญ่',
  'palm.guideRef.close': 'ย่อ',
  'palm.guideRef.alt':
    'ภาพอ้างอิงสี่เส้นหลักของฝ่ามือ — เส้นหัวใจสีชมพู เส้นศีรษะสีฟ้า เส้นชีวิตสีเขียว เส้นชะตาสีทอง (การงาน·การเงิน)',
  'palm.guideRef.sub1': 'ดูเป็นข้อมูลอ้างอิงคู่กับรูปของคุณ',
  'palm.guideRef.sub2': 'ลายมือของแต่ละคนไม่เหมือนกัน ภาพนี้ใช้เป็นเพียงตัวอย่างรูปร่างเท่านั้น',
  'palm.guideRef.legendHeart': 'เส้นหัวใจสีชมพู',
  'palm.guideRef.legendHead': 'เส้นศีรษะสีฟ้า',
  'palm.guideRef.legendLife': 'เส้นชีวิตสีเขียว',
  'palm.guideRef.legendFate': 'เส้นชะตาสีทอง (การงาน·การเงิน)',
  'palm.photo.subtitle':
    'วิเคราะห์รูปมือ สัดส่วนนิ้ว และมุมนิ้วโป้งในเครื่องจากรูปฝ่ามือ แล้วเลือกเส้นชีวิต เส้นหัวใจ เส้นศีรษะทั้งสามเส้นได้เอง',
  'palm.photo.honest1':
    'หาจุดข้อมือ 21 จุดในรูป แล้ววัดในเครื่องทั้งรูปร่างมือ (ไฟ ดิน ลม น้ำ) สัดส่วนนิ้วชี้/นิ้วนาง และมุมนิ้วโป้ง ส่วนเส้นทั้งสามจะไม่ลากให้อัตโนมัติจากรูป คุณเลือกเอง',
  'palm.photo.honest2': 'รูปร่างมือ สัดส่วน และมุมเป็นเพียงแนวทาง รูปจะไม่ถูกส่งไปเซิร์ฟเวอร์และวิเคราะห์ในเครื่องเท่านั้น',
  'palm.photo.summarySub': 'นี่คือรูปร่างมือที่วัดจากรูป ต่อไปเลือกเส้นชีวิต เส้นหัวใจ เส้นศีรษะทั้งสามเส้นได้เอง',
  'palm.photo.summaryNote':
    'รูปถูกวิเคราะห์ในเครื่องเท่านั้นและไม่ส่งไปเซิร์ฟเวอร์ คุณจะเลือกเส้นทั้งสามเองในขั้นตอนถัดไป',
  'palm.photo.resultSub': 'รูปร่างมือที่วัดจากรูป',
  'palm.photo.resultNote':
    'การวิเคราะห์รูปวัดรูปร่างมือ สัดส่วน และมุมจาก 21 จุด คำทำนายด้านล่างเป็นความบันเทิงที่รวมการวัดนี้กับสามเส้นที่เลือก',
  'palm.photo.continue': 'เลือก 3 เส้นเอง',
  'palm.camera.title': 'จากปลายนิ้วถึงข้อมือ ให้อยู่ในกรอบ',
  'palm.camera.subtitle': 'แบมือให้กว้างและถ่ายตรงหน้าในที่สว่าง',
}

export const enhanceId: Record<string, string> = {
  'palm.photo.viewOrig': 'Sebelum',
  'palm.photo.viewAfter': 'Sesudah',
  'palm.photo.enhancedBadge': 'Dikoreksi · Tajam',
  'palm.photo.enhancedNote':
    'Diperbaiki otomatis jadi hitam putih agar garis telapak lebih jelas · Foto tidak disimpan di mana pun',
  'palm.guideRef.title': 'Gambar acuan empat garis utama',
  'palm.guideRef.open': 'Lihat besar',
  'palm.guideRef.close': 'Tutup',
  'palm.guideRef.alt':
    'Gambar acuan empat garis utama telapak — garis hati merah muda, garis kepala biru langit, garis kehidupan hijau, garis takdir emas (karier·rejeki)',
  'palm.guideRef.sub1': 'Lihat sebagai acuan bersama fotomu',
  'palm.guideRef.sub2': 'Garis telapak tangan berbeda tiap orang. Gambar ini hanya acuan bentuk.',
  'palm.guideRef.legendHeart': 'Garis hati merah muda',
  'palm.guideRef.legendHead': 'Garis kepala biru langit',
  'palm.guideRef.legendLife': 'Garis kehidupan hijau',
  'palm.guideRef.legendFate': 'Garis takdir emas (karier·rejeki)',
  'palm.photo.subtitle':
    'Analisis tipe tangan, rasio jari, dan sudut ibu jari langsung di perangkat dari foto telapak; tiga garis telapak tangan kamu pilih sendiri.',
  'palm.photo.honest1':
    'Menemukan 21 titik sendi tangan di foto lalu mengukur di perangkat: tipe tangan (api, bumi, udara, air), rasio telunjuk/jari manis, dan sudut ibu jari. Tiga garis telapak tangan tidak digambar otomatis — kamu yang memilihnya.',
  'palm.photo.honest2':
    'Tipe tangan, rasio, dan sudut hanya panduan. Fotomu tidak pernah dikirim ke server — hanya dianalisis di perangkatmu.',
  'palm.photo.summarySub': 'Ini bentuk tangan yang diukur dari foto. Selanjutnya pilih sendiri tiga garis telapak tangan.',
  'palm.photo.summaryNote':
    'Foto hanya dianalisis di perangkatmu dan tidak dikirim ke server. Tiga garis telapak tangan akan kamu pilih pada langkah berikutnya.',
  'palm.photo.resultSub': 'Bentuk tangan yang diukur dari foto',
  'palm.photo.resultNote':
    'Analisis foto mengukur bentuk tangan, rasio, dan sudut dari 21 titik. Bacaan di bawah adalah hiburan yang menggabungkan pengukuran ini dengan tiga garis pilihanmu.',
  'palm.photo.continue': 'Pilih sendiri 3 garis',
  'palm.camera.title': 'Dari ujung jari hingga pergelangan, di dalam bingkai',
  'palm.camera.subtitle': 'Bentangkan telapak tangan dan foto menghadap depan di tempat terang',
}

export const enhanceTl: Record<string, string> = {
  'palm.photo.viewOrig': 'Bago',
  'palm.photo.viewAfter': 'Pagkatapos',
  'palm.photo.enhancedBadge': 'Naitama · Malinaw',
  'palm.photo.enhancedNote':
    'Awtomatikong inayos sa itim at puti para mas malinaw ang mga linya · Hindi naka-save ang litrato kahit saan',
  'palm.guideRef.title': 'Sanggunian ng apat na pangunahing linya',
  'palm.guideRef.open': 'Palakihin',
  'palm.guideRef.close': 'Itupi',
  'palm.guideRef.alt':
    'Sanggunian ng apat na pangunahing linya ng palad — linya ng puso na rosas, linya ng ulo na asul, linya ng buhay na berde, linya ng kapalaran na ginto (trabaho·kayamanan)',
  'palm.guideRef.sub1': 'Tingnan bilang sanggunian kasama ng iyong litrato',
  'palm.guideRef.sub2': 'Magkakaiba ang linya ng palad ng bawat tao. Gabay lang sa hugis ang larawan.',
  'palm.guideRef.legendHeart': 'Rosas na linya ng puso',
  'palm.guideRef.legendHead': 'Asul na linya ng ulo',
  'palm.guideRef.legendLife': 'Berdeng linya ng buhay',
  'palm.guideRef.legendFate': 'Gintong linya ng kapalaran (trabaho·kayamanan)',
  'palm.photo.subtitle':
    'Suriin sa device mismo ang hugis ng kamay, proporsyon ng mga daliri, at anggulo ng hinlalaki mula sa litrato ng palad; ikaw mismo ang pumipili ng tatlong linya ng palad.',
  'palm.photo.honest1':
    'Hinahanap ang 21 joint point ng kamay sa litrato at sinusukat sa device ang hugis ng kamay (apoy, lupa, hangin, tubig), proporsyon ng hintuturo/palasingsing, at anggulo ng hinlalaki. Hindi awtomatikong iginuguhit ang tatlong linya ng palad — ikaw ang pumipili sa mga ito.',
  'palm.photo.honest2':
    'Ang hugis ng kamay, proporsyon, at anggulo ay gabay lamang. Hindi kailanman ipinapadala ang litrato sa server — sa device mo lang ito sinusuri.',
  'palm.photo.summarySub':
    'Ito ang hugis ng kamay na sinukat mula sa litrato. Susunod, ikaw mismo ang pumili ng tatlong linya ng palad.',
  'palm.photo.summaryNote':
    'Sa device mo lang sinusuri ang litrato at hindi ito ipinapadala sa server. Ikaw ang pipili ng tatlong linya ng palad sa susunod na hakbang.',
  'palm.photo.resultSub': 'Hugis ng kamay na sinukat mula sa litrato',
  'palm.photo.resultNote':
    'Sinusukat ng pagsusuri ng litrato ang hugis ng kamay, proporsyon, at anggulo mula sa 21 point. Ang hula sa ibaba ay entertainment na pinagsasama ang mga sukat na ito at ang tatlong linyang pinili mo.',
  'palm.photo.continue': 'Ako ang pipili ng 3 linya',
  'palm.camera.title': 'Mula dulo ng mga daliri hanggang pulso, sa loob ng frame',
  'palm.camera.subtitle': 'Buksan nang husto ang palad at kuhanan nang nakaharap sa maliwanag na lugar',
}

export const enhanceTr: Record<string, string> = {
  'palm.photo.viewOrig': 'Önce',
  'palm.photo.viewAfter': 'Sonra',
  'palm.photo.enhancedBadge': 'Düzeltildi · Net',
  'palm.photo.enhancedNote':
    'Avuç çizgileri daha net görünsün diye otomatik siyah beyaz düzeltildi · Fotoğrafın hiçbir yerde saklanmaz',
  'palm.guideRef.title': 'Dört ana çizgi örneği',
  'palm.guideRef.open': 'Büyük gör',
  'palm.guideRef.close': 'Kapat',
  'palm.guideRef.alt':
    'Avuçta dört ana çizgi örneği — pembe kalp çizgisi, gök mavisi akıl çizgisi, yeşil hayat çizgisi, altın kader çizgisi (iş·servet)',
  'palm.guideRef.sub1': 'Fotoğrafınla birlikte örnek olarak bakabilirsin',
  'palm.guideRef.sub2': 'Avuç çizgileri kişiden kişiye değişir. Çizim yalnızca şekil örneğidir.',
  'palm.guideRef.legendHeart': 'Pembe kalp çizgisi',
  'palm.guideRef.legendHead': 'Gök mavisi akıl çizgisi',
  'palm.guideRef.legendLife': 'Yeşil hayat çizgisi',
  'palm.guideRef.legendFate': 'Altın kader çizgisi (iş·servet)',
  'palm.photo.subtitle':
    'Avuç fotoğrafından el tipini, parmak oranlarını ve başparmak açısını cihazında analiz et; üç el çizgisini kendin seçersin.',
  'palm.photo.honest1':
    'Fotoğrafta 21 el eklem noktası bulur; cihazda el tipini (ateş, toprak, hava, su), işaret/yüzük parmağı oranını ve başparmak açısını ölçer. Üç el çizgisi fotoğraftan otomatik çizilmez — onları kendin seçersin.',
  'palm.photo.honest2':
    'El tipi, oranlar ve açı yalnızca yol göstericidir. Fotoğrafın sunucuya gönderilmez; yalnızca cihazında analiz edilir.',
  'palm.photo.summarySub': 'Fotoğraftan ölçülen el şeklin bu. Şimdi üç el çizgisini kendin seç.',
  'palm.photo.summaryNote':
    'Fotoğraf yalnızca cihazında analiz edilir, sunucuya gönderilmez. Üç el çizgisini bir sonraki adımda kendin seçeceksin.',
  'palm.photo.resultSub': 'Fotoğraftan ölçülen el şekli',
  'palm.photo.resultNote':
    'Fotoğraf analizi 21 noktadan el şeklini, oranları ve açıyı ölçer. Aşağıdaki yorum bu ölçümlerle seçtiğin üç çizgiyi birleştiren eğlence içeriğidir.',
  'palm.photo.continue': '3 çizgiyi kendim seçeyim',
  'palm.camera.title': 'Parmak uçlarından bileğe kadar çerçevenin içinde',
  'palm.camera.subtitle': 'Avucunu iyice aç ve aydınlık bir yerde tam karşıdan çek',
}

export const enhanceAr: Record<string, string> = {
  'palm.photo.viewOrig': 'قبل',
  'palm.photo.viewAfter': 'بعد',
  'palm.photo.enhancedBadge': 'معدّلة · واضحة',
  'palm.photo.enhancedNote': 'تمت المعالجة التلقائية بالأبيض والأسود لإبراز خطوط الكف · صورتك لا تُحفظ في أي مكان',
  'palm.guideRef.title': 'رسم مرجعي للخطوط الأربعة',
  'palm.guideRef.open': 'عرض أكبر',
  'palm.guideRef.close': 'طي',
  'palm.guideRef.alt':
    'رسم مرجعي للخطوط الأربعة في الكف — خط القلب الوردي، خط الرأس السماوي، خط الحياة الأخضر، خط القدر الذهبي (العمل·الرزق)',
  'palm.guideRef.sub1': 'انظر إليه كمرجع مع صورتك',
  'palm.guideRef.sub2': 'خطوط الكف تختلف من شخص لآخر. الرسم للاسترشاد بالشكل فقط.',
  'palm.guideRef.legendHeart': 'خط القلب الوردي',
  'palm.guideRef.legendHead': 'خط الرأس السماوي',
  'palm.guideRef.legendLife': 'خط الحياة الأخضر',
  'palm.guideRef.legendFate': 'خط القدر الذهبي (العمل·الرزق)',
  'palm.photo.subtitle':
    'حلّل على جهازك شكل اليد ونِسب الأصابع وزاوية الإبهام من صورة الكف، وأنت من تختار خطوط الكف الثلاثة بنفسك.',
  'palm.photo.honest1':
    'يجد 21 نقطة مفصلية لليد في الصورة ويقيس على الجهاز شكل اليد (نار، تراب، هواء، ماء) ونسبة السبابة/البنصر وزاوية الإبهام. خطوط الكف الثلاثة لا تُرسم تلقائيًا بل تختارها بنفسك.',
  'palm.photo.honest2':
    'شكل اليد والنِّسب والزاوية للاسترشاد فقط. صورتك لا تُرسل إلى الخادم أبدًا، بل تُحلَّل على جهازك فقط.',
  'palm.photo.summarySub': 'هذا شكل يدك المقيس من الصورة. الآن اختر خطوط الكف الثلاثة بنفسك.',
  'palm.photo.summaryNote':
    'تُحلَّل الصورة على جهازك فقط ولا تُرسل إلى الخادم. ستختار خطوط الكف الثلاثة بنفسك في الخطوة التالية.',
  'palm.photo.resultSub': 'شكل اليد المقيس من الصورة',
  'palm.photo.resultNote':
    'يقيس تحليل الصورة شكل اليد والنِّسب والزاوية من 21 نقطة. القراءة أدناه محتوى ترفيهي يجمع هذه القياسات مع الخطوط الثلاثة التي اخترتها.',
  'palm.photo.continue': 'أختار الخطوط الثلاثة بنفسي',
  'palm.camera.title': 'من أطراف الأصابع إلى الرسغ داخل الإطار',
  'palm.camera.subtitle': 'افرد راحة يدك جيدًا وصوّرها من الأمام في مكان مضيء',
}

export const enhanceBn: Record<string, string> = {
  'palm.photo.viewOrig': 'আগে',
  'palm.photo.viewAfter': 'পরে',
  'palm.photo.enhancedBadge': 'সংশোধিত · স্পষ্ট',
  'palm.photo.enhancedNote': 'হস্তরেখা স্পষ্ট দেখাতে সাদা-কালোয় স্বয়ংক্রিয়ভাবে সংশোধিত · ছবি কোথাও সংরক্ষিত হয় না',
  'palm.guideRef.title': 'চার প্রধান রেখার ছবি',
  'palm.guideRef.open': 'বড় করে দেখুন',
  'palm.guideRef.close': 'গুটিয়ে নিন',
  'palm.guideRef.alt':
    'হস্তরেখার চার প্রধান রেখার ছবি — গোলাপি হৃদয়রেখা, আকাশি মস্তিষ্করেখা, সবুজ জীবনরেখা, সোনালি ভাগ্যরেখা (কাজ·সম্পদ)',
  'palm.guideRef.sub1': 'নিজের ছবির সঙ্গে রেফারেন্স হিসেবে দেখুন',
  'palm.guideRef.sub2': 'হস্তরেখা প্রত্যেক মানুষের আলাদা। ছবিটি কেবল আকারের রেফারেন্স।',
  'palm.guideRef.legendHeart': 'গোলাপি হৃদয়রেখা',
  'palm.guideRef.legendHead': 'আকাশি মস্তিষ্করেখা',
  'palm.guideRef.legendLife': 'সবুজ জীবনরেখা',
  'palm.guideRef.legendFate': 'সোনালি ভাগ্যরেখা (কাজ·সম্পদ)',
  'palm.photo.subtitle':
    'হাতের তালুর ছবি থেকে হাতের ধরন, আঙুলের অনুপাত ও বুড়ো আঙুলের কোণ আপনার ডিভাইসেই বিশ্লেষণ করুন; তিনটি হস্তরেখা আপনি নিজে বেছে নেবেন।',
  'palm.photo.honest1':
    'ছবিতে হাতের ২১টি জোড়ার বিন্দু খুঁজে ডিভাইসেই মাপে হাতের ধরন (আগুন, মাটি, বাতাস, জল), তর্জনী/অনামিকার অনুপাত ও বুড়ো আঙুলের কোণ। তিনটি হস্তরেখা ছবি থেকে নিজে থেকে আঁকা হয় না, আপনি নিজে বেছে নেন।',
  'palm.photo.honest2':
    'হাতের ধরন, অনুপাত ও কোণ কেবল নির্দেশনার জন্য। ছবি কখনো সার্ভারে যায় না, শুধু আপনার ডিভাইসেই বিশ্লেষণ হয়।',
  'palm.photo.summarySub': 'এটি ছবি থেকে মাপা আপনার হাতের আকার। এরপর তিনটি হস্তরেখা আপনি নিজে বেছে নিন।',
  'palm.photo.summaryNote':
    'ছবি শুধু আপনার ডিভাইসেই বিশ্লেষণ হয়, সার্ভারে যায় না। তিনটি হস্তরেখা পরের ধাপে আপনি নিজে বেছে নেবেন।',
  'palm.photo.resultSub': 'ছবি থেকে মাপা হাতের আকার',
  'palm.photo.resultNote':
    'ছবি বিশ্লেষণ ২১টি বিন্দু থেকে হাতের আকার, অনুপাত ও কোণ মাপে। নিচের পাঠ সেই মাপ ও বেছে নেওয়া তিনটি রেখা মেলানো বিনোদন।',
  'palm.photo.continue': '৩টি রেখা নিজে বেছে নিন',
  'palm.camera.title': 'আঙুলের ডগা থেকে কবজি পর্যন্ত ফ্রেমের ভেতরে',
  'palm.camera.subtitle': 'হাতের তালু পুরো খুলে উজ্জ্বল জায়গায় সোজা সামনে থেকে ছবি তুলুন',
}

export const enhanceRu: Record<string, string> = {
  'palm.photo.viewOrig': 'До',
  'palm.photo.viewAfter': 'После',
  'palm.photo.enhancedBadge': 'Коррекция · Чётко',
  'palm.photo.enhancedNote': 'Автоматическая ч/б коррекция для чётких линий ладони · Фото нигде не сохраняется',
  'palm.guideRef.title': 'Пример четырёх основных линий',
  'palm.guideRef.open': 'Увеличить',
  'palm.guideRef.close': 'Свернуть',
  'palm.guideRef.alt':
    'Пример четырёх основных линий ладони — розовая линия сердца, небесно-голубая линия головы, зелёная линия жизни, золотая линия судьбы (работа и деньги)',
  'palm.guideRef.sub1': 'Смотри как пример вместе со своим фото',
  'palm.guideRef.sub2': 'Линии ладони у всех разные. Рисунок — только пример формы.',
  'palm.guideRef.legendHeart': 'Розовая линия сердца',
  'palm.guideRef.legendHead': 'Небесно-голубая линия головы',
  'palm.guideRef.legendLife': 'Зелёная линия жизни',
  'palm.guideRef.legendFate': 'Золотая линия судьбы (работа и деньги)',
  'palm.photo.subtitle':
    'Определи на устройстве тип ладони, пропорции пальцев и угол большого пальца по фото ладони — три линии руки выберешь сам.',
  'palm.photo.honest1':
    'Находит 21 точку суставов руки на фото и измеряет на устройстве тип ладони (огонь, земля, воздух, вода), пропорцию указательного и безымянного пальцев и угол большого пальца. Три линии руки не рисуются автоматически — ты выбираешь их сам.',
  'palm.photo.honest2':
    'Тип ладони, пропорции и угол — ориентировочные. Фото никогда не отправляется на сервер, анализ идёт только на устройстве.',
  'palm.photo.summarySub': 'Это форма ладони, измеренная по фото. Теперь сам выбери три линии руки.',
  'palm.photo.summaryNote':
    'Фото анализируется только на устройстве и не отправляется на сервер. Три линии руки ты выберешь на следующем шаге.',
  'palm.photo.resultSub': 'Форма ладони, измеренная по фото',
  'palm.photo.resultNote':
    'Анализ измеряет форму ладони, пропорции и угол по 21 точке. Чтение ниже — развлечение, объединяющее эти измерения с выбранными тремя линиями.',
  'palm.photo.continue': 'Выбрать 3 линии самому',
  'palm.camera.title': 'От кончиков пальцев до запястья, внутри рамки',
  'palm.camera.subtitle': 'Раскрой ладонь и сфотографируй анфас при хорошем свете',
}
