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

// Exactly 100 Korean companies across 9 sectors
export const ALL_COMPANIES: CompanyItem[] = [
  // IT (12)
  { code: 'C001', name: '네이버', en: 'Naver', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '검색·지도·웹툰을 대표하는 포털 기업', hqLabel: '경기 성남 분당', lat: 37.3596, lng: 127.1052, scaleScore: 98 },
  { code: 'C002', name: '카카오', en: 'Kakao', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '국민 메신저 카카오톡 기반 IT 기업', hqLabel: '제주 제주시', lat: 33.4507, lng: 126.5707, scaleScore: 95 },
  { code: 'C003', name: '배달의민족', en: 'Baemin', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '국내 대표 배달 플랫폼 우아한형제들', hqLabel: '서울 송파', lat: 37.5159, lng: 127.1049, scaleScore: 90 },
  { code: 'C004', name: '당근마켓', en: 'Karrot', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '동네 기반 중고 거래·커뮤니티 앱', hqLabel: '서울 서초', lat: 37.5037, lng: 127.0243, scaleScore: 86 },
  { code: 'C005', name: '야놀자', en: 'Yanolja', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '여행·숙박·레저 글로벌 여가 플랫폼', hqLabel: '서울 강남 삼성', lat: 37.5082, lng: 127.0628, scaleScore: 85 },
  { code: 'C006', name: '직방', en: 'Zigbang', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '부동산 정보·스마트홈 프롭테크 기업', hqLabel: '서울 강남 역삼', lat: 37.4981, lng: 127.0342, scaleScore: 78 },
  { code: 'C007', name: '쏘카', en: 'Socar', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '카셰어링·모빌리티 플랫폼 대표 기업', hqLabel: '제주 제주시', lat: 33.4945, lng: 126.5312, scaleScore: 80 },
  { code: 'C008', name: '리디', en: 'Ridi', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '전자책·웹툰·웹소설 콘텐츠 플랫폼', hqLabel: '서울 강남 역삼', lat: 37.4995, lng: 127.0378, scaleScore: 76 },
  { code: 'C009', name: '안랩', en: 'AhnLab', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: 'V3로 유명한 대한민국 대표 보안 기업', hqLabel: '경기 성남 판교', lat: 37.4029, lng: 127.1059, scaleScore: 82 },
  { code: 'C010', name: '한글과컴퓨터', en: 'Hancom', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '아래아한글 오피스 소프트웨어 기업', hqLabel: '경기 성남 분당', lat: 37.4018, lng: 127.1086, scaleScore: 80 },
  { code: 'C011', name: '더존비즈온', en: 'Douzone Bizon', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '기업용 ERP·클라우드 솔루션 기업', hqLabel: '강원 춘천', lat: 37.8266, lng: 127.7476, scaleScore: 79 },
  { code: 'C012', name: '왓챠', en: 'Watcha', category: 'IT', sectorId: 'it', sectorName: 'IT', desc: '영화 추천·OTT 스트리밍 스타트업', hqLabel: '서울 서초', lat: 37.4956, lng: 127.0289, scaleScore: 74 },

  // 테크 (11)
  { code: 'C013', name: '삼성전자', en: 'Samsung Electronics', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '세계적인 반도체·스마트폰·가전 기업', hqLabel: '경기 수원 영통', lat: 37.2582, lng: 127.0537, scaleScore: 100 },
  { code: 'C014', name: '에스케이하이닉스', en: 'SK Hynix', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '글로벌 메모리 반도체 선도 기업', hqLabel: '경기 이천', lat: 37.2463, lng: 127.4926, scaleScore: 97 },
  { code: 'C015', name: '엘지전자', en: 'LG Electronics', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '생활가전·TV·전장 대표 글로벌 기업', hqLabel: '서울 영등포 여의도', lat: 37.5215, lng: 126.9296, scaleScore: 96 },
  { code: 'C016', name: '현대모비스', en: 'Hyundai Mobis', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '자동차 핵심 부품 및 자율주행 기술 기업', hqLabel: '서울 강남 역삼', lat: 37.5008, lng: 127.0372, scaleScore: 91 },
  { code: 'C017', name: '삼성전기', en: 'Samsung Electro', category: '테크', sectorId: 'tech', sectorName: '테크', desc: 'MLCC·카메라 모듈 전자부품 핵심 기업', hqLabel: '경기 수원 영통', lat: 37.2564, lng: 127.0512, scaleScore: 89 },
  { code: 'C018', name: '엘지디스플레이', en: 'LG Display', category: '테크', sectorId: 'tech', sectorName: '테크', desc: 'OLED·LCD 디스플레이 패널 제조 기업', hqLabel: '서울 영등포 여의도', lat: 37.5221, lng: 126.9301, scaleScore: 88 },
  { code: 'C019', name: '삼성SDI', en: 'Samsung SDI', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '전기차 배터리·에너지 저장 장치 기업', hqLabel: '경기 용인 기흥', lat: 37.2266, lng: 127.1058, scaleScore: 90 },
  { code: 'C020', name: '엘지에너지솔루션', en: 'LG Energy Solution', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '글로벌 전기차 이차전지 선도 기업', hqLabel: '서울 영등포 여의도', lat: 37.5256, lng: 126.9248, scaleScore: 93 },
  { code: 'C021', name: '엘지이노텍', en: 'LG Innotek', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '광학솔루션·반도체 기판 부품 기업', hqLabel: '서울 강서 마곡', lat: 37.5625, lng: 126.8289, scaleScore: 86 },
  { code: 'C022', name: '삼성SDS', en: 'Samsung SDS', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '클라우드·물류·기업 IT 서비스 대표 기업', hqLabel: '서울 송파 신천', lat: 37.5159, lng: 127.1008, scaleScore: 87 },
  { code: 'C023', name: '두산로보틱스', en: 'Doosan Robotics', category: '테크', sectorId: 'tech', sectorName: '테크', desc: '협동로봇 분야를 선도하는 국내 로봇 기업', hqLabel: '경기 수원 권선', lat: 37.2485, lng: 127.0012, scaleScore: 82 },

  // 대기업 (13)
  { code: 'C024', name: '현대자동차', en: 'Hyundai Motor', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '글로벌 완성차 및 모빌리티 대표 기업', hqLabel: '서울 서초 양재', lat: 37.4638, lng: 127.0428, scaleScore: 99 },
  { code: 'C025', name: '기아자동차', en: 'Kia', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '스포티한 디자인의 국내 대표 완성차 브랜드', hqLabel: '서울 서초 양재', lat: 37.4646, lng: 127.0439, scaleScore: 94 },
  { code: 'C026', name: '포스코', en: 'POSCO', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '대한민국 철강·소재 산업을 이끄는 기업', hqLabel: '경북 포항', lat: 36.0085, lng: 129.3812, scaleScore: 95 },
  { code: 'C027', name: '한화', en: 'Hanwha', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '에너지·방산·항공우주 분야 종합 그룹', hqLabel: '서울 중구 청계천', lat: 37.5675, lng: 126.9854, scaleScore: 92 },
  { code: 'C028', name: '두산', en: 'Doosan', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '에너지·기계·로보틱스 전문 기업', hqLabel: '경기 성남 분당', lat: 37.3679, lng: 127.1079, scaleScore: 88 },
  { code: 'C029', name: '에스케이텔레콤', en: 'SK Telecom', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '이동통신과 AI 기술을 이끄는 통신 기업', hqLabel: '서울 중구 을지로', lat: 37.5663, lng: 126.9851, scaleScore: 93 },
  { code: 'C030', name: '케이티', en: 'KT', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '유무선 통신과 디지털 인프라 대표 기업', hqLabel: '경기 성남 분당', lat: 37.3589, lng: 127.1154, scaleScore: 91 },
  { code: 'C031', name: '엘지유플러스', en: 'LG Uplus', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: 'IPTV·통신 서비스를 제공하는 이동통신사', hqLabel: '서울 용산 한강로', lat: 37.5298, lng: 126.9682, scaleScore: 88 },
  { code: 'C032', name: '지에스칼텍스', en: 'GS Caltex', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '정유·석유화학 분야 대표 에너지 기업', hqLabel: '서울 강남 역삼', lat: 37.5015, lng: 127.0375, scaleScore: 90 },
  { code: 'C033', name: '현대중공업', en: 'HD Hyundai Heavy', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '세계 최고 수준의 조선·해양플랜트 기업', hqLabel: '울산 동구', lat: 35.5125, lng: 129.4398, scaleScore: 92 },
  { code: 'C034', name: '한국전력공사', en: 'KEPCO', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '대한민국 전력 공급을 책임지는 공기업', hqLabel: '전남 나주', lat: 35.0166, lng: 126.7845, scaleScore: 91 },
  { code: 'C035', name: '롯데케미칼', en: 'Lotte Chemical', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '글로벌 석유화학·첨단소재 제조 기업', hqLabel: '서울 송파 신천', lat: 37.5126, lng: 127.1025, scaleScore: 87 },
  { code: 'C036', name: '한진', en: 'Hanjin', category: '대기업', sectorId: 'major', sectorName: '대기업', desc: '육운·택배·해운 종합 물류 대표 그룹', hqLabel: '서울 중구 소공', lat: 37.5625, lng: 126.9765, scaleScore: 85 },

  // 금융 (13)
  { code: 'C037', name: '토스', en: 'Toss', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '간편 송금·금융 슈퍼앱 비바리퍼블리카', hqLabel: '서울 강남 역삼', lat: 37.4998, lng: 127.0329, scaleScore: 91 },
  { code: 'C038', name: '국민은행', en: 'KB Kookmin Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '국내 대표 시중은행 중 하나', hqLabel: '서울 영등포 여의도', lat: 37.5218, lng: 126.9242, scaleScore: 95 },
  { code: 'C039', name: '신한은행', en: 'Shinhan Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '디지털 금융을 선도하는 시중은행', hqLabel: '서울 중구 태평로', lat: 37.5642, lng: 126.9769, scaleScore: 94 },
  { code: 'C040', name: '하나은행', en: 'Hana Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '외환·자산관리 강점을 가진 은행', hqLabel: '서울 중구 을지로', lat: 37.5666, lng: 126.9822, scaleScore: 93 },
  { code: 'C041', name: '우리은행', en: 'Woori Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '오랜 역사를 지닌 대한민국 대표 은행', hqLabel: '서울 중구 회현', lat: 37.5553, lng: 126.9794, scaleScore: 92 },
  { code: 'C042', name: '카카오뱅크', en: 'KakaoBank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '모바일 중심 대표 인터넷전문은행', hqLabel: '경기 성남 판교', lat: 37.3949, lng: 127.1112, scaleScore: 89 },
  { code: 'C043', name: '농협은행', en: 'NH NongHyup Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '전국 최대 영업망을 갖춘 대표 금융기관', hqLabel: '서울 중구 통일로', lat: 37.5665, lng: 126.9682, scaleScore: 92 },
  { code: 'C044', name: '기업은행', en: 'IBK Bank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '중소기업 지원에 특화된 국책은행', hqLabel: '서울 중구 을지로', lat: 37.5662, lng: 126.9875, scaleScore: 89 },
  { code: 'C045', name: '삼성생명', en: 'Samsung Life', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '대한민국 최대 규모의 생명보험 기업', hqLabel: '서울 서초 서초동', lat: 37.4969, lng: 127.0265, scaleScore: 91 },
  { code: 'C046', name: '삼성화재', en: 'Samsung Fire', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '자동차·화재보험을 대표하는 손해보험사', hqLabel: '서울 서초 서초동', lat: 37.4962, lng: 127.0258, scaleScore: 89 },
  { code: 'C047', name: '미래에셋증권', en: 'Mirae Asset', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '글로벌 투자·자산관리를 이끄는 증권사', hqLabel: '서울 중구 을지로', lat: 37.5668, lng: 126.9845, scaleScore: 88 },
  { code: 'C048', name: '케이뱅크', en: 'Kbank', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '대한민국 제1호 인터넷전문은행', hqLabel: '서울 중구 을지로', lat: 37.5665, lng: 126.9882, scaleScore: 82 },
  { code: 'C049', name: '현대카드', en: 'Hyundai Card', category: '금융', sectorId: 'finance', sectorName: '금융', desc: '디자인과 문화 마케팅으로 유명한 카드사', hqLabel: '서울 영등포 여의도', lat: 37.5292, lng: 126.9218, scaleScore: 87 },

  // 유통 (11)
  { code: 'C050', name: '쿠팡', en: 'Coupang', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '로켓배송으로 유명한 이커머스 기업', hqLabel: '서울 송파 신천', lat: 37.5152, lng: 127.1014, scaleScore: 96 },
  { code: 'C051', name: '신세계', en: 'Shinsegae', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '백화점·면세점을 운영하는 유통 그룹', hqLabel: '서울 중구 회현', lat: 37.5609, lng: 126.9808, scaleScore: 93 },
  { code: 'C052', name: '이마트', en: 'Emart', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '전국에 매장을 둔 대형마트 브랜드', hqLabel: '서울 중구 봉래', lat: 37.5628, lng: 126.9708, scaleScore: 90 },
  { code: 'C053', name: '올리브영', en: 'Olive Young', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '헬스앤뷰티 스토어 대표 브랜드', hqLabel: '서울 용산 한강대로', lat: 37.5284, lng: 126.9685, scaleScore: 89 },
  { code: 'C054', name: '롯데쇼핑', en: 'Lotte Shopping', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '백화점·마트·슈퍼를 운영하는 종합 유통사', hqLabel: '서울 중구 소공', lat: 37.5648, lng: 126.9815, scaleScore: 91 },
  { code: 'C055', name: '현대백화점', en: 'Hyundai Dept', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '더현대서울로 유명한 프리미엄 유통 기업', hqLabel: '서울 강남 삼성', lat: 37.5089, lng: 127.0602, scaleScore: 89 },
  { code: 'C056', name: '지에스리테일', en: 'GS Retail', category: '유통', sectorId: 'retail', sectorName: '유통', desc: 'GS25 편의점을 운영하는 종합 유통 기업', hqLabel: '서울 강남 역삼', lat: 37.5019, lng: 127.0372, scaleScore: 88 },
  { code: 'C057', name: '비지에프리테일', en: 'BGF Retail', category: '유통', sectorId: 'retail', sectorName: '유통', desc: 'CU 편의점을 운영하는 대표 유통 기업', hqLabel: '서울 강남 삼성', lat: 37.5065, lng: 127.0548, scaleScore: 87 },
  { code: 'C058', name: '다이소', en: 'Daiso Korea', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '균일가 생활용품으로 사랑받는 유통 브랜드', hqLabel: '서울 강남 도곡', lat: 37.4872, lng: 127.0468, scaleScore: 88 },
  { code: 'C059', name: '무신사', en: 'Musinsa', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '성수동 기반 대한민국 대표 패션 플랫폼', hqLabel: '서울 성동 성수', lat: 37.5428, lng: 127.0558, scaleScore: 86 },
  { code: 'C060', name: '마켓컬리', en: 'Kurly', category: '유통', sectorId: 'retail', sectorName: '유통', desc: '새벽배송으로 인기를 끈 식품·뷰티 커머스', hqLabel: '서울 강남 역삼', lat: 37.5042, lng: 127.0416, scaleScore: 84 },

  // 식품 (12)
  { code: 'C061', name: '농심', en: 'Nongshim', category: '식품', sectorId: 'food', sectorName: '식품', desc: '신라면·새우깡으로 유명한 식품 기업', hqLabel: '서울 동작 신대방', lat: 37.4939, lng: 126.9154, scaleScore: 91 },
  { code: 'C062', name: '오뚜기', en: 'Ottogi', category: '식품', sectorId: 'food', sectorName: '식품', desc: '카레·라면·소스 등 국민 식품 기업', hqLabel: '경기 안양 동안', lat: 37.3924, lng: 126.9532, scaleScore: 90 },
  { code: 'C063', name: '오리온', en: 'Orion', category: '식품', sectorId: 'food', sectorName: '식품', desc: '초코파이·포카칩을 만드는 제과 기업', hqLabel: '서울 용산 문배', lat: 37.5364, lng: 126.9682, scaleScore: 88 },
  { code: 'C064', name: '삼양식품', en: 'Samyang Foods', category: '식품', sectorId: 'food', sectorName: '식품', desc: '불닭볶음면으로 글로벌 인기를 얻은 기업', hqLabel: '서울 성북 하월곡', lat: 37.6033, lng: 127.0398, scaleScore: 87 },
  { code: 'C065', name: '씨제이제일제당', en: 'CJ CheilJedang', category: '식품', sectorId: 'food', sectorName: '식품', desc: '비비고·햇반을 만든 대한민국 대표 식품사', hqLabel: '서울 중구 쌍림', lat: 37.5642, lng: 127.0031, scaleScore: 93 },
  { code: 'C066', name: '롯데웰푸드', en: 'Lotte Wellfood', category: '식품', sectorId: 'food', sectorName: '식품', desc: '빼빼로·가나초콜릿 등 대표 종합 제과사', hqLabel: '서울 영등포 양평', lat: 37.5295, lng: 126.8891, scaleScore: 89 },
  { code: 'C067', name: '빙그레', en: 'Binggrae', category: '식품', sectorId: 'food', sectorName: '식품', desc: '바나나맛우유·메로나를 만든 인기 유가공 기업', hqLabel: '경기 남양주', lat: 37.6085, lng: 127.1636, scaleScore: 86 },
  { code: 'C068', name: '해태제과', en: 'Haitai Confectionery', category: '식품', sectorId: 'food', sectorName: '식품', desc: '허니버터칩·홈런볼을 만드는 제과 기업', hqLabel: '서울 용산 남영', lat: 37.5416, lng: 126.9718, scaleScore: 84 },
  { code: 'C069', name: '크라운제과', en: 'Crown Confectionery', category: '식품', sectorId: 'food', sectorName: '식품', desc: '쿠쿠다스·마이쮸로 친숙한 전통 제과사', hqLabel: '서울 용산 남영', lat: 37.5412, lng: 126.9722, scaleScore: 81 },
  { code: 'C070', name: '동원그룹', en: 'Dongwon', category: '식품', sectorId: 'food', sectorName: '식품', desc: '동원참치와 종합 식품·물류를 이끄는 기업', hqLabel: '서울 서초 양재', lat: 37.4682, lng: 127.0412, scaleScore: 86 },
  { code: 'C071', name: '풀무원', en: 'Pulmuone', category: '식품', sectorId: 'food', sectorName: '식품', desc: '두부·건강식품으로 유명한 바른먹거리 기업', hqLabel: '서울 강남 수서', lat: 37.4876, lng: 127.1012, scaleScore: 85 },
  { code: 'C072', name: 'SPC삼립', en: 'SPC Samlip', category: '식품', sectorId: 'food', sectorName: '식품', desc: '파리바게뜨·호빵 등 대표 베이커리 식품사', hqLabel: '경기 시흥', lat: 37.3389, lng: 126.7365, scaleScore: 85 },

  // 생활 (10)
  { code: 'C073', name: '아모레퍼시픽', en: 'Amorepacific', category: '생활', sectorId: 'life', sectorName: '생활', desc: '대한민국 대표 화장품·뷰티 기업', hqLabel: '서울 용산 한강대로', lat: 37.5288, lng: 126.9689, scaleScore: 92 },
  { code: 'C074', name: '대한항공', en: 'Korean Air', category: '생활', sectorId: 'life', sectorName: '생활', desc: '대한민국 대표 국적 항공사', hqLabel: '서울 강서 공항동', lat: 37.5608, lng: 126.8142, scaleScore: 95 },
  { code: 'C075', name: '교보문고', en: 'Kyobo Book Centre', category: '생활', sectorId: 'life', sectorName: '생활', desc: '전국 최대 규모의 대형 서점 브랜드', hqLabel: '서울 종로 광화문', lat: 37.5711, lng: 126.9779, scaleScore: 87 },
  { code: 'C076', name: '엘지생활건강', en: 'LG H&H', category: '생활', sectorId: 'life', sectorName: '생활', desc: '화장품·생활용품·음료를 아우르는 대표 기업', hqLabel: '서울 종로 새문안로', lat: 37.5702, lng: 126.9721, scaleScore: 90 },
  { code: 'C077', name: '아시아나항공', en: 'Asiana Airlines', category: '생활', sectorId: 'life', sectorName: '생활', desc: '국내 대표 국제·국내선 항공사', hqLabel: '서울 강서 오쇠', lat: 37.5542, lng: 126.8012, scaleScore: 88 },
  { code: 'C078', name: '제주항공', en: 'Jeju Air', category: '생활', sectorId: 'life', sectorName: '생활', desc: '대한민국 대표 저비용 항공사', hqLabel: '제주 제주시', lat: 33.4996, lng: 126.5312, scaleScore: 82 },
  { code: 'C079', name: '코웨이', en: 'Coway', category: '생활', sectorId: 'life', sectorName: '생활', desc: '정수기·공기청정기 환경가전 렌탈 대표 기업', hqLabel: '서울 구로 구로디지털', lat: 37.4848, lng: 126.8961, scaleScore: 85 },
  { code: 'C080', name: '한샘', en: 'Hanssem', category: '생활', sectorId: 'life', sectorName: '생활', desc: '주방·인테리어 가구를 대표하는 홈퍼니싱 기업', hqLabel: '서울 마포 상암', lat: 37.5785, lng: 126.8891, scaleScore: 83 },
  { code: 'C081', name: '시몬스', en: 'Simmons Korea', category: '생활', sectorId: 'life', sectorName: '생활', desc: '침대·매트리스로 유명한 수면 전문 브랜드', hqLabel: '경기 이천', lat: 37.2742, lng: 127.4389, scaleScore: 80 },
  { code: 'C082', name: '유한킴벌리', en: 'Yuhan-Kimberly', category: '생활', sectorId: 'life', sectorName: '생활', desc: '크리넥스·하기스 등 생활용품 대표 기업', hqLabel: '서울 송파 신천', lat: 37.5152, lng: 127.1028, scaleScore: 84 },

  // 게임 (9)
  { code: 'C083', name: '크래프톤', en: 'Krafton', category: '게임', sectorId: 'game', sectorName: '게임', desc: '배틀그라운드를 개발한 글로벌 게임사', hqLabel: '서울 강남 역삼', lat: 37.4992, lng: 127.0365, scaleScore: 92 },
  { code: 'C084', name: '넥슨', en: 'Nexon', category: '게임', sectorId: 'game', sectorName: '게임', desc: '메이플스토리·던파를 만든 게임 기업', hqLabel: '경기 성남 판교', lat: 37.4021, lng: 127.1032, scaleScore: 93 },
  { code: 'C085', name: '넷마블', en: 'Netmarble', category: '게임', sectorId: 'game', sectorName: '게임', desc: '다양한 모바일 게임을 서비스하는 기업', hqLabel: '서울 구로 구로디지털', lat: 37.4847, lng: 126.8959, scaleScore: 88 },
  { code: 'C086', name: '엔씨소프트', en: 'NCSoft', category: '게임', sectorId: 'game', sectorName: '게임', desc: '리니지 시리즈로 유명한 대표 게임사', hqLabel: '경기 성남 판교', lat: 37.4006, lng: 127.1045, scaleScore: 89 },
  { code: 'C087', name: '펄어비스', en: 'Pearl Abyss', category: '게임', sectorId: 'game', sectorName: '게임', desc: '검은사막으로 세계적 인기를 얻은 개발사', hqLabel: '경기 과천', lat: 37.4285, lng: 126.9891, scaleScore: 83 },
  { code: 'C088', name: '스마일게이트', en: 'Smilegate', category: '게임', sectorId: 'game', sectorName: '게임', desc: '로스트아크·크로스파이어를 만든 게임사', hqLabel: '경기 성남 판교', lat: 37.4028, lng: 127.1041, scaleScore: 87 },
  { code: 'C089', name: '카카오게임즈', en: 'Kakao Games', category: '게임', sectorId: 'game', sectorName: '게임', desc: '오딘·우마무스메 등을 서비스하는 퍼블리셔', hqLabel: '경기 성남 판교', lat: 37.3958, lng: 127.1105, scaleScore: 84 },
  { code: 'C090', name: '컴투스', en: 'Com2uS', category: '게임', sectorId: 'game', sectorName: '게임', desc: '서머너즈 워로 유명한 모바일 게임사', hqLabel: '서울 금천 가산', lat: 37.4794, lng: 126.8825, scaleScore: 81 },
  { code: 'C091', name: '네오위즈', en: 'Neowiz', category: '게임', sectorId: 'game', sectorName: '게임', desc: 'P의 거짓 등 콘솔·PC 게임 명가', hqLabel: '경기 성남 판교', lat: 37.4012, lng: 127.1088, scaleScore: 80 },

  // 바이오 (9)
  { code: 'C092', name: '셀트리온', en: 'Celltrion', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '글로벌 바이오시밀러 선도 기업', hqLabel: '인천 연수 송도', lat: 37.3827, lng: 126.6478, scaleScore: 93 },
  { code: 'C093', name: '삼성바이오로직스', en: 'Samsung Biologics', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '세계 최대 규모 바이오 의약품 위탁생산 기업', hqLabel: '인천 연수 송도', lat: 37.3638, lng: 126.6631, scaleScore: 95 },
  { code: 'C094', name: '유한양행', en: 'Yuhan', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '오랜 역사의 대한민국 대표 제약 기업', hqLabel: '서울 동작 대방', lat: 37.5131, lng: 126.9268, scaleScore: 88 },
  { code: 'C095', name: '한미약품', en: 'Hanmi Pharm', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '신약 연구개발 투자가 활발한 제약사', hqLabel: '서울 송파 방이', lat: 37.5162, lng: 127.1154, scaleScore: 86 },
  { code: 'C096', name: '종근당', en: 'Chong Kun Dang', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '종 모양 심볼로 친숙한 전통 제약 기업', hqLabel: '서울 서대문 충정로', lat: 37.5601, lng: 126.9636, scaleScore: 84 },
  { code: 'C097', name: '녹십자', en: 'GC Biopharma', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '백신과 혈액제제 분야에 강한 바이오 기업', hqLabel: '경기 용인 기흥', lat: 37.2742, lng: 127.1154, scaleScore: 85 },
  { code: 'C098', name: '대웅제약', en: 'Daewoong Pharm', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '우루사·신약 개발로 유명한 글로벌 제약사', hqLabel: '서울 강남 삼성', lat: 37.5085, lng: 127.0589, scaleScore: 84 },
  { code: 'C099', name: '동아제약', en: 'Dong-A Pharm', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '박카스로 대한민국을 대표하는 제약사', hqLabel: '서울 동대문 용두', lat: 37.5754, lng: 127.0289, scaleScore: 86 },
  { code: 'C100', name: '에스케이바이오팜', en: 'SK Biopharm', category: '바이오', sectorId: 'bio', sectorName: '바이오', desc: '중추신경계 신약을 개발하는 바이오 기업', hqLabel: '경기 성남 판교', lat: 37.4025, lng: 127.1072, scaleScore: 83 },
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
