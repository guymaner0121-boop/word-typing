import type { Landmark } from './seoulLandmarks';

export type ExploreTopicId = 'highway' | 'mountain' | 'market';
export type ExplorePlayMode = 'typing' | 'quiz';
export type ExploreRunMode = 'normal' | 'memory' | 'english';
export type ExploreSortOrder = 'random' | 'alpha' | 'route';

export interface ExploreRunConfig {
  topicId: ExploreTopicId;
  groupId: string; // 'all' or group id
  playMode: ExplorePlayMode;
  runMode: ExploreRunMode;
  sortOrder: ExploreSortOrder;
  count: number;
}

export interface ExploreGroup {
  id: string;
  name: string;
  count: number;
}

export interface ExploreTopicCourse {
  id: string;
  topicId: ExploreTopicId;
  topicLabel: string;
  allTitle: string;
  name: string;
  subtitle: string;
  badge: string;
  color: string;
  colorSoft: string;
  colorBorder: string;
  btnText: string;
  groupLabel: string;
  landmarks: Landmark[];
}

const makeItems = (
  prefix: string,
  rows: [string, string, string, string, string, number, number][]
): Landmark[] =>
  rows.map(([name, en, category, hqLabel, desc, lat, lng], idx) => ({
    code: `${prefix}${String(idx + 1).padStart(2, '0')}`,
    name,
    en,
    category,
    hqLabel,
    desc,
    lat,
    lng,
  }));

export const HIGHWAY_COURSE: ExploreTopicCourse = {
  id: 'highway-korea',
  topicId: 'highway',
  topicLabel: '고속도로',
  allTitle: '전국 휴게소',
  name: '전국 휴게소 투어',
  subtitle: '경부·영동·서해안 대표 휴게소 12곳',
  badge: '휴',
  color: '#818cf8',
  colorSoft: 'rgba(129, 140, 248, 0.18)',
  colorBorder: 'rgba(129, 140, 248, 0.55)',
  btnText: '#ffffff',
  groupLabel: '노선',
  landmarks: makeItems('HW', [
    ['서울만남의광장', 'Seoul Meeting Plaza', '경부선', '서울 서초', '말죽거리 소고기국밥으로 유명한 출발 휴게소', 37.4596, 127.0424],
    ['죽전휴게소', 'Jukjeon Rest Area', '경부선', '경기 용인', '도심형 휴게소로 접근성이 좋은 경부선 쉼터', 37.3324, 127.1046],
    ['안성휴게소', 'Anseong Rest Area', '경부선', '경기 안성', '소떡소떡 원조로 이름난 인기 휴게소', 37.0789, 127.1526],
    ['천안삼거리휴게소', 'Cheonan Samgeori', '경부선', '충남 천안', '호두과자와 넓은 잔디 광장이 반기는 곳', 36.7918, 127.1674],
    ['금강휴게소', 'Geumgang Rest Area', '경부선', '충북 옥천', '탁 트인 금강 절경과 도리뱅뱅이 맛집', 36.2779, 127.6746],
    ['추풍령휴게소', 'Chupungnyeong', '경부선', '경북 김천', '대한민국 최초의 고속도로 휴게소', 36.2191, 128.0067],
    ['칠곡휴게소', 'Chilgok Rest Area', '경부선', '경북 칠곡', '대구·경북을 잇는 대표 먹거리 휴게소', 35.9949, 128.4316],
    ['행담도휴게소', 'Haengdamdo', '서해안선', '충남 당진', '서해대교 위 바다를 품은 섬 휴게소', 36.9428, 126.8091],
    ['덕평자연휴게소', 'Deokpyeong Eco', '영동선', '경기 이천', '산책로와 정원이 어우러진 자연 친화 휴게소', 37.2435, 127.3863],
    ['여주휴게소', 'Yeoju Rest Area', '영동선', '경기 여주', '여주쌀 비빔밥과 도자기 테마 휴게소', 37.2498, 127.5715],
    ['횡성휴게소', 'Hoengseong Rest Area', '영동선', '강원 횡성', '횡성 한우떡더덕스테이크로 유명한 명소', 37.4567, 127.9973],
    ['평창휴게소', 'Pyeongchang Rest Area', '영동선', '강원 평창', '대관령으로 향하는 길목의 고원 휴게소', 37.5568, 128.4633],
  ]),
};

export const MOUNTAIN_COURSE: ExploreTopicCourse = {
  id: 'mountain-korea',
  topicId: 'mountain',
  topicLabel: '마운틴',
  allTitle: '전국 산',
  name: '대한민국 명산 투어',
  subtitle: '전국 국립공원·대표 명산 14곳',
  badge: '산',
  color: '#22c55e',
  colorSoft: 'rgba(34, 197, 94, 0.18)',
  colorBorder: 'rgba(34, 197, 94, 0.55)',
  btnText: '#052e16',
  groupLabel: '지역',
  landmarks: makeItems('MT', [
    ['북한산', 'Bukhansan', '서울·경기', '해발 836m', '백운대와 도심 전망이 펼쳐지는 서울의 명산', 37.6584, 126.978],
    ['관악산', 'Gwanaksan', '서울·경기', '해발 632m', '연주대 바위 절경이 돋보이는 수도권 대표 산', 37.445, 126.964],
    ['도봉산', 'Dobongsan', '서울·경기', '해발 740m', '자운봉 기암괴석이 장관인 북부 명산', 37.6989, 127.0156],
    ['설악산', 'Seoraksan', '강원특별자치도', '해발 1,708m', '울산바위와 대청봉 단풍이 아름다운 명산', 38.1191, 128.4656],
    ['오대산', 'Odaesan', '강원특별자치도', '해발 1,563m', '월정사 전나무 숲길이 유명한 국립공원', 37.7985, 128.5446],
    ['치악산', 'Chiaksan', '강원특별자치도', '해발 1,288m', '비로봉 돌탑이 인상적인 웅장한 산세', 37.3652, 128.0558],
    ['태백산', 'Taebaeksan', '강원특별자치도', '해발 1,567m', '겨울 상고대와 일출로 사랑받는 민족의 영산', 37.0956, 128.9163],
    ['소백산', 'Sobaeksan', '충북·경북', '해발 1,439m', '연화봉 철쭉과 탁 트인 능선이 멋진 명산', 36.9574, 128.4856],
    ['속리산', 'Songnisan', '충북·경북', '해발 1,058m', '법주사와 문장대가 유명한 호서 제일 명산', 36.5432, 127.8705],
    ['계룡산', 'Gyeryongsan', '충청남도', '해발 845m', '천황봉과 동학사 계곡이 아름다운 명산', 36.3422, 127.2063],
    ['내장산', 'Naejangsan', '전북특별자치도', '해발 763m', '가을 애기단풍 터널로 전국 최고로 꼽히는 산', 35.4876, 126.8891],
    ['무등산', 'Mudeungsan', '광주·전남', '해발 1,187m', '서석대·입석대 주상절리가 장관인 국립공원', 35.1342, 126.9888],
    ['지리산', 'Jirisan', '전남·경남', '해발 1,915m', '천왕봉 일출과 웅장한 능선이 이어지는 명산', 35.3369, 127.7306],
    ['한라산', 'Hallasan', '제주특별자치도', '해발 1,947m', '백록담 분화구를 품은 대한민국 최고봉', 33.3617, 126.5292],
  ]),
};

export const MARKET_COURSE: ExploreTopicCourse = {
  id: 'market-korea',
  topicId: 'market',
  topicLabel: '마켓',
  allTitle: '전국 시장',
  name: '전국 전통시장 투어',
  subtitle: '대표 먹거리와 정이 넘치는 전통시장 12곳',
  badge: '장',
  color: '#fb7185',
  colorSoft: 'rgba(251, 113, 133, 0.18)',
  colorBorder: 'rgba(251, 113, 133, 0.55)',
  btnText: '#ffffff',
  groupLabel: '지역',
  landmarks: makeItems('MK', [
    ['광장시장', 'Gwangjang Market', '서울특별시', '빈대떡·마약김밥', '100년 넘는 역사를 지닌 대표 먹거리 시장', 37.5701, 126.9996],
    ['통인시장', 'Tongin Market', '서울특별시', '기름떡볶이', '엽전 도시락 체험으로 유명한 서촌 시장', 37.5808, 126.9699],
    ['남대문시장', 'Namdaemun Market', '서울특별시', '갈치조림·호떡', '없는 것 없는 대한민국 최대 종합 전통시장', 37.5592, 126.9776],
    ['망원시장', 'Mangwon Market', '서울특별시', '닭강정·고로케', '트렌디한 먹거리가 가득한 인기 골목 시장', 37.5566, 126.906],
    ['노량진수산시장', 'Noryangjin Fish', '서울특별시', '회·해산물', '신선한 제철 수산물이 모이는 대형 어시장', 37.5137, 126.9396],
    ['자갈치시장', 'Jagalchi Market', '부산광역시', '꼼장어·회', '부산 바다를 대표하는 활기찬 수산시장', 35.0966, 129.0306],
    ['국제시장', 'Gukje Market', '부산광역시', '씨앗호떡·비빔당면', '영화 배경으로도 유명한 부산 대표 시장', 35.1008, 129.0282],
    ['서문시장', 'Seomun Market', '대구광역시', '납작만두·칼국수', '야시장 먹거리로 유명한 대구 최대 시장', 35.8689, 128.5809],
    ['속초중앙시장', 'Sokcho Jungang', '강원특별자치도', '닭강정·오징어순대', '동해 여행 필수 코스로 사랑받는 시장', 38.2044, 128.5902],
    ['강릉중앙시장', 'Gangneung Jungang', '강원특별자치도', '감자옹심이·호떡', '강릉 시내 먹거리와 특산물이 모인 곳', 37.7544, 128.8986],
    ['전주남부시장', 'Jeonju Nambu', '전북특별자치도', '콩나물국밥·야시장', '한옥마을 인근 정겨운 전주 대표 시장', 35.8135, 127.1471],
    ['제주동문시장', 'Jeju Dongmun', '제주특별자치도', '흑돼지·오메기떡', '제주 특산물과 야시장 먹거리가 넘치는 곳', 33.5122, 126.5282],
  ]),
};

export const EXPLORE_COURSES: Record<ExploreTopicId, ExploreTopicCourse> = {
  highway: HIGHWAY_COURSE,
  mountain: MOUNTAIN_COURSE,
  market: MARKET_COURSE,
};

export function getExploreGroups(course: ExploreTopicCourse): ExploreGroup[] {
  const counts = new Map<string, number>();
  for (const item of course.landmarks) {
    const key = item.category || '기타';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([name, count]) => ({
    id: name,
    name,
    count,
  }));
}

export function resolveExploreRunList(
  course: ExploreTopicCourse,
  config: ExploreRunConfig
): Landmark[] {
  const pool =
    config.groupId === 'all'
      ? [...course.landmarks]
      : course.landmarks.filter((item) => item.category === config.groupId);

  const ordered = [...pool];
  if (config.sortOrder === 'alpha') {
    ordered.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  } else if (config.sortOrder === 'random') {
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
  }

  const limit = Math.max(1, Math.min(ordered.length, config.count));
  return ordered.slice(0, limit);
}
