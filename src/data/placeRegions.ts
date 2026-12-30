import type { Landmark } from './seoulLandmarks';

export interface PlaceItem extends Landmark {
  regionId: string;
  regionName: string;
  popularity: number; // 1 (lowest) - 100 (highest)
}

export interface PlaceRegion {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  color: string;
  places: PlaceItem[];
}

export type PlacePlayMode = 'typing' | 'quiz';
export type PlaceRunMode = 'normal' | 'memory' | 'english';
export type PlaceSortOrder = 'random' | 'alpha' | 'popular' | 'route';

export interface PlaceRunConfig {
  regionId: string;
  playMode: PlacePlayMode;
  runMode: PlaceRunMode;
  sortOrder: PlaceSortOrder;
  count: number;
}

const makePlaces = (
  regionId: string,
  regionName: string,
  prefix: string,
  rows: [string, string, string, string, number, number, number][]
): PlaceItem[] =>
  rows.map(([name, en, category, desc, lat, lng, popularity], i) => ({
    code: `${prefix}${String(i + 1).padStart(2, '0')}`,
    name,
    en,
    category,
    desc,
    lat,
    lng,
    regionId,
    regionName,
    popularity,
  }));

const SEOUL_PLACES = makePlaces('seoul', '서울특별시', 'S', [
  ['경복궁', 'Gyeongbokgung Palace', '고궁', '조선의 정궁이자 광화문 뒤 대표 궁궐', 37.5796, 126.977, 99],
  ['광화문', 'Gwanghwamun Gate', '역사', '세종대왕·이순신 동상이 이어지는 도심 광장', 37.5759, 126.9768, 95],
  ['북촌한옥마을', 'Bukchon Hanok Village', '전통', '전통 한옥 골목이 이어진 서울 북촌 언덕', 37.5826, 126.983, 93],
  ['인사동', 'Insadong', '문화', '전통 찻집과 공방이 모인 문화 거리', 37.5742, 126.9858, 86],
  ['청계천', 'Cheonggyecheon Stream', '산책', '서울 도심을 가로지르는 도심 생태 하천', 37.5691, 126.9787, 88],
  ['덕수궁', 'Deoksugung Palace', '고궁', '돌담길과 근대 건축이 어우러진 궁궐', 37.5658, 126.9751, 87],
  ['명동', 'Myeongdong', '핫플', '활기찬 거리 음식과 쇼핑의 중심지', 37.5636, 126.9834, 94],
  ['남산서울타워', 'N Seoul Tower', '야경', '서울 전경이 한눈에 내려다보이는 상징 타워', 37.5512, 126.9882, 98],
  ['연남동', 'Yeonnam-dong', '핫플', '경의선숲길을 따라 감성 카페가 모인 거리', 37.5625, 126.9255, 84],
  ['홍대입구', 'Hongdae', '핫플', '버스킹과 개성 있는 상점이 가득한 청춘 거리', 37.5567, 126.9237, 96],
  ['여의도한강공원', 'Yeouido Hangang Park', '공원', '피크닉과 야경 명소로 사랑받는 강변 공원', 37.5284, 126.9343, 92],
  ['반포한강공원', 'Banpo Hangang Park', '야경', '달빛무지개분수가 펼쳐지는 한강 명소', 37.5103, 126.996, 90],
  ['가로수길', 'Garosu-gil', '쇼핑', '은행나무 아래 트렌디한 매장이 줄지은 거리', 37.5209, 127.0229, 85],
  ['서울숲', 'Seoul Forest', '공원', '도심 속 울창한 숲과 산책로가 있는 생태공원', 37.5444, 127.0374, 89],
  ['성수동', 'Seongsu-dong', '핫플', '붉은 벽돌 창고를 개조한 카페·팝업의 성지', 37.5446, 127.056, 97],
  ['롯데월드타워', 'Lotte World Tower', '전망', '잠실 석촌호수 옆 555m 초고층 플레이스', 37.5126, 127.1025, 96],
]);

const BUSAN_PLACES = makePlaces('busan', '부산광역시', 'B', [
  ['해운대', 'Haeundae Beach', '해변', '부산 대표 백사장과 스카이라인이 펼쳐지는 해변', 35.1587, 129.1604, 99],
  ['광안리', 'Gwangalli Beach', '야경', '광안대교 야경과 해변 카페가 어우러진 명소', 35.1532, 129.1186, 97],
  ['감천문화마을', 'Gamcheon Culture Village', '마을', '파스텔 지붕이 계단처럼 펼쳐진 언덕 마을', 35.0975, 129.0106, 94],
  ['남포동', 'Nampo-dong', '핫플', 'BIFF 광장과 국제시장·자갈치시장이 모인 거리', 35.0979, 129.0303, 88],
  ['서면', 'Seomyeon', '쇼핑', '부산 최대 번화가이자 카페·맛집 밀집지', 35.1578, 129.0596, 86],
  ['송정해수욕장', 'Songjeong Beach', '해변', '서핑 명소로 사랑받는 잔잔한 부산 동쪽 해변', 35.1787, 129.1997, 82],
  ['태종대', 'Taejongdae', '자연', '기암절벽과 등대, 푸른 남해가 만나는 명승지', 35.0528, 129.0867, 89],
  ['오륙도', 'Oryukdo Skywalk', '전망', '아찔한 유리 스카이워크에서 내려다보는 바위섬', 35.1011, 129.1243, 84],
]);

const DAEGU_PLACES = makePlaces('daegu', '대구광역시', 'D', [
  ['동성로', 'Dongseongno', '핫플', '대구의 대표 패션·쇼핑·만남의 중심 거리', 35.8693, 128.5956, 92],
  ['수성못', 'Suseong Lake', '야경', '산책로와 분수쇼, 카페가 둘러싼 도심 호수', 35.8278, 128.6174, 90],
  ['서문시장', 'Seomun Market', '시장', '야시장 먹거리로 유명한 대구 최대 전통시장', 35.8689, 128.5809, 91],
  ['김광석길', 'Kim Gwangseok Street', '문화', '벽화와 통기타 선율이 흐르는 감성 골목', 35.8606, 128.6063, 88],
  ['팔공산', 'Palgongsan', '자연', '케이블카와 갓바위로 유명한 대구의 진산', 35.9845, 128.6939, 86],
  ['앞산전망대', 'Apsan Observatory', '야경', '대구 도심이 한눈에 담기는 일몰·야경 명소', 35.8266, 128.5794, 83],
]);

const GYEONGNAM_PLACES = makePlaces('gyeongnam', '경상남도', 'GN', [
  ['통영동피랑', 'Dongpirang Village', '마을', '강구항을 내려다보는 알록달록 벽화 마을', 34.8449, 128.4265, 89],
  ['거제바람의언덕', 'Windy Hill Geoje', '자연', '바다를 마주한 풍차와 탁 트인 잔디 언덕', 34.7466, 128.6634, 92],
  ['진주성', 'Jinjuseong Fortress', '역사', '남강변 촉석루가 아름다운 역사적 성곽', 35.1904, 128.0819, 87],
  ['남해독일마을', 'Namhae German Village', '마을', '붉은 지붕과 남해 바다가 어우러진 이국적 마을', 34.7975, 128.0401, 90],
  ['해인사', 'Haeinsa Temple', '역사', '팔만대장경을 품은 가야산 천년 고찰', 35.8014, 128.0981, 88],
  ['창원용지호수', 'Yongji Lake', '공원', '도심 한가운데 음악분수가 있는 휴식 공원', 35.2314, 128.6789, 80],
]);

const GYEONGBUK_PLACES = makePlaces('gyeongbuk', '경상북도', 'GB', [
  ['불국사', 'Bulguksa Temple', '역사', '신라 불교 예술의 정수가 담긴 유네스코 유산', 35.7899, 129.3321, 95],
  ['첨성대', 'Cheomseongdae', '역사', '동양에서 가장 오래된 천문 관측대', 35.8347, 129.219, 96],
  ['황리단길', 'Hwangnidan-gil', '핫플', '한옥 카페와 소품샵이 줄지은 경주 대표 거리', 35.8375, 129.2096, 94],
  ['안동하회마을', 'Andong Hahoe Village', '전통', '낙동강이 감싸 도는 조선 양반 집성촌', 36.5396, 128.5186, 91],
  ['호미곶', 'Homigot Sunrise Plaza', '명소', '상생의 손 조형물로 유명한 동해 일출 명소', 36.0771, 129.5681, 89],
  ['영덕대게거리', 'Yeongdeok Crab Street', '미식', '강구항을 따라 대게 전문점이 모인 해안 거리', 36.3578, 129.3879, 81],
]);

const JEJU_PLACES = makePlaces('jeju', '제주특별자치도', 'JJ', [
  ['성산일출봉', 'Seongsan Ilchulbong', '자연', '바다 위 거대한 분화구가 장관인 일출 명소', 33.4581, 126.9425, 99],
  ['한라산', 'Hallasan Mountain', '자연', '백록담을 품은 대한민국 최고봉 국립공원', 33.3617, 126.5292, 98],
  ['협재해수욕장', 'Hyeopjae Beach', '해변', '에메랄드빛 물색과 비양도가 보이는 해변', 33.3941, 126.2397, 95],
  ['우도', 'Udo Island', '섬', '땅콩아이스크림과 에메랄드 해안이 매력적인 섬', 33.5044, 126.954, 94],
  ['애월카페거리', 'Aewol Cafe Street', '핫플', '노을과 오션뷰 카페가 이어진 제주 서쪽 해안', 33.4628, 126.3106, 91],
  ['천지연폭포', 'Cheonjiyeon Waterfall', '자연', '하늘과 땅이 만나는 듯한 서귀포 대표 폭포', 33.2469, 126.5544, 88],
]);

const INCHEON_PLACES = makePlaces('incheon', '인천광역시', 'IC', [
  ['송도센트럴파크', 'Songdo Central Park', '공원', '초고층 빌딩과 해수수로가 어우러진 도심 공원', 37.3924, 126.6391, 92],
  ['차이나타운', 'Incheon Chinatown', '핫플', '붉은 패루와 짜장면 거리로 유명한 개항장 명소', 37.4754, 126.6177, 90],
  ['월미도', 'Wolmido Island', '명소', '테마파크와 바다 산책로가 펼쳐진 서해 휴양지', 37.4748, 126.5974, 88],
  ['을왕리해수욕장', 'Eurwangni Beach', '해변', '수도권에서 가까운 붉은 노을 명소 해수욕장', 37.4472, 126.3724, 86],
  ['강화도', 'Ganghwa Island', '역사', '고인돌과 마니산, 갯벌이 어우러진 역사 섬', 37.7465, 126.4879, 85],
]);

const GYEONGGI_PLACES = makePlaces('gyeonggi', '경기도', 'GG', [
  ['수원화성', 'Hwaseong Fortress', '역사', '정조의 효심과 과학기술이 깃든 유네스코 성곽', 37.2872, 127.0124, 95],
  ['에버랜드', 'Everland', '테마', '사파리와 축제로 가득한 대한민국 대표 테마파크', 37.294, 127.2025, 96],
  ['파주헤이리', 'Heyri Art Village', '문화', '예술가들의 갤러리와 카페가 모인 문화 마을', 37.7897, 126.697, 87],
  ['양평두물머리', 'Dumulmeori', '자연', '북한강과 남한강이 만나 물안개가 피는 명소', 37.5335, 127.3168, 93],
  ['가평남이섬', 'Nami Island', '자연', '메타세쿼이아 가로수길로 유명한 호수 위 섬', 37.7912, 127.5256, 94],
  ['행궁동', 'Haenggung-dong', '핫플', '성곽 옆 감성 카페와 공방이 모인 수원 골목', 37.2825, 127.0135, 90],
]);

const GANGWON_PLACES = makePlaces('gangwon', '강원특별자치도', 'GW', [
  ['강릉경포대', 'Gyeongpodae', '해변', '호수와 푸른 동해가 나란히 펼쳐진 관동팔경', 37.7955, 128.8965, 94],
  ['속초해수욕장', 'Sokcho Beach', '해변', '대관람차와 설악산 풍경이 어우러진 동해 해변', 38.1904, 128.6033, 93],
  ['안목해변', 'Anmok Beach', '핫플', '바다를 보며 즐기는 강릉 커피거리의 중심', 37.7729, 128.9475, 92],
  ['대관령양떼목장', 'Daegwallyeong Farm', '자연', '초원 위 양 떼가 노니는 이국적인 고원 목장', 37.6889, 128.7536, 91],
  ['설악산', 'Seoraksan', '자연', '울산바위와 단풍으로 이름난 대한민국 명산', 38.1191, 128.4656, 97],
  ['춘천명동', 'Chuncheon Myeongdong', '미식', '닭갈비 골목이 이어지는 춘천 대표 도심 거리', 37.8794, 127.7279, 86],
]);

export const PLACE_REGIONS: PlaceRegion[] = [
  { id: 'seoul', name: '서울특별시', shortName: '서울', badge: '서', color: '#f59e0b', places: SEOUL_PLACES },
  { id: 'busan', name: '부산광역시', shortName: '부산', badge: '부', color: '#f59e0b', places: BUSAN_PLACES },
  { id: 'daegu', name: '대구광역시', shortName: '대구', badge: '대', color: '#f59e0b', places: DAEGU_PLACES },
  { id: 'gyeongnam', name: '경상남도', shortName: '경남', badge: '경', color: '#f59e0b', places: GYEONGNAM_PLACES },
  { id: 'gyeongbuk', name: '경상북도', shortName: '경북', badge: '북', color: '#f59e0b', places: GYEONGBUK_PLACES },
  { id: 'jeju', name: '제주특별자치도', shortName: '제주', badge: '제', color: '#f59e0b', places: JEJU_PLACES },
  { id: 'incheon', name: '인천광역시', shortName: '인천', badge: '인', color: '#f59e0b', places: INCHEON_PLACES },
  { id: 'gyeonggi', name: '경기도', shortName: '경기', badge: '기', color: '#f59e0b', places: GYEONGGI_PLACES },
  { id: 'gangwon', name: '강원특별자치도', shortName: '강원', badge: '강', color: '#f59e0b', places: GANGWON_PLACES },
];

export const ALL_PLACES: PlaceItem[] = PLACE_REGIONS.flatMap((r) => r.places);

export function resolvePlaceRunList(config: PlaceRunConfig): PlaceItem[] {
  const base =
    config.regionId === 'all'
      ? [...ALL_PLACES]
      : [...(PLACE_REGIONS.find((r) => r.id === config.regionId)?.places ?? SEOUL_PLACES)];

  let sorted = base;
  if (config.sortOrder === 'random') {
    for (let i = sorted.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    }
  } else if (config.sortOrder === 'alpha') {
    sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  } else if (config.sortOrder === 'popular') {
    sorted.sort((a, b) => b.popularity - a.popularity);
  }
  // 'route' keeps the curated travel order

  const safeCount = Math.max(1, Math.min(sorted.length, config.count));
  return sorted.slice(0, safeCount);
}
