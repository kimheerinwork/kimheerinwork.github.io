/* 프로젝트 순서가 사이트 표시 순서입니다. 새 작업은 배열 맨 위에 추가하세요. */
/*
새 프로젝트 추가 방법
1. images/project06 같은 새 폴더를 만듭니다.
2. cover.jpg와 상세 이미지(01.jpg, 02.jpg...)를 넣습니다.
3. group은 공모전작이면 "contest", 개인작이면 "personal"로 적습니다.
3-1. 아래 프로젝트 객체 하나를 복사해 내용과 이미지 경로를 바꿉니다.
4. canvas의 x, y는 작품 위치, size는 hero/wide/large/medium/portrait 중 하나,
   rotation은 기울기입니다. 인트로·캔버스·아카이브·상세페이지가 자동 생성됩니다.
*/
window.PORTFOLIO_PROJECTS = [
  {
    id: "ybm-booster",
    group: "personal",
    title: "YBM BOOSTER — 정답은 부스터에 있다",
    short: "YBM BOOSTER",
    year: "2026",
    date: "2026.12",
    category: "AI Commercial Film",
    tools: ["ChatGPT", "Higgsfield Seedance 2.5", "Adobe Premiere Pro"],
    cover: "images/ybm-booster/cover.jpg?v=2",
    thumb: "images/thumbs/ybm-booster.webp?v=2",
    coverAlt: "칠판 위 로켓과 달, ‘빈칸을 채우고, 다음 궤도로.’ 문구와 BOOSTER 교재, 우주복을 입은 학생 — YBM BOOSTER AI 광고 영상",
    images: [],
    video: null,
    youtube: "4DIJ5LapmAk",
    description: "YBM의 영어 교재 BOOSTER를 주제로 제작한 AI 광고 영상입니다.",
    sections: [
      { heading: "OVERVIEW", text: "YBM의 영어 교재 BOOSTER를 주제로 제작한 AI 광고 영상입니다.\n\n영어 문제의 빈칸과 우주선의 비행 경로를 연결하여, 정답을 찾아가는 학생의 과정을 우주 탐사에 비유했습니다." },
      { heading: "CONCEPT", text: "영어 지문 속 빈칸을 마주했을 때 느끼는 막막함에서 출발했습니다.\n\n달을 향해 나아가던 우주선의 비행 경로에 나타난 빈칸은 학생이 문제를 풀며 마주하는 어려움을 상징합니다.\n\n우주선의 비행을 돕는 추진 장치인 부스터(Booster)의 의미를 교재명과 연결하여, 학생이 스스로 정답을 찾고 목표를 향해 나아갈 수 있도록 돕는 교재의 역할을 시각화했습니다.\n\n우주와 교실을 오가는 장면 전환과 경쾌한 클래식 음악을 통해 문제를 해결하는 순간의 긴장감과 성취감을 유쾌하게 표현했습니다." },
      { heading: "BRAND MESSAGE", quote: "정답은 부스터에 있다.", text: "막막했던 빈칸을 채우고 다음 단계로 나아갈 수 있도록 돕는 BOOSTER의 역할을 함축적으로 담았습니다." }
    ],
    credits: [
      ["A Film by", "Kim Heerin"],
      ["Creative Direction", "Kim Heerin"],
      ["Visual Direction", "Kim Heerin"],
      ["Editing", "Kim Heerin"],
      ["Music", "Gioachino Rossini — William Tell Overture (Military Band Ver.)"],
      ["Image Generation", "ChatGPT"],
      ["Video Generation", "Higgsfield Seedance 2.5"]
    ],
    copyright: "© 2026 KIM HEERIN"
  },
  {
    id: "cherry-picker",
    group: "contest",
    title: "CHERRY PICKER — 체리피커",
    short: "CHERRY PICKER",
    year: "2026",
    date: "2026.11",
    award: "한국영상학회 학생 공모전 2026 최우수상",
    category: "AI Short Film",
    tools: ["ChatGPT", "Higgsfield Seedance 2.5", "Adobe Premiere Pro"],
    cover: "images/cherry-picker/cover.jpg?v=2",
    thumb: "images/thumbs/cherry-picker.webp?v=2",
    coverAlt: "체리 모양 머리핀을 꽂고 하늘을 올려다보는 어린 자윤 — 판타지 단편 영화 CHERRY PICKER",
    images: [],
    video: null,
    youtube: "5f7u08dhbyA",
    description: "삶에서 좋은 순간만을 선택하고 싶은 인간의 욕망을 체리라는 소재를 통해 풀어낸 판타지 단편 영화입니다.",
    sections: [
      { heading: "OVERVIEW", text: "삶에서 좋은 순간만을 선택하고 싶은 인간의 욕망을 체리라는 소재를 통해 풀어낸 판타지 단편 영화입니다.\n\n어린 시절 문방구에서 사탕을 고르던 자윤의 모습에서 출발하여, 원하는 것만을 선택할 수 있는 가상의 공간에서 벌어지는 이야기를 담았습니다." },
      { heading: "CONCEPT", text: "자신에게 유리하거나 좋은 것만을 골라 취하는 사람을 뜻하는 ‘Cherry Picker’에서 영감을 얻었습니다.\n\n아무것도 존재하지 않는 하얀 공간은 자윤의 욕망이 자유롭게 실현되는 내면의 세계를 상징합니다. 꽃과 우산, 카페 등 자윤이 선택하는 대상들은 일상에서 마주하는 작고 달콤한 행복을 의미합니다.\n\n선택을 거듭할수록 점차 거대해지고 끝내 썩어가는 체리를 통해, 행복한 순간만을 소유하려는 욕망이 오히려 그 행복을 변질시키는 과정을 시각화했습니다.\n\n현실과 비현실을 넘나드는 장면 전환과 초현실적인 오브제의 크기 변화를 통해 동화적인 분위기 속에 내재된 불안감을 표현했습니다." },
      { heading: "MESSAGE", quote: "달콤한 순간만을 골라낸 삶은\n과연 행복할 수 있을까?", text: "기쁨과 슬픔, 만족과 결핍이 공존하기에 우리가 느끼는 행복이 더욱 특별해질 수 있다는 이야기를 전하고자 했습니다." }
    ],
    credits: [
      ["A Film by", "Kim Heerin"],
      ["Creative Direction", "Kim Heerin"],
      ["Story & Screenplay", "Kim Heerin"],
      ["Visual Direction", "Kim Heerin"],
      ["Editing", "Kim Heerin"],
      ["Image Generation", "ChatGPT"],
      ["Video Generation", "Higgsfield Seedance 2.5"]
    ],
    copyright: "© 2026 KIM HEERIN"
  },
  {
    id: "kkumteo",
    group: "contest",
    title: "꿈터",
    subtitle: "Dream Yard",
    year: "2025",
    date: "2025.07.21",
    award: "제34회 대전디자인어워드 입상",
    tools: ["Midjourney", "Adobe Illustrator"],
    category: "Midjourney / Adobe Illustrator",
    cover: "images/project01/cover.jpg",
    thumb: "images/thumbs/kkumteo.webp",
    coverPosition: "top",
    coverAlt: "꿈터 프로젝트 포스터 — 대전의 미래형 복합 문화 랜드마크",
    canvas: { x: 520, y: 420, size: "hero", rotation: -1.5 },
    images: ["images/project01/01.jpg?v=2"],
    detailFullBleed: true,
    descriptionKo: "대전을 대표하는 관광지와 도시의 상징성을 새롭게 제안한 가상 도시 랜드마크 프로젝트입니다. 과거 꿈돌이랜드의 장소성과 ‘꿈돌이’라는 지역 상징을 현대적으로 재해석해, 대형 전망대를 중심으로 놀이시설·상업시설·휴식공간·드론 서비스가 결합된 복합 문화공간 ‘꿈터’를 기획했습니다.\n\n관광 활성화와 대전만의 지역 브랜딩을 함께 고려했으며, 미래적인 공간과 친근한 캐릭터 이미지를 결합해 방문 자체가 하나의 경험이 되는 랜드마크를 표현했습니다. Midjourney를 활용해 공간과 비주얼 콘셉트를 시각화했으며, Adobe Illustrator를 통해 전체 그래픽 구성과 레이아웃을 완성했습니다.\n\n본 프로젝트는 제34회 대전디자인어워드에서 입상했습니다.",
    descriptionEn: "Dream Yard is a conceptual urban landmark project created to propose a new tourism destination and visual identity for Daejeon. Inspired by the former Dreamland site and the city’s symbolic character, Kkumdori, the project reimagines the area as a futuristic mixed-use destination combining an observation deck, entertainment facilities, commercial spaces, relaxation areas, and drone-based services.\n\nMidjourney was used to visualize the spatial and visual concepts, while Adobe Illustrator was used to develop the overall graphic composition and presentation layout.\n\nThe project received an Award at the 34th Daejeon Design Award.",
    description: "A conceptual urban landmark project proposing a new tourism destination and visual identity for Daejeon.",
    video: null
  },
  {
    id: "hong-berry",
    short: "홍베리",
    group: "contest",
    title: "‘딸기요정’ 홍베리",
    subtitle: "Hong Berry — Strawberry Fairy Character Design",
    year: "2025",
    date: "2025.12.07",
    participation: "홍성 특산물 캐릭터 공모전 참가작",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Nano Banana Pro"],
    category: "Character Branding / Visual Identity",
    cover: "images/project02/cover.jpg?v=2",
    thumb: "images/thumbs/hong-berry.webp",
    coverAlt: "딸기요정 홍베리 캐릭터 대표 이미지",
    canvas: { x: 1760, y: 330, size: "medium", rotation: 2 },
    images: ["images/project02/01.jpg?v=2"],
    detailWidth: "70%",
    descriptionKo: "‘딸기요정’ 홍베리는 홍성의 특산물을 친근하고 기억하기 쉬운 캐릭터로 표현하기 위해 제작한 캐릭터 브랜딩 프로젝트입니다. 딸기를 모티브로 한 둥근 실루엣과 잎사귀, 작은 날개, 딸기 지팡이를 조합해 밝고 사랑스러운 인상의 캐릭터 홍베리를 디자인했습니다.\n\n기본 캐릭터를 중심으로 정면·측면·후면 턴어라운드와 다양한 표정 및 응용 동작을 제작해 캐릭터의 성격과 활용 범위를 확장했습니다. 또한 쇼핑백, 스티커, 패키지, 의류, 테이프, 그립톡 등 다양한 굿즈에 적용해 지역 특산물 캐릭터가 실제 브랜딩과 홍보 콘텐츠로 확장될 수 있는 가능성을 시각화했습니다.\n\n캐릭터와 그래픽 요소는 Adobe Illustrator를 중심으로 제작했으며, 이미지 보정과 합성 및 최종 시각화에는 Adobe Photoshop을 활용했습니다. 굿즈와 다양한 제품에 캐릭터가 적용된 모습을 구현하는 과정에는 Nano Banana Pro를 사용했습니다. 본 작품은 홍성 특산물 캐릭터 공모전 참가작으로 제작되었습니다.",
    descriptionEn: "‘Strawberry Fairy’ Hong Berry is a character branding project created for a Hongseong local specialty character competition. Inspired by the form and imagery of a strawberry, the character features a rounded silhouette, leafy details, small wings, and a strawberry wand to create a cheerful and approachable identity.\n\nThe project includes a full character turnaround, a range of facial expressions and poses, and various merchandise applications that expand Hong Berry into a broader visual system. The character was applied to shopping bags, stickers, packaging, apparel, tape, and grip accessories to explore its potential as a recognizable character for local branding and promotional use.\n\nAdobe Illustrator was used for the main character and graphic design, Adobe Photoshop for image editing, compositing, and final visual refinement, and Nano Banana Pro for visualizing the character across different product and merchandise applications. This project was created as an entry for the Hongseong Local Specialty Character Competition.",
    description: "A strawberry-inspired character branding project developed across character design, expressions, poses and merchandise applications.",
    video: null
  },
  {
    id: "coyseio-ai-fashion-film",
    short: "COYSEIO 필름",
    group: "personal",
    title: "COYSEIO 재해석 필름",
    subtitle: "COYSEIO Reinterpretation — AI Fashion Concept Film",
    year: "2026",
    date: "2026.7.12",
    tools: ["GPT 2.0", "Kling AI"],
    bgm: "REMEDIOS — Paradise",
    category: "AI Fashion Film / Concept Direction",
    cover: "images/project03/cover.jpg?v=2",
    thumb: "images/thumbs/coyseio-ai-fashion-film.webp",
    coverAlt: "숲속 소녀와 오두막을 담은 COYSEIO AI 패션 콘셉트 필름 썸네일",
    canvas: { x: 2850, y: 620, size: "wide", rotation: -1 },
    images: [],
    descriptionKo: "COYSEIO의 2026 S/S 컬렉션을 재해석한 AI 패션 콘셉트 필름입니다. 기존 코이세이오가 보여주던 일본 학생 교복을 연상시키는 단정하고 소녀적인 이미지에서 출발해, 이번 시즌에 두드러진 숲속 소녀 같은 자연스럽고 몽환적인 분위기를 하나의 짧은 서사로 연결했습니다.\n\n영상은 일본 학생을 연상시키는 한 소녀가 숲속을 걷다가 작은 개미를 발견하는 장면에서 시작됩니다. 소녀는 개미를 따라 숲속 깊이 들어가고, 길 끝에서 작은 열쇠를 발견합니다. 열쇠를 주운 소녀가 숲속 오두막에 도착해 문을 열면, 그 안에서 COYSEIO의 2026 S/S 시즌 의상들을 마주하게 됩니다.\n\n기존 브랜드의 소녀적인 정체성에서 새로운 시즌의 자연적이고 동화적인 무드로 변화하는 과정을 ‘익숙한 학생의 이미지가 숲속 소녀의 세계로 이동하는 이야기’로 시각화했습니다. 패션 컬렉션의 분위기를 단순히 보여주는 데 그치지 않고, 브랜드 이미지의 변화를 판타지적인 스토리텔링으로 연결하는 데 중점을 두었습니다.\n\n장면의 콘셉트 기획과 이미지 제작에는 GPT 2.0을 활용했으며, 캐릭터의 움직임과 숲속 공간, 개미를 따라가는 장면과 오두막으로 이어지는 시네마틱 영상 구현에는 Kling AI를 사용했습니다. 배경음악으로는 REMEDIOS의 ‘Paradise’를 사용해 숲속을 탐험하는 소녀의 몽환적이고 서정적인 분위기를 더했습니다.",
    descriptionEn: "This project is an AI fashion concept film reinterpreting COYSEIO’s 2026 S/S Collection. It begins with the brand’s familiar youthful aesthetic, reminiscent of Japanese school uniforms, and gradually transitions into the softer, dreamlike, forest-inspired mood of the new season.\n\nThe film follows a schoolgirl-like character who discovers a small ant while walking through the woods. She follows it deeper into the forest and finds a mysterious key at the end of the trail. After picking it up, she arrives at a secluded cabin, where she discovers the garments from COYSEIO’s 2026 S/S Collection.\n\nThe project visualizes the transition from COYSEIO’s established girlish identity to the more natural and fairy-tale-like atmosphere of the new collection. Rather than simply presenting the garments, the film uses a short fantasy narrative to connect fashion, seasonal identity, and cinematic storytelling.\n\nGPT 2.0 was used for concept development and visual generation, while Kling AI was used to create character movement, forest environments, and cinematic sequences. “Paradise” by REMEDIOS was used as the background music to reinforce the film’s dreamy and lyrical atmosphere.",
    description: "An AI fashion concept film reinterpreting COYSEIO’s 2026 S/S Collection through a short fantasy narrative.",
    video: "videos/project03-480.m4v"
  },
  {
    id: "japanese-food-calendar",
    group: "personal",
    title: "2026 캘린더",
    subtitle: "Japanese Food-Themed Calendar Design",
    year: "2025",
    date: "2025.12.04",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Nano Banana Pro"],
    category: "Calendar Design / Graphic Design / Editorial",
    cover: "images/project04/cover.jpg?v=1",
    thumb: "images/thumbs/japanese-food-calendar.webp",
    coverAlt: "파스텔 색감과 식기 그래픽으로 구성한 2026 일본어 음식 테마 캘린더 표지",
    canvas: { x: 1180, y: 1660, size: "portrait", rotation: 1.2 },
    images: [
      "images/project04/calendar-full.jpg",
      "images/project04/01.jpg",
      "images/project04/02.jpg",
      "images/project04/03.jpg",
      "images/project04/04.jpg"
    ],
    detailWidth: "70%",
    descriptionKo: "달마다 어울리는 음식을 테마로 구성한 일본어 캘린더 디자인 프로젝트입니다. 한 해를 단순히 지나가는 시간이 아니라, 매달의 분위기와 계절감을 ‘먹어간다’는 개념으로 풀어내고자 했습니다. 이에 따라 각 달과 어울리는 음식을 선정해 월별 이미지를 구성하고, 음식이 주는 친근함과 계절의 감각이 함께 느껴지도록 시각화했습니다.\n\n전체 디자인은 일본어 달력을 기반으로 구성했으며, 숫자와 월별 정보가 잘 보이도록 정리하면서도 각 달의 음식 이미지가 하나의 테마로 자연스럽게 이어지도록 설계했습니다. 별, 스푼, 포크 등의 그래픽 요소와 부드럽고 포근한 색감을 활용해 아기자기하면서도 몽글한 분위기를 더했습니다.\n\n그래픽 구성과 캘린더 레이아웃은 Adobe Illustrator를 중심으로 제작했으며, 이미지 보정과 질감 표현, 색감 정리에는 Adobe Photoshop을 활용했습니다. 음식 이미지 및 일부 시각 요소를 구현하고 확장하는 과정에는 Nano Banana Pro를 사용했습니다.\n\n이 작품은 한 해를 음식과 함께 기억하고, 매달의 시간을 하나씩 맛보며 먹어간다는 개념을 중심으로 기획한 캘린더 디자인입니다.",
    descriptionEn: "This project is a Japanese calendar design themed around foods that match each month of the year. Rather than presenting time as something that simply passes, the concept reinterprets the year as something to be “eaten through,” connecting each month with a food that reflects its seasonal mood and atmosphere.\n\nThe calendar was designed in Japanese, balancing readability and structure while allowing each monthly food image to form a cohesive visual theme. Graphic elements such as stars, spoons, and forks, along with soft and dreamy colors, were used to create a playful and warm visual identity.\n\nAdobe Illustrator was used for the main graphic composition and calendar layout, while Adobe Photoshop was used for image editing, texture, and color refinement. Nano Banana Pro was used to generate and develop selected food imagery and visual elements.\n\nAt its core, the project explores the idea of remembering a year through food and experiencing each month as something to be gradually consumed, turning the passage of time into a more sensory and imaginative experience.",
    description: "A Japanese calendar design that connects each month with seasonal food through a soft and playful visual system.",
    video: null
  },
  {
    id: "selfish-symbiosis",
    group: "personal",
    title: "이기적공생",
    subtitle: "Selfish Symbiosis",
    year: "2022",
    date: "2022.11.23",
    tools: ["Procreate", "Handmade / Manual Work"],
    category: "Fashion Design / Concept Development / Handmade",
    cover: "images/project05/cover.jpg?v=1",
    thumb: "images/thumbs/selfish-symbiosis.webp",
    coverAlt: "Selfish Symbiosis 패션 디자인 화보",
    canvas: { x: 2540, y: 1770, size: "large", rotation: -2 },
    images: ["images/project05/01.jpg"],
    descriptionKo: "본 작품은 ‘이기적 공생’이라는 주제를 통해 인간과 사물 사이에 존재하는 모순적인 관계를 조명한 패션 디자인 프로젝트입니다.\n\n인간의 편의를 위해 끊임없이 생산되는 소비재들이 사용 이후 쉽게 외면받고 버려지는 현실에 주목했습니다. 특히 자연의 분해자인 곰팡이조차 쉽게 분해하지 못하는 쓰레기를 계속해서 만들어내면서도, 그 안에서 편리함과 생존을 추구하는 인간의 모습을 이기적인 공생 관계로 해석했습니다.\n\n이러한 문제의식을 패션이라는 매체로 시각화해, 인간과 인공물, 소비와 폐기, 자연과 비자연적인 물질이 서로 얽혀 있는 불편한 관계를 표현했습니다. 단순한 환경 문제의 재현을 넘어, 우리가 만들어낸 사물에 의존하면서 동시에 그것을 버리고 살아가는 현대인의 모순적인 생존 방식을 드러내는 데 중점을 두었습니다.\n\n디자인 구상과 시각화 과정에는 Procreate를 활용했으며, 일부 제작 과정은 수작업으로 진행해 소재와 형태의 물성을 직접적으로 표현했습니다.",
    descriptionEn: "Selfish Symbiosis is a fashion design project that explores the contradictory relationship between humans and the objects they create.\n\nThe project focuses on consumer goods that are produced for human convenience but are quickly neglected and discarded after use. While humans continue to generate waste that even natural decomposers such as fungi cannot easily break down, they remain dependent on these materials for comfort and survival. This contradiction is interpreted as a form of selfish symbiosis.\n\nThrough fashion design, the project visualizes the uneasy relationship between humans and artificial objects, consumption and disposal, and nature and non-biodegradable materials. Rather than simply addressing environmental pollution, the work reflects on the paradox of modern life in which we continuously depend on manufactured objects while simultaneously producing and abandoning them.\n\nProcreate was used for concept development and digital visualization, while parts of the project were completed through manual, handmade processes to emphasize materiality and physical form.",
    description: "A fashion design project exploring the contradictory relationship between humans, manufactured objects, consumption and disposal.",
    video: null
  }
  ,{
    id: "heekaru-brand-concept-film",
    short: "HEEKARU",
    group: "personal",
    title: "HEEKARU Brand Concept Film",
    year: "2026",
    date: "2026.09.16",
    category: "Brand Concept Film",
    tools: ["GPT 2.0", "Higgsfield Seedance 2.5", "Kling 3.0"],
    cover: "images/heekaru-cover.png",
    thumb: "images/thumbs/heekaru-brand-concept-film.webp",
    coverAlt: "푸른 바닷속에서 손을 잡고 미소 짓는 종이인형과 클리오네 — HEEKARU 브랜드 콘셉트 필름",
    images: ["images/heekaru-poster.jpg"],
    video: "videos/heekaru-film.m4v",
    description: "반복되는 실패와 좌절 속에서 지쳐가는 청년들에게 작은 위로를 전하는 HEEKARU의 브랜드 의미를 담은 콘셉트 필름입니다.",
    sections: [
      { heading: "OVERVIEW", text: "반복되는 실패와 좌절 속에서 지쳐가는 청년들에게 작은 위로를 전하는 HEEKARU의 브랜드 의미를 담은 콘셉트 필름입니다.\n\n현실과 환상이 교차하는 장면을 통해 실패한 순간에도 누군가 곁에 있어주는 것만으로 다시 미소 짓고 한 걸음 나아갈 수 있다는 메시지를 표현했습니다." },
      { heading: "CONCEPT", text: "깊은 바닷속으로 가라앉는 종이인형은 실패와 외로움에 지친 마음을 상징합니다.\n\n그 곁으로 다가와 손을 내미는 클리오네는 문제를 대신 해결해주는 존재가 아닌, 조용히 곁을 지켜주는 위로와 응원을 의미합니다.\n\n모든 문제가 사라지지 않더라도 누군가 함께 있다는 사실만으로 다시 움직일 수 있다는 감정을 수중의 판타지 이미지와 현실 장면의 교차를 통해 시각화했습니다." },
      { heading: "BRAND MESSAGE", quote: "실패를 없애주는 것이 아니라,\n실패한 순간 곁에 있어주는 것.", text: "HEEKARU가 전하고자 하는 가장 핵심적인 브랜드 메시지입니다." }
    ],
    credits: [
      ["A Film by", "Kim Heerin"],
      ["Creative Direction", "Kim Heerin"],
      ["Visual Direction", "Kim Heerin"],
      ["Editing", "Kim Heerin"],
      ["Music", "Claude Debussy — Arabesque No. 1"],
      ["Image Generation", "GPT 2.0"],
      ["Video Generation", "Higgsfield Seedance 2.5 / Kling 3.0"]
    ],
    copyright: "© 2026 HEEKARU"
  }
  ,{
    id: "dado",
    group: "contest",
    title: "DADO — 한라수목원 힐링 문화공간",
    year: "2026",
    date: "2026.07.30",
    participation: "제16회 제주 공공디자인 공모전 출품작",
    category: "Public Design / Spatial Concept",
    tools: ["AI Image Generation / GPT 2.0", "Image Editing / Adobe Photoshop", "Graphic & Layout Design / Adobe Illustrator"],
    cover: "images/dado-cover.jpg",
    thumb: "images/thumbs/dado.webp",
    coverPosition: "left top",
    coverAlt: "한라수목원 숲과 어우러진 곡선형 목조 힐링 문화공간 DADO",
    images: ["images/dado-cover.jpg", "images/dado-detail.jpg"],
    video: null,
    description: "제주의 자연과 문화가 어우러지는 힐링 문화공간 DADO를 기획하고 시각화한 프로젝트입니다.",
    sections: [
      { heading: "OVERVIEW", text: "제16회 제주 공공디자인 공모전 출품작으로, 제주의 자연과 문화가 어우러지는 힐링 문화공간 DADO를 기획하고 시각화한 프로젝트입니다.\n\n한라수목원의 자연환경을 배경으로 방문객이 공간에 머무르며 휴식하고, 제주의 자연과 문화를 직접 경험할 수 있도록 공간의 콘셉트와 프로그램을 구성했습니다. 건축은 주변 숲의 흐름과 자연스럽게 이어질 수 있도록 유기적인 곡선과 목재 중심의 구조를 적용해, 건물 자체가 자연 속 하나의 풍경처럼 느껴지도록 디자인했습니다.\n\n내부에는 DADO Lounge, Herb Garden, 도서관 및 독서 공간, 다목적 갤러리, 편의시설 등을 배치해 휴식과 문화 체험이 자연스럽게 연결되도록 구성했습니다. 외관과 내부 공간 이미지, 평면도와 입면도를 함께 제작하여 공간의 형태와 이용 흐름을 시각적으로 전달했습니다." },
      { heading: "Design Concept", quote: "제주의 자연을 오감으로 경험하는 힐링 문화공간", text: "자연을 단순히 바라보는 공간이 아닌, 직접 머무르고 체험하며 자연과 교감할 수 있는 공간을 목표로 했습니다. 부드러운 곡선의 건축 형태와 자연 소재, 풍부한 식재를 활용해 숲속에 자연스럽게 스며드는 공간을 표현했습니다." }
    ]
  }
];
// 날짜 미지정 작업은 해당 연도 안에서 먼저 표시합니다. 확인되면 date를 추가하세요.
window.PORTFOLIO_PROJECTS.sort((a,b)=>{
  // 날짜는 2026.12.25 또는 2026.12(일 생략) 형식 모두 가능
  const key=p=>{const [y,m="12",d="31"]=(p.date||p.year).split('.');return y+m.padStart(2,'0')+d.padStart(2,'0')};
  return key(b).localeCompare(key(a));
});
