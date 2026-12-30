import type { Landmark } from './seoulLandmarks';

export interface CompanyItem extends Landmark {
  sectorId: string;
  sectorName: string;
  hqLabel: string;
  scaleScore: number; // higher = larger/more well-known
}

export interface CompanySector {
  id: string;
  name: string;
  badge: string;
  color: string;
}

export type CompanyPlayMode = 'typing' | 'quiz';
export type CompanyRunMode = 'normal' | 'memory' | 'english';
export type CompanySortOrder = 'random' | 'alpha' | 'scale' | 'route';

export interface CompanyRunConfig {
  sectorId: string; // 'all' or sector.id
  playMode: CompanyPlayMode;
  runMode: CompanyRunMode;
  sortOrder: CompanySortOrder;
  count: number;
}

export const COMPANY_SECTORS: CompanySector[] = [
  { id: 'it', name: 'IT', badge: 'IT', color: '#38bdf8' },
  { id: 'tech', name: '테크', badge: '테', color: '#38bdf8' },
  { id: 'major', name: '대기업', badge: '대', color: '#38bdf8' },
  { id: 'finance', name: '금융', badge: '금', color: '#38bdf8' },
  { id: 'retail', name: '유통', badge: '유', color: '#38bdf8' },
  { id: 'food', name: '식품', badge: '식', color: '#38bdf8' },
  { id: 'life', name: '생활', badge: '생', color: '#38bdf8' },
  { id: 'game', name: '게임', badge: '겜', color: '#38bdf8' },
  { id: 'bio', name: '바이오', badge: '바', color: '#38bdf8' },
];

export const ALL_COMPANIES: CompanyItem[] = [
  // IT
  { code: 'C01', name: '네이버', en: 'Naver', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '검색·지도·웹툰을 대표하는 포털 기업', hqLabel: '경기 성남 분당', lat: 37.3596, lng: 127.1052, scaleScore: 98 },
  { code: 'C02', name: '카카오', en: 'Kakao', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '국민 메신저 카카오톡 기반 IT 기업', hqLabel: '제주 제주시', lat: 33.4507, lng: 126.5707, scaleScore: 95 },
  { code: 'C03', name: '배달의민족', en: 'Baemin', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '국내 대표 배달 플랫폼 우아한형제들', hqLabel: '서울 송파', lat: 37.5159, lng: 127.1049, scaleScore: 90 },
  { code: 'C04', name: '당근마켓', en: 'Karrot', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '동네 기반 중고 거래·커뮤니티 앱', hqLabel: '서울 서초', lat: 37.5037, lng: 127.0243, scaleScore: 86 },

  // 테크
  { code: 'C05', name: '삼성전자', en: 'Samsung Electronics', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '세계적인 반도체·스마트폰·가전 기업', hqLabel: '경기 수원 영통', lat: 37.2582, lng: 127.0537, scaleScore: 100 },
  { code: 'C06', name: '에스케이하이닉스', en: 'SK Hynix', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '글로벌 메모리 반도체 선도 기업', hqLabel: '경기 이천', lat: 37.2463, lng: 127.4926, scaleScore: 97 },
  { code: 'C07', name: '엘지전자', en: 'LG Electronics', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '생활가전·TV·전장 대표 글로벌 기업', hqLabel: '서울 영등포 여의도', lat: 37.5215, lng: 126.9296, scaleScore: 96 },
  { code: 'C08', name: '현대모비스', en: 'Hyundai Mobis', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '자동차 핵심 부품 및 자율주행 기술 기업', hqLabel: '서울 강남 역삼', lat: 37.5008, lng: 127.0372, scaleScore: 91 },

  // 대기업
  { code: 'C09', name: '현대자동차', en: 'Hyundai Motor', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '글로벌 완성차 및 모빌리티 대표 기업', hqLabel: '서울 서초 양재', lat: 37.4638, lng: 127.0428, scaleScore: 99 },
  { code: 'C10', name: '기아자동차', en: 'Kia', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '스포티한 디자인의 국내 대표 완성차 브랜드', hqLabel: '서울 서초 양재', lat: 37.4646, lng: 127.0439, scaleScore: 94 },
  { code: 'C11', name: '포스코', en: 'POSCO', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '대한민국 철강·소재 산업을 이끄는 기업', hqLabel: '경북 포항', lat: 36.0085, lng: 129.3812, scaleScore: 95 },
  { code: 'C12', name: '한화', en: 'Hanwha', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '에너지·방산·항공우주 분야 종합 그룹', hqLabel: '서울 중구 청계천', lat: 37.5675, lng: 126.9854, scaleScore: 92 },
  { code: 'C13', name: '두산', en: 'Doosan', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '에너지·기계·로보틱스 전문 기업', hqLabel: '경기 성남 분당', lat: 37.3679, lng: 127.1079, scaleScore: 88 },

  // 금융
  { code: 'C14', name: '토스', en: 'Toss', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '간편 송금·금융 슈퍼앱 비바리퍼블리카', hqLabel: '서울 강남 역삼', lat: 37.4998, lng: 127.0329, scaleScore: 91 },
  { code: 'C15', name: '국민은행', en: 'KB Kookmin Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '국내 대표 시중은행 중 하나', hqLabel: '서울 영등포 여의도', lat: 37.5218, lng: 126.9242, scaleScore: 95 },
  { code: 'C16', name: '신한은행', en: 'Shinhan Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '디지털 금융을 선도하는 시중은행', hqLabel: '서울 중구 태평로', lat: 37.5642, lng: 126.9769, scaleScore: 94 },
  { code: 'C17', name: '하나은행', en: 'Hana Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '외환·자산관리 강점을 가진 은행', hqLabel: '서울 중구 을지로', lat: 37.5666, lng: 126.9822, scaleScore: 93 },
  { code: 'C18', name: '우리은행', en: 'Woori Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '오랜 역사를 지닌 대한민국 대표 은행', hqLabel: '서울 중구 회현', lat: 37.5553, lng: 126.9794, scaleScore: 92 },
  { code: 'C19', name: '카카오뱅크', en: 'KakaoBank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '모바일 중심 대표 인터넷전문은행', hqLabel: '경기 성남 판교', lat: 37.3949, lng: 127.1112, scaleScore: 89 },

  // 유통
  { code: 'C20', name: '쿠팡', en: 'Coupang', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '로켓배송으로 유명한 이커머스 기업', hqLabel: '서울 송파 신천', lat: 37.5152, lng: 127.1014, scaleScore: 96 },
  { code: 'C21', name: '신세계', en: 'Shinsegae', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '백화점·면세점을 운영하는 유통 그룹', hqLabel: '서울 중구 회현', lat: 37.5609, lng: 126.9808, scaleScore: 93 },
  { code: 'C22', name: '이마트', en: 'Emart', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '전국에 매장을 둔 대형마트 브랜드', hqLabel: '서울 중구 봉래', lat: 37.5628, lng: 126.9708, scaleScore: 90 },
  { code: 'C23', name: '올리브영', en: 'Olive Young', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '헬스앤뷰티 스토어 대표 브랜드', hqLabel: '서울 용산 한강대로', lat: 37.5284, lng: 126.9685, scaleScore: 89 },

  // 식품
  { code: 'C24', name: '농심', en: 'Nongshim', category: '식품', sectorId: 'food', sectorName: '식품', desc: '신라면·새우깡으로 유명한 식품 기업', hqLabel: '서울 동작 신대방', lat: 37.4939, lng: 126.9154, scaleScore: 91 },
  { code: 'C25', name: '오뚜기', en: 'Ottogi', category: '식품', sectorId: 'food', sectorName: '식품', desc: '카레·라면·소스 등 국민 식품 기업', hqLabel: '경기 안양 동안', lat: 37.3924, lng: 126.9532, scaleScore: 90 },
  { code: 'C26', name: '오리온', en: 'Orion', category: '식품', sectorId: 'food', sectorName: '식품', desc: '초코파이·포카칩을 만드는 제과 기업', hqLabel: '서울 용산 문배', lat: 37.5364, lng: 126.9682, scaleScore: 88 },
  { code: 'C27', name: '삼양식품', en: 'Samyang Foods', category: '식품', sectorId: 'food', sectorName: '식품', desc: '불닭볶음면으로 글로벌 인기를 얻은 기업', hqLabel: '서울 성북 하월곡', lat: 37.6033, lng: 127.0398, scaleScore: 87 },

  // 생활
  { code: 'C28', name: '아모레퍼시픽', en: 'Amorepacific', category: '생활', sectorId: 'life', sectorName: '생활', desc: '대한민국 대표 화장품·뷰티 기업', hqLabel: '서울 용산 한강대로', lat: 37.5288, lng: 126.9689, scaleScore: 92 },
  { code: 'C29', name: '대한항공', en: 'Korean Air', category: '생활', sectorId: 'life', sectorName: '생활', desc: '대한민국 대표 국적 항공사', hqLabel: '서울 강서 공항동', lat: 37.5608, lng: 126.8142, scaleScore: 95 },
  { code: 'C30', name: '교보문고', en: 'Kyobo Book Centre', category: '생활', sectorId: 'life', sectorName: '생활', desc: '전국 최대 규모의 대형 서점 브랜드', hqLabel: '서울 종로 광화문', lat: 37.5711, lng: 126.9779, scaleScore: 87 },

  // 게임
  { code: 'C31', name: '크래프톤', en: 'Krafton', category: '게임', sectorId: 'game', sectorName: '게임', desc: '배틀그라운드를 개발한 글로벌 게임사', hqLabel: '서울 강남 역삼', lat: 37.4992, lng: 127.0365, scaleScore: 92 },
  { code: 'C32', name: '넥슨', en: 'Nexon', category: '게임', sectorId: 'game', sectorName: '게임', desc: '메이플스토리·던파를 만든 게임 기업', hqLabel: '경기 성남 판교', lat: 37.4021, lng: 127.1032, scaleScore: 93 },
  { code: 'C33', name: '넷마블', en: 'Netmarble', category: '게임', sectorId: 'game', sectorName: '게임', desc: '다양한 모바일 게임을 서비스하는 기업', hqLabel: '서울 구로 구로디지털', lat: 37.4847, lng: 126.8959, scaleScore: 88 },
  { code: 'C34', name: '엔씨소프트', en: 'NCSoft', category: '게임', sectorId: 'game', sectorName: '게임', desc: '리니지 시리즈로 유명한 대표 게임사', hqLabel: '경기 성남 판교', lat: 37.4006, lng: 127.1045, scaleScore: 89 },

  // 바이오
  { code: 'C35', name: '셀트리온', en: 'Celltrion', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '글로벌 바이오시밀러 선도 기업', hqLabel: '인천 연수 송도', lat: 37.3827, lng: 126.6478, scaleScore: 93 },
  { code: 'C36', name: '삼성바이오로직스', en: 'Samsung Biologics', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '세계 최대 규모 바이오 의약품 위탁생산 기업', hqLabel: '인천 연수 송도', lat: 37.3638, lng: 126.6631, scaleScore: 95 },
  { code: 'C37', name: '유한양행', en: 'Yuhan', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '오랜 역사의 대한민국 대표 제약 기업', hqLabel: '서울 동작 대방', lat: 37.5131, lng: 126.9268, scaleScore: 88 },
];

export function resolveCompanyRunList(config: CompanyRunConfig): CompanyItem[] {
  const base =
    config.sectorId === 'all'
      ? [...ALL_COMPANIES]
      : ALL_COMPANIES.filter((c) => c.sectorId === config.sectorId);

  const list = base.length > 0 ? base : [...ALL_COMPANIES];

  if (config.sortOrder === 'random') {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  } else if (config.sortOrder === 'alpha') {
    list.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  } else if (config.sortOrder === 'scale') {
    list.sort((a, b) => b.scaleScore - a.scaleScore);
  }

  const safeCount = Math.max(1, Math.min(list.length, config.count));
  return list.slice(0, safeCount);
}
