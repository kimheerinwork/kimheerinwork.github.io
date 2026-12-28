# KIM HEERIN — VISUAL ARCHIVE

김희린 디자이너의 GitHub Pages용 인터랙티브 포트폴리오입니다. 별도 설치나 빌드 없이 `index.html`을 열면 실행됩니다.

## 사이트 구성

- 첫 방문: 작품 대표 이미지가 차례로 떨어져 쌓이는 인트로
- 클릭: 투명 포켓 바인더가 펼쳐지며 왼쪽 속지 **공모전작**, 오른쪽 속지 **개인작**으로 사진이 한 칸씩 꽂힘 (`book.css`)
- 3D: `binder3d.js`가 같은 바인더를 WebGL(three.js, `vendor/`)로 그림 — 비닐 구김 반사, 마우스에 따라 기울어짐, 사진을 올리면 포켓에서 뽑혀 올라옴. WebGL이 안 되는 기기에서는 `book.css`의 평면 바인더가 그대로 보임
- 사진 클릭: 작품 상세 화면. 사진 아래 이름표(번호·제목)는 항상 보임
- 왼쪽 속지 끝의 ABOUT·CONTACT 카드, 오른쪽 인덱스 탭(WORKS/ARCHIVE/ABOUT/CONTACT), 상단 바로가기는 모두 같은 화면으로 이동
- 사진이 잘리는 위치: `coverPosition: "top"` 처럼 지정
- 묶음 지정: `projects.js`의 `group: "contest"`(공모전작) 또는 `"personal"`(개인작)
- 데스크톱: 드래그·스크롤 이동, `Ctrl/Cmd + 휠` 확대/축소, `+` `-` `0` 단축키
- 모바일: 세로형 Editorial Archive
- ARCHIVE: 전체 작품 목록과 카테고리 필터
- ABOUT: 작가 소개 및 연락처
- 작품 클릭: 기존 한국어·영어 설명, 이미지, 영상 상세 화면

## 연출과 글꼴

- `polish.js` / `polish.css`: 연기(인트로·바인더 바닥·메뉴), 내용이 아래에서 흐릿하게 올라오는 등장 효과, 인트로 카운터, 패널·상세 화면 디테일
- 연기 색·진하기: `polish.js`의 `glSmoke(..., { colors, amount, reach })`
- 글꼴: 영문 제목 Instrument Serif, 작은 라벨 DM Mono(`fonts/`에 포함), 본문·한글 Pretendard
- 인트로: 사진이 쌓인 뒤 클릭하면 사진들이 닫힌 바인더 속으로 들어가고, 사진이 꽂힌 채로 바인더가 펼쳐짐

- 화면 전환: 작품은 누른 사진이 커지며, ARCHIVE는 오른쪽에서, ABOUT은 아래에서, CONTACT는 누른 자리에서 퍼지며 열림 (`polish.css`의 "화면마다 다른 들어가는 방식")
- 소개 화면의 AWARDS & ENTRIES / FIELDS / TOOLS / WORKS는 `projects.js`에서 자동으로 모음 (`award`, `participation`, `category`, `tools`)
- 연락처(전화·메일·인스타그램 작업 계정·일상 계정)는 `identity.js`의 `contacts`에서 수정
- 링크 공유용 대표 이미지: `images/og.jpg` (1200×630)

## 새 프로젝트 추가

1. `images/project06`처럼 새 폴더를 만듭니다.
2. 대표 이미지 `cover.jpg`와 상세 이미지 `01.jpg`, `02.jpg` 등을 넣습니다.
3. `projects.js`에서 기존 객체 하나를 복사합니다.
4. 제목, 연도, 카테고리, 설명, 도구, 이미지 경로를 바꿉니다.

```js
{
  id: "new-project",
  title: "한국어 제목",
  subtitle: "English Title",
  year: "2026",
  date: "2026.01.01",
  tools: ["Adobe Illustrator"],
  category: "Graphic Design / Editorial",
  cover: "images/project06/cover.jpg",
  coverAlt: "대표 이미지 설명",
  canvas: { x: 2100, y: 1200, size: "large", rotation: -1 },
  images: ["images/project06/01.jpg"],
  descriptionKo: "한국어 설명",
  descriptionEn: "English description",
  video: null
}
```

프로젝트 번호, 인트로 이미지, 캔버스 작품, 모바일 목록, 아카이브 필터와 상세페이지는 배열 순서대로 자동 생성됩니다.

## Canvas 위치와 크기

- `canvas.x`, `canvas.y`: 4000 × 2800 작업판 안에서의 위치
- `canvas.size`: `hero`, `wide`, `large`, `medium`, `portrait`
- `canvas.rotation`: 작품의 기울기 각도

배열의 위치를 옮기면 프로젝트 번호와 다음 작품 순서가 함께 바뀝니다. 객체를 삭제하면 모든 화면에서 자동으로 제거됩니다.

## 이미지와 영상

- 대표 이미지 교체: 기존 `cover.jpg`를 같은 이름으로 교체
- 상세 이미지 추가: `images` 배열에 경로 추가
- 썸네일: 첫 화면이 빨리 뜨도록 `images/thumbs/프로젝트id.webp`(긴 변 1200px)를 만들고 `thumb:`에 경로를 적습니다. 없으면 `cover`가 대신 쓰입니다.
- 영상 추가: `video: "videos/project06.mp4"`
- 영상이 없을 때: `video: null`
- 유튜브 영상: `youtube: "영상ID"` (예: `youtu.be/4DIJ5LapmAk` → `"4DIJ5LapmAk"`). 상세 화면에서 재생 버튼을 누르면 재생됩니다.
- 수상작: `award: "대회명 상 이름"`을 적으면 상세 화면에 표시되고, 바인더 사진과 아카이브 목록에 스티커가 붙습니다. 스티커 글자는 마지막 낱말(예: 최우수상)이며 `awardShort`로 바꿀 수 있습니다.
- 바인더 이름표에 쓸 짧은 이름: `short: "YBM BOOSTER"` (없으면 제목의 ` — ` 앞부분)

## GitHub Pages 배포

저장소 최상단에 이 폴더의 파일과 `images`, `videos` 폴더를 업로드한 뒤 GitHub의 **Settings → Pages**에서 `main` 브랜치의 `/root`를 선택합니다.

## 디자인 수정

색상과 글꼴은 `style.css` 상단의 `:root` 변수에서 바꿀 수 있습니다. 현재 배경은 `#F4F4F1`, 기본 글자는 `#111111`, 포인트는 muted mint `#AEC5C0`이며 Inter, Pretendard, Cormorant Garamond를 사용합니다.
