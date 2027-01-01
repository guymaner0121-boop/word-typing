export type BasicPracticeTab = 'position' | 'word' | 'short' | 'long';

export interface PositionKeyTarget {
  jamo: string;
  code: string; // KeyboardEvent.code e.g. 'KeyA'
  shift?: boolean;
  fingerHint: string;
}

export interface PositionStage {
  id: string;
  name: string;
  subtitle: string;
  keys: PositionKeyTarget[];
}

export interface WordPracticeCourse {
  id: string;
  name: string;
  subtitle: string;
  words: string[];
}

export interface LongPassage {
  id: string;
  title: string;
  author: string;
  lines: string[];
}

export interface KeyboardKeyDef {
  code: string;
  label: string;
  shiftLabel?: string;
  hand: 'left' | 'right';
}

export const KOREAN_KEYBOARD_ROWS: KeyboardKeyDef[][] = [
  [
    { code: 'KeyQ', label: 'ㅂ', shiftLabel: 'ㅃ', hand: 'left' },
    { code: 'KeyW', label: 'ㅈ', shiftLabel: 'ㅉ', hand: 'left' },
    { code: 'KeyE', label: 'ㄷ', shiftLabel: 'ㄸ', hand: 'left' },
    { code: 'KeyR', label: 'ㄱ', shiftLabel: 'ㄲ', hand: 'left' },
    { code: 'KeyT', label: 'ㅅ', shiftLabel: 'ㅆ', hand: 'left' },
    { code: 'KeyY', label: 'ㅛ', hand: 'right' },
    { code: 'KeyU', label: 'ㅕ', hand: 'right' },
    { code: 'KeyI', label: 'ㅑ', hand: 'right' },
    { code: 'KeyO', label: 'ㅐ', shiftLabel: 'ㅒ', hand: 'right' },
    { code: 'KeyP', label: 'ㅔ', shiftLabel: 'ㅖ', hand: 'right' },
  ],
  [
    { code: 'KeyA', label: 'ㅁ', hand: 'left' },
    { code: 'KeyS', label: 'ㄴ', hand: 'left' },
    { code: 'KeyD', label: 'ㅇ', hand: 'left' },
    { code: 'KeyF', label: 'ㄹ', hand: 'left' },
    { code: 'KeyG', label: 'ㅎ', hand: 'left' },
    { code: 'KeyH', label: 'ㅗ', hand: 'right' },
    { code: 'KeyJ', label: 'ㅓ', hand: 'right' },
    { code: 'KeyK', label: 'ㅏ', hand: 'right' },
    { code: 'KeyL', label: 'ㅣ', hand: 'right' },
  ],
  [
    { code: 'KeyZ', label: 'ㅋ', hand: 'left' },
    { code: 'KeyX', label: 'ㅌ', hand: 'left' },
    { code: 'KeyC', label: 'ㅊ', hand: 'left' },
    { code: 'KeyV', label: 'ㅍ', hand: 'left' },
    { code: 'KeyB', label: 'ㅠ', hand: 'right' },
    { code: 'KeyN', label: 'ㅜ', hand: 'right' },
    { code: 'KeyM', label: 'ㅡ', hand: 'right' },
  ],
];

const HOME_KEYS: PositionKeyTarget[] = [
  { jamo: 'ㅁ', code: 'KeyA', fingerHint: '왼손 새끼' },
  { jamo: 'ㄴ', code: 'KeyS', fingerHint: '왼손 약지' },
  { jamo: 'ㅇ', code: 'KeyD', fingerHint: '왼손 중지' },
  { jamo: 'ㄹ', code: 'KeyF', fingerHint: '왼손 검지' },
  { jamo: 'ㅎ', code: 'KeyG', fingerHint: '왼손 검지' },
  { jamo: 'ㅗ', code: 'KeyH', fingerHint: '오른손 검지' },
  { jamo: 'ㅓ', code: 'KeyJ', fingerHint: '오른손 검지' },
  { jamo: 'ㅏ', code: 'KeyK', fingerHint: '오른손 중지' },
  { jamo: 'ㅣ', code: 'KeyL', fingerHint: '오른손 약지' },
];

const TOP_LEFT_KEYS: PositionKeyTarget[] = [
  { jamo: 'ㅂ', code: 'KeyQ', fingerHint: '왼손 새끼' },
  { jamo: 'ㅈ', code: 'KeyW', fingerHint: '왼손 약지' },
  { jamo: 'ㄷ', code: 'KeyE', fingerHint: '왼손 중지' },
  { jamo: 'ㄱ', code: 'KeyR', fingerHint: '왼손 검지' },
  { jamo: 'ㅅ', code: 'KeyT', fingerHint: '왼손 검지' },
];

const TOP_RIGHT_KEYS: PositionKeyTarget[] = [
  { jamo: 'ㅛ', code: 'KeyY', fingerHint: '오른손 검지' },
  { jamo: 'ㅕ', code: 'KeyU', fingerHint: '오른손 검지' },
  { jamo: 'ㅑ', code: 'KeyI', fingerHint: '오른손 중지' },
  { jamo: 'ㅐ', code: 'KeyO', fingerHint: '오른손 약지' },
  { jamo: 'ㅔ', code: 'KeyP', fingerHint: '오른손 새끼' },
];

const BOTTOM_KEYS: PositionKeyTarget[] = [
  { jamo: 'ㅋ', code: 'KeyZ', fingerHint: '왼손 새끼' },
  { jamo: 'ㅌ', code: 'KeyX', fingerHint: '왼손 약지' },
  { jamo: 'ㅊ', code: 'KeyC', fingerHint: '왼손 중지' },
  { jamo: 'ㅍ', code: 'KeyV', fingerHint: '왼손 검지' },
  { jamo: 'ㅠ', code: 'KeyB', fingerHint: '오른손 검지' },
  { jamo: 'ㅜ', code: 'KeyN', fingerHint: '오른손 검지' },
  { jamo: 'ㅡ', code: 'KeyM', fingerHint: '오른손 중지' },
];

const SHIFT_KEYS: PositionKeyTarget[] = [
  { jamo: 'ㅃ', code: 'KeyQ', shift: true, fingerHint: 'Shift + ㅂ' },
  { jamo: 'ㅉ', code: 'KeyW', shift: true, fingerHint: 'Shift + ㅈ' },
  { jamo: 'ㄸ', code: 'KeyE', shift: true, fingerHint: 'Shift + ㄷ' },
  { jamo: 'ㄲ', code: 'KeyR', shift: true, fingerHint: 'Shift + ㄱ' },
  { jamo: 'ㅆ', code: 'KeyT', shift: true, fingerHint: 'Shift + ㅅ' },
  { jamo: 'ㅒ', code: 'KeyO', shift: true, fingerHint: 'Shift + ㅐ' },
  { jamo: 'ㅖ', code: 'KeyP', shift: true, fingerHint: 'Shift + ㅔ' },
];

export const POSITION_STAGES: PositionStage[] = [
  { id: 'pos-home', name: '1단계 · 기본 자리', subtitle: 'ㅁ ㄴ ㅇ ㄹ ㅎ ㅗ ㅓ ㅏ ㅣ', keys: HOME_KEYS },
  { id: 'pos-top-l', name: '2단계 · 왼손 윗줄', subtitle: 'ㅂ ㅈ ㄷ ㄱ ㅅ', keys: TOP_LEFT_KEYS },
  { id: 'pos-top-r', name: '3단계 · 오른손 윗줄', subtitle: 'ㅛ ㅕ ㅑ ㅐ ㅔ', keys: TOP_RIGHT_KEYS },
  { id: 'pos-bottom', name: '4단계 · 아랫줄', subtitle: 'ㅋ ㅌ ㅊ ㅍ ㅠ ㅜ ㅡ', keys: BOTTOM_KEYS },
  { id: 'pos-shift', name: '5단계 · 쌍자음/이중모음', subtitle: 'ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ', keys: SHIFT_KEYS },
  {
    id: 'pos-all',
    name: '6단계 · 전체 자리 혼합',
    subtitle: '두벌식 전체 자모 종합 연습',
    keys: [...HOME_KEYS, ...TOP_LEFT_KEYS, ...TOP_RIGHT_KEYS, ...BOTTOM_KEYS],
  },
];

export function buildPositionSequence(stage: PositionStage, length = 30): PositionKeyTarget[] {
  const out: PositionKeyTarget[] = [];
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(Math.random() * stage.keys.length);
    out.push(stage.keys[idx]);
  }
  return out;
}

export const WORD_PRACTICE_COURSES: WordPracticeCourse[] = [
  {
    id: 'word-basic',
    name: '기초 낱말',
    subtitle: '자주 쓰는 2~3글자 일상 낱말 24개',
    words: [
      '하늘', '바람', '구름', '바다', '나무', '사랑',
      '친구', '학교', '커피', '책상', '음악', '여행',
      '사진', '시계', '우산', '편지', '별빛', '아침',
      '저녁', '계절', '미소', '마음', '소풍', '노래',
    ],
  },
  {
    id: 'word-batchim',
    name: '받침 집중',
    subtitle: '받침 입력 정확도를 높이는 낱말 24개',
    words: [
      '연필', '도서관', '선생님', '공책', '운동장', '햇살',
      '단풍잎', '발자국', '반짝임', '촛불', '별똥별', '꿈나무',
      '한걸음', '눈송이', '그림책', '물방울', '창문', '달빛',
      '꽃밭', '빗방울', '선물', '산책길', '약속', '행복',
    ],
  },
  {
    id: 'word-double',
    name: '쌍자음 · 겹받침',
    subtitle: 'Shift와 겹받침을 익히는 낱말 20개',
    words: [
      '떡볶이', '찌개', '뿌리', '빨간색', '까치',
      '짜장면', '쑥떡', '닭갈비', '흙길', '맑은물',
      '껍질', '뽀뽀', '빵집', '따뜻함', '깨소금',
      '여덟', '값지다', '넓다', '읽기', '젊음',
    ],
  },
  {
    id: 'word-tech',
    name: '디지털 · IT 용어',
    subtitle: '컴퓨터·웹에서 자주 치는 낱말 20개',
    words: [
      '키보드', '모니터', '스마트폰', '알고리즘', '클라우드',
      '네트워크', '인공지능', '브라우저', '업데이트', '비밀번호',
      '즐겨찾기', '검색엔진', '바로가기', '다운로드', '단축키',
      '파일공유', '데이터', '프로그래밍', '보안설정', '화면캡처',
    ],
  },
];

export const SHORT_SENTENCES: string[] = [
  '천 리 길도 한 걸음부터 시작된다.',
  '가는 말이 고와야 오는 말이 곱다.',
  '티끌 모아 태산이 된다.',
  '고생 끝에 낙이 온다.',
  '오늘 할 일을 내일로 미루지 말자.',
  '꾸준함이 결국 가장 빠른 지름길이다.',
  '작은 습관이 모여 큰 변화를 만든다.',
  '비 온 뒤에 땅이 더 단단하게 굳는다.',
  '포기하지 않는 마음이 기적을 만든다.',
  '배움에는 끝이 없고 나이가 없다.',
  '맑은 하늘 아래 시원한 바람이 불어온다.',
  '정확하게 천천히 치면 속도도 자연스레 오른다.',
  '실수는 실력을 키우는 가장 좋은 스승이다.',
  '따뜻한 말 한마디가 하루를 밝게 만든다.',
  '내일의 나를 위해 오늘 한 걸음 나아간다.',
  '마음이 여유로우면 세상도 아름답게 보인다.',
  '키보드 위 손가락이 경쾌한 리듬을 탄다.',
  '웃으면 복이 온다는 말이 있다.',
  '새로운 도전은 언제나 설렘과 함께 온다.',
  '끝까지 완주한 오늘의 나를 칭찬해 주자.',
];

export const LONG_PASSAGES: LongPassage[] = [
  {
    id: 'long-star',
    title: '별 헤는 밤',
    author: '윤동주 (발췌)',
    lines: [
      '계절이 지나가는 하늘에는 가을로 가득 차 있습니다.',
      '나는 아무 걱정도 없이 가을 속의 별들을 다 헤일 듯합니다.',
      '가슴 속에 하나 둘 새겨지는 별을 이제 다 못 헤는 것은',
      '쉬이 아침이 오는 까닭이요, 내일 밤이 남은 까닭이요,',
      '아직 나의 청춘이 다하지 않은 까닭입니다.',
      '별 하나에 추억과 별 하나에 사랑과 별 하나에 쓸쓸함과',
      '별 하나에 동경과 별 하나에 시와 별 하나에 어머니, 어머니.',
    ],
  },
  {
    id: 'long-hangul',
    title: '한글의 과학성과 아름다움',
    author: '기본 타자 연습',
    lines: [
      '한글은 소리가 나는 발음 기관의 모양을 본떠 만든 과학적인 문자입니다.',
      '자음과 모음을 조합하여 수천 가지 소리를 손쉽게 표현할 수 있습니다.',
      '특히 두벌식 자판은 왼손에 자음, 오른손에 모음을 배치해 균형이 뛰어납니다.',
      '양손을 번갈아 치기 때문에 피로가 적고 매우 빠른 속도로 입력할 수 있습니다.',
      '처음에는 속도보다 오타 없이 정확하게 치는 습관을 기르는 것이 중요합니다.',
      '매일 조금씩 연습하다 보면 어느새 보지 않고도 자유롭게 입력하게 됩니다.',
    ],
  },
  {
    id: 'long-fox',
    title: '길들인다는 것의 의미',
    author: '어린 왕자 중에서 (각색)',
    lines: [
      '네가 오후 네 시에 온다면 나는 세 시부터 행복해지기 시작할 거야.',
      '시간이 흐를수록 나는 점점 더 행복해지겠지.',
      '네 시가 되면 벌써 안절부절못하며 설레게 될 거야.',
      '그러니까 약속된 시간에 맞춰 오는 편이 훨씬 좋단다.',
      '가장 중요한 것은 눈에 보이지 않아. 오직 마음으로 보아야 잘 보인단다.',
      '네가 장미꽃을 위해 들인 시간 때문에 네 장미가 그토록 소중해진 거야.',
    ],
  },
  {
    id: 'long-spring',
    title: '봄날의 산책길',
    author: '기본 타자 연습',
    lines: [
      '긴 겨울이 지나고 창밖으로 부드러운 봄바람이 불어오기 시작했습니다.',
      '동네 공원 산책로에는 연둣빛 새싹과 벚꽃 봉오리가 하나둘 피어납니다.',
      '따스한 햇살 아래 천천히 걸으며 깊은 숨을 들이마시니 마음이 편안해집니다.',
      '바쁜 일상 속에서도 잠시 멈춰 서서 계절의 변화를 느끼는 시간은 소중합니다.',
      '벤치에 앉아 좋아하는 음악을 들으며 오늘 하루의 작은 계획을 떠올려 봅니다.',
      '작은 여유 하나가 내일을 살아가는 커다란 힘이 되어 줍니다.',
    ],
  },
];
