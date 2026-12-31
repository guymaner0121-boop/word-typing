export interface TopicWord {
  code: string;
  name: string;
  en: string;
  category: string;
  desc: string;
  image?: string;
}

export interface TopicCourse {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  color: string;
  words: TopicWord[];
}

export interface TypingTopic {
  id: 'company' | 'snack';
  title: string;
  color: string;
  courses: TopicCourse[];
}

const SNACK_IMG = {
  ring: './images/snacks/onion-rings.jpg',
  chip: './images/snacks/potato-chips.jpg',
  stick: './images/snacks/shrimp-sticks.jpg',
  pie: './images/snacks/choco-pie.jpg',
  chocoStick: './images/snacks/choco-sticks.jpg',
  cookie: './images/snacks/cookies.jpg',
  chocoBar: './images/snacks/chocolate-bar.jpg',
  jelly: './images/snacks/jelly-candy.jpg',
  ice: './images/snacks/icecream.jpg',
  street: './images/snacks/street-food.jpg',
} as const;

export const COMPANY_TOPIC: TypingTopic = {
  id: 'company',
  title: '컴퍼니 타이핑',
  color: '#38bdf8',
  courses: [
    {
      id: 'company-it',
      name: 'IT · 테크 기업',
      subtitle: '대한민국 대표 IT·플랫폼·게임 기업 10곳',
      badge: 'IT',
      color: '#38bdf8',
      words: [
        { code: 'C01', name: '삼성전자', en: 'Samsung Electronics', category: '반도체', desc: '세계적인 반도체·스마트폰·가전 기업' },
        { code: 'C02', name: '네이버', en: 'Naver', category: '플랫폼', desc: '검색·지도·웹툰을 대표하는 포털 기업' },
        { code: 'C03', name: '카카오', en: 'Kakao', category: '플랫폼', desc: '국민 메신저 카카오톡 기반 IT 기업' },
        { code: 'C04', name: '쿠팡', en: 'Coupang', category: '커머스', desc: '로켓배송으로 유명한 이커머스 기업' },
        { code: 'C05', name: '토스', en: 'Toss', category: '핀테크', desc: '간편 송금·금융 슈퍼앱 비바리퍼블리카' },
        { code: 'C06', name: '배달의민족', en: 'Baemin', category: '플랫폼', desc: '국내 대표 배달 플랫폼 우아한형제들' },
        { code: 'C07', name: '당근마켓', en: 'Karrot', category: '커머스', desc: '동네 기반 중고 거래·커뮤니티 앱' },
        { code: 'C08', name: '크래프톤', en: 'Krafton', category: '게임', desc: '배틀그라운드를 개발한 글로벌 게임사' },
        { code: 'C09', name: '넥슨', en: 'Nexon', category: '게임', desc: '메이플스토리·던파를 만든 게임 기업' },
        { code: 'C10', name: '넷마블', en: 'Netmarble', category: '게임', desc: '다양한 모바일 게임을 서비스하는 기업' },
      ],
    },
    {
      id: 'company-major',
      name: '대기업 · 금융',
      subtitle: '자동차·제조·금융 대표 기업 10곳',
      badge: '대',
      color: '#38bdf8',
      words: [
        { code: 'M01', name: '현대자동차', en: 'Hyundai Motor', category: '자동차', desc: '글로벌 완성차 및 모빌리티 대표 기업' },
        { code: 'M02', name: '기아자동차', en: 'Kia', category: '자동차', desc: '스포티한 디자인의 국내 대표 완성차 브랜드' },
        { code: 'M03', name: '포스코', en: 'POSCO', category: '철강', desc: '대한민국 철강·소재 산업을 이끄는 기업' },
        { code: 'M04', name: '한화', en: 'Hanwha', category: '그룹', desc: '에너지·방산·항공우주 분야 종합 그룹' },
        { code: 'M05', name: '두산', en: 'Doosan', category: '중공업', desc: '에너지·기계·로보틱스 전문 기업' },
        { code: 'M06', name: '국민은행', en: 'KB Kookmin Bank', category: '금융', desc: '국내 대표 시중은행 중 하나' },
        { code: 'M07', name: '신한은행', en: 'Shinhan Bank', category: '금융', desc: '디지털 금융을 선도하는 시중은행' },
        { code: 'M08', name: '하나은행', en: 'Hana Bank', category: '금융', desc: '외환·자산관리 강점을 가진 은행' },
        { code: 'M09', name: '우리은행', en: 'Woori Bank', category: '금융', desc: '오랜 역사를 지닌 대한민국 대표 은행' },
        { code: 'M10', name: '카카오뱅크', en: 'KakaoBank', category: '금융', desc: '모바일 중심 대표 인터넷전문은행' },
      ],
    },
    {
      id: 'company-life',
      name: '유통 · 식품 · 생활',
      subtitle: '일상에서 친숙한 브랜드 기업 10곳',
      badge: '생',
      color: '#38bdf8',
      words: [
        { code: 'B01', name: '농심', en: 'Nongshim', category: '식품', desc: '신라면·새우깡으로 유명한 식품 기업' },
        { code: 'B02', name: '오뚜기', en: 'Ottogi', category: '식품', desc: '카레·라면·소스 등 국민 식품 기업' },
        { code: 'B03', name: '오리온', en: 'Orion', category: '제과', desc: '초코파이·포카칩을 만드는 제과 기업' },
        { code: 'B04', name: '신세계', en: 'Shinsegae', category: '유통', desc: '백화점·면세점을 운영하는 유통 그룹' },
        { code: 'B05', name: '이마트', en: 'Emart', category: '유통', desc: '전국에 매장을 둔 대형마트 브랜드' },
        { code: 'B06', name: '아모레퍼시픽', en: 'Amorepacific', category: '뷰티', desc: '대한민국 대표 화장품·뷰티 기업' },
        { code: 'B07', name: '올리브영', en: 'Olive Young', category: '뷰티', desc: '헬스앤뷰티 스토어 대표 브랜드' },
        { code: 'B08', name: '대한항공', en: 'Korean Air', category: '항공', desc: '대한민국 대표 국적 항공사' },
        { code: 'B09', name: '교보문고', en: 'Kyobo Book Centre', category: '문화', desc: '전국 최대 규모의 대형 서점 브랜드' },
        { code: 'B10', name: '셀트리온', en: 'Celltrion', category: '바이오', desc: '글로벌 바이오시밀러 선도 기업' },
      ],
    },
  ],
};

// Exactly 50 snacks across 4 categories with matching watercolor illustrations
export const SNACK_TOPIC: TypingTopic = {
  id: 'snack',
  title: '스낵 타이핑',
  color: '#fb923c',
  courses: [
    {
      id: 'snack-classic',
      name: '국민 과자 · 스낵',
      subtitle: '손이 가요 손이 가는 클래식 스낵 16개',
      badge: '과',
      color: '#fb923c',
      words: [
        { code: 'S01', name: '새우깡', en: 'Saeukkang', category: '스낵', desc: '손이 가요 손이 가는 대표 새우 스낵', image: SNACK_IMG.stick },
        { code: 'S02', name: '포카칩', en: 'Pocachip', category: '감자칩', desc: '바삭하게 튀겨낸 대표 생감자칩', image: SNACK_IMG.chip },
        { code: 'S03', name: '허니버터칩', en: 'Honey Butter Chip', category: '감자칩', desc: '달콤짭짤한 열풍을 일으킨 감자칩', image: SNACK_IMG.chip },
        { code: 'S04', name: '꼬북칩', en: 'Turtle Chips', category: '스낵', desc: '네 겹의 바삭한 식감이 매력적인 과자', image: SNACK_IMG.chip },
        { code: 'S05', name: '오징어땅콩', en: 'Squid Peanut', category: '스낵', desc: '고소한 땅콩을 감싼 바삭한 오징어 볼', image: SNACK_IMG.ring },
        { code: 'S06', name: '양파링', en: 'Onion Rings', category: '스낵', desc: '담백하고 짭조름한 링 모양 과자', image: SNACK_IMG.ring },
        { code: 'S07', name: '꿀꽈배기', en: 'Honey Twist', category: '스낵', desc: '달콤한 아카시아 꿀을 입힌 꽈배기 과자', image: SNACK_IMG.stick },
        { code: 'S08', name: '맛동산', en: 'Matdongsan', category: '스낵', desc: '땅콩 가루가 듬뿍 묻은 달콤한 한과풍 과자', image: SNACK_IMG.stick },
        { code: 'S09', name: '홈런볼', en: 'Home Run Ball', category: '초코', desc: '부드러운 슈 안에 초코 크림이 가득한 과자', image: SNACK_IMG.cookie },
        { code: 'S10', name: '에이스', en: 'Ace Cracker', category: '비스킷', desc: '커피와 잘 어울리는 고소한 크래커', image: SNACK_IMG.cookie },
        { code: 'S11', name: '콘칩', en: 'Corn Chip', category: '스낵', desc: '고소한 옥수수 풍미의 바삭한 칩', image: SNACK_IMG.chip },
        { code: 'S12', name: '자갈치', en: 'Jagalchi', category: '스낵', desc: '문어 모양과 매콤짭짤한 맛의 해산물 스낵', image: SNACK_IMG.ring },
        { code: 'S13', name: '고래밥', en: 'Goraebap', category: '스낵', desc: '바다 생물 모양으로 먹는 재미가 있는 과자', image: SNACK_IMG.ring },
        { code: 'S14', name: '치토스', en: 'Cheetos', category: '스낵', desc: '진한 시즈닝과 바삭한 식감의 스틱 스낵', image: SNACK_IMG.stick },
        { code: 'S15', name: '포테토칩', en: 'Potato Chip', category: '감자칩', desc: '담백한 오리지널 맛의 클래식 생감자칩', image: SNACK_IMG.chip },
        { code: 'S16', name: '스윙칩', en: 'Swing Chip', category: '감자칩', desc: '물결 모양으로 양념이 진하게 밴 감자칩', image: SNACK_IMG.chip },
      ],
    },
    {
      id: 'snack-sweet',
      name: '초코 · 달달 간식',
      subtitle: '당 충전이 필요한 달콤한 인기 과자 14개',
      badge: '달',
      color: '#fb923c',
      words: [
        { code: 'W01', name: '초코파이', en: 'Choco Pie', category: '파이', desc: '마시멜로가 들어간 정(情)의 대표 파이', image: SNACK_IMG.pie },
        { code: 'W02', name: '빼빼로', en: 'Pepero', category: '초코', desc: '매년 11월 11일 주고받는 막대 과자', image: SNACK_IMG.chocoStick },
        { code: 'W03', name: '칸쵸', en: 'Kancho', category: '초코', desc: '귀여운 그림이 찍힌 바삭한 초코 비스킷', image: SNACK_IMG.cookie },
        { code: 'W04', name: '오예스', en: 'Oh Yes', category: '케이크', desc: '촉촉한 초코 케이크 사이에 크림이 쏙', image: SNACK_IMG.pie },
        { code: 'W05', name: '마가렛트', en: 'Margaret', category: '쿠키', desc: '부드럽게 녹아내리는 구운 쿠키', image: SNACK_IMG.cookie },
        { code: 'W06', name: '다이제', en: 'Diget', category: '비스킷', desc: '든든한 통밀 비스킷에 초코 코팅', image: SNACK_IMG.cookie },
        { code: 'W07', name: '빈츠', en: 'Binch', category: '초코', desc: '고급스러운 초콜릿이 한 면에 가득한 과자', image: SNACK_IMG.chocoBar },
        { code: 'W08', name: '몽쉘', en: 'Moncher', category: '케이크', desc: '생크림이 부드럽게 녹는 초코 케이크', image: SNACK_IMG.pie },
        { code: 'W09', name: '가나초콜릿', en: 'Ghana Chocolate', category: '초콜릿', desc: '부드러운 풍미의 클래식 판 초콜릿', image: SNACK_IMG.chocoBar },
        { code: 'W10', name: '쿠쿠다스', en: 'Couque Dasse', category: '쿠키', desc: '입안에서 사르르 녹는 얇은 크림 쿠키', image: SNACK_IMG.cookie },
        { code: 'W11', name: '버터링', en: 'Butter Ring', category: '쿠키', desc: '진한 버터 향이 가득한 부드러운 링 쿠키', image: SNACK_IMG.cookie },
        { code: 'W12', name: '촉촉한초코칩', en: 'Soft Choco Chip', category: '쿠키', desc: '초코칩이 콕콕 박힌 촉촉한 홈메이드풍 쿠키', image: SNACK_IMG.cookie },
        { code: 'W13', name: '크런키', en: 'Crunky', category: '초콜릿', desc: '바삭한 몰트 퍼프가 씹히는 밀크 초콜릿', image: SNACK_IMG.chocoBar },
        { code: 'W14', name: '자유시간', en: 'Jayusigan', category: '초콜릿', desc: '땅콩과 카라멜이 어우러진 든든한 초코바', image: SNACK_IMG.chocoBar },
      ],
    },
    {
      id: 'snack-jelly',
      name: '젤리 · 캔디 · 상큼 간식',
      subtitle: '말랑말랑 상큼달콤한 인기 젤리·캔디 8개',
      badge: '젤',
      color: '#fb923c',
      words: [
        { code: 'J01', name: '마이쮸', en: 'Mychew', category: '캔디', desc: '쫄깃하고 상큼한 과즙이 가득한 소프트 캔디', image: SNACK_IMG.jelly },
        { code: 'J02', name: '새콤달콤', en: 'Saekom Dalkom', category: '캔디', desc: '입안 가득 상큼함이 퍼지는 추억의 캔디', image: SNACK_IMG.jelly },
        { code: 'J03', name: '왕꿈틀이', en: 'Wang Kkumteuli', category: '젤리', desc: '길쭉한 모양과 쫄깃함이 매력적인 국민 젤리', image: SNACK_IMG.jelly },
        { code: 'J04', name: '하리보', en: 'Haribo', category: '젤리', desc: '알록달록 곰돌이 모양의 대표 과일 젤리', image: SNACK_IMG.jelly },
        { code: 'J05', name: '멘토스', en: 'Mentos', category: '캔디', desc: '톡톡 씹히는 상쾌하고 달콤한 원형 캔디', image: SNACK_IMG.jelly },
        { code: 'J06', name: '츄파춥스', en: 'Chupa Chups', category: '캔디', desc: '다양한 과일 맛의 클래식 막대 사탕', image: SNACK_IMG.jelly },
        { code: 'J07', name: '말랑카우', en: 'Mallang Cow', category: '캔디', desc: '폭신한 우유 풍미의 말랑한 소프트 캔디', image: SNACK_IMG.jelly },
        { code: 'J08', name: '자일리톨', en: 'Xylitol', category: '껌', desc: '입안을 상쾌하게 해주는 대표 껌 브랜드', image: SNACK_IMG.jelly },
      ],
    },
    {
      id: 'snack-conv',
      name: '편의점 · 분식 간식',
      subtitle: '출출할 때 생각나는 인기 간식 12개',
      badge: '간',
      color: '#fb923c',
      words: [
        { code: 'K01', name: '삼각김밥', en: 'Triangle Kimbap', category: '편의점', desc: '간편하게 즐기는 편의점 베스트셀러', image: SNACK_IMG.street },
        { code: 'K02', name: '불닭볶음면', en: 'Buldak Noodles', category: '라면', desc: '전 세계가 사랑하는 매운 볶음면', image: SNACK_IMG.street },
        { code: 'K03', name: '신라면', en: 'Shin Ramyun', category: '라면', desc: '얼큰한 국물이 매력적인 국민 라면', image: SNACK_IMG.street },
        { code: 'K04', name: '바나나맛우유', en: 'Banana Milk', category: '음료', desc: '단지 모양 용기로 유명한 달콤한 우유', image: SNACK_IMG.ice },
        { code: 'K05', name: '메로나', en: 'Melona', category: '아이스크림', desc: '멜론 향이 가득한 국민 아이스바', image: SNACK_IMG.ice },
        { code: 'K06', name: '붕어싸만코', en: 'Bungeo Samanco', category: '아이스크림', desc: '붕어빵 모양 속에 팥과 아이스크림', image: SNACK_IMG.ice },
        { code: 'K07', name: '떡볶이', en: 'Tteokbokki', category: '분식', desc: '매콤달콤한 소스의 대표 길거리 간식', image: SNACK_IMG.street },
        { code: 'K08', name: '어묵꼬치', en: 'Fish Cake Skewer', category: '분식', desc: '따뜻한 국물과 함께 먹는 겨울 간식', image: SNACK_IMG.street },
        { code: 'K09', name: '핫도그', en: 'Corn Dog', category: '분식', desc: '설탕과 케첩을 뿌려 먹는 바삭한 간식', image: SNACK_IMG.street },
        { code: 'K10', name: '호떡', en: 'Hotteok', category: '분식', desc: '따끈한 흑설탕 꿀이 흐르는 겨울 대표 간식', image: SNACK_IMG.street },
        { code: 'K11', name: '월드콘', en: 'World Cone', category: '아이스크림', desc: '바삭한 콘과 초코 토핑의 대표 아이스크림', image: SNACK_IMG.ice },
        { code: 'K12', name: '돼지바', en: 'Dwaeji Bar', category: '아이스크림', desc: '크런키 초콜릿과 딸기잼이 든 인기 아이스바', image: SNACK_IMG.ice },
      ],
    },
  ],
};
