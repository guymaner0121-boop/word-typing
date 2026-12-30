export interface Landmark {
  code: string;
  name: string;
  en: string;
  category: string;
  desc: string;
  hqLabel?: string;
  lat: number;
  lng: number;
}

export interface LandmarkCourse {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  color: string;
  landmarks: Landmark[];
}

const PALACE_DOWNTOWN: Landmark[] = [
  { code: 'L01', name: '경복궁', en: 'Gyeongbokgung Palace', category: '고궁', desc: '조선의 정궁이자 광화문 뒤 대표 궁궐', lat: 37.5796, lng: 126.9770 },
  { code: 'L02', name: '광화문', en: 'Gwanghwamun Gate', category: '역사', desc: '세종대왕·이순신 동상이 이어지는 도심 광장', lat: 37.5759, lng: 126.9768 },
  { code: 'L03', name: '북촌한옥마을', en: 'Bukchon Hanok Village', category: '전통', desc: '전통 한옥 골목이 이어진 서울 북촌 언덕', lat: 37.5826, lng: 126.9830 },
  { code: 'L04', name: '인사동', en: 'Insadong', category: '문화', desc: '전통 찻집과 공방이 모인 문화 거리', lat: 37.5742, lng: 126.9858 },
  { code: 'L05', name: '청계천', en: 'Cheonggyecheon Stream', category: '산책', desc: '서울 도심을 가로지르는 도심 생태 하천', lat: 37.5691, lng: 126.9787 },
  { code: 'L06', name: '덕수궁', en: 'Deoksugung Palace', category: '고궁', desc: '돌담길과 근대 건축이 어우러진 궁궐', lat: 37.5658, lng: 126.9751 },
  { code: 'L07', name: '명동', en: 'Myeongdong', category: '쇼핑', desc: '활기찬 거리 음식과 쇼핑의 중심지', lat: 37.5636, lng: 126.9834 },
  { code: 'L08', name: '남산서울타워', en: 'N Seoul Tower', category: '야경', desc: '서울 전경이 한눈에 내려다보이는 상징 타워', lat: 37.5512, lng: 126.9882 },
];

const HANGANG_HOTPLACES: Landmark[] = [
  { code: 'H01', name: '연남동', en: 'Yeonnam-dong', category: '핫플', desc: '경의선숲길을 따라 감성 카페가 모인 거리', lat: 37.5625, lng: 126.9255 },
  { code: 'H02', name: '홍대입구', en: 'Hongdae', category: '문화', desc: '버스킹과 개성 있는 상점이 가득한 청춘 거리', lat: 37.5567, lng: 126.9237 },
  { code: 'H03', name: '여의도한강공원', en: 'Yeouido Hangang Park', category: '한강', desc: '피크닉과 야경 명소로 사랑받는 강변 공원', lat: 37.5284, lng: 126.9343 },
  { code: 'H04', name: '반포한강공원', en: 'Banpo Hangang Park', category: '야경', desc: '달빛무지개분수가 펼쳐지는 한강 명소', lat: 37.5103, lng: 126.9960 },
  { code: 'H05', name: '가로수길', en: 'Garosu-gil', category: '쇼핑', desc: '은행나무 아래 트렌디한 매장이 줄지은 거리', lat: 37.5209, lng: 127.0229 },
  { code: 'H06', name: '서울숲', en: 'Seoul Forest', category: '공원', desc: '도심 속 울창한 숲과 산책로가 있는 생태공원', lat: 37.5444, lng: 127.0374 },
  { code: 'H07', name: '성수동', en: 'Seongsu-dong', category: '핫플', desc: '붉은 벽돌 창고를 개조한 카페·팝업의 성지', lat: 37.5446, lng: 127.0560 },
  { code: 'H08', name: '롯데월드타워', en: 'Lotte World Tower', category: '전망', desc: '잠실 석촌호수 옆 555m 초고층 랜드마크', lat: 37.5126, lng: 127.1025 },
];

const ALL_STARS: Landmark[] = [
  PALACE_DOWNTOWN[0], // 경복궁
  PALACE_DOWNTOWN[2], // 북촌한옥마을
  PALACE_DOWNTOWN[3], // 인사동
  PALACE_DOWNTOWN[1], // 광화문
  PALACE_DOWNTOWN[4], // 청계천
  PALACE_DOWNTOWN[5], // 덕수궁
  PALACE_DOWNTOWN[6], // 명동
  PALACE_DOWNTOWN[7], // 남산서울타워
  HANGANG_HOTPLACES[0], // 연남동
  HANGANG_HOTPLACES[1], // 홍대입구
  HANGANG_HOTPLACES[2], // 여의도한강공원
  HANGANG_HOTPLACES[3], // 반포한강공원
  HANGANG_HOTPLACES[4], // 가로수길
  HANGANG_HOTPLACES[5], // 서울숲
  HANGANG_HOTPLACES[6], // 성수동
  HANGANG_HOTPLACES[7], // 롯데월드타워
];

export const LANDMARK_COURSES: LandmarkCourse[] = [
  {
    id: 'landmark-palace',
    name: '고궁 · 도심 투어',
    subtitle: '경복궁에서 남산서울타워까지 8개 명소',
    badge: '궁',
    color: '#f59e0b',
    landmarks: PALACE_DOWNTOWN,
  },
  {
    id: 'landmark-hangang',
    name: '한강 · 핫플 코스',
    subtitle: '연남동에서 롯데월드타워까지 8개 명소',
    badge: '강',
    color: '#f59e0b',
    landmarks: HANGANG_HOTPLACES,
  },
  {
    id: 'landmark-all',
    name: '서울 랜드마크 올스타',
    subtitle: '서울 대표 명소 16곳 전국일주처럼 순회',
    badge: '명',
    color: '#f59e0b',
    landmarks: ALL_STARS,
  },
];
