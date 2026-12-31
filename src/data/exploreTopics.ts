import { KOREA_MOUNTAINS } from './koreaMountains';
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

// Exactly 50 rest areas across 7 major expressways
export const HIGHWAY_COURSE: ExploreTopicCourse = {
  id: 'highway-korea',
  topicId: 'highway',
  topicLabel: '휴게소',
  allTitle: '전국 휴게소',
  name: '전국 휴게소 투어',
  subtitle: '전국 대표 고속도로 휴게소 50곳',
  badge: '휴',
  color: '#818cf8',
  colorSoft: 'rgba(129, 140, 248, 0.18)',
  colorBorder: 'rgba(129, 140, 248, 0.55)',
  btnText: '#ffffff',
  groupLabel: '노선',
  landmarks: makeItems('HW', [
    // 경부선 (14)
    ['서울만남의광장', 'Seoul Meeting Plaza', '경부선', '서울 서초', '말죽거리 소고기국밥으로 유명한 출발 휴게소', 37.4596, 127.0424],
    ['죽전휴게소', 'Jukjeon Rest Area', '경부선', '경기 용인', '도심형 휴게소로 접근성이 좋은 경부선 쉼터', 37.3324, 127.1046],
    ['안성휴게소', 'Anseong Rest Area', '경부선', '경기 안성', '소떡소떡 원조로 이름난 인기 휴게소', 37.0789, 127.1526],
    ['입장거봉포도휴게소', 'Ipjang Rest Area', '경부선', '충남 천안', '거봉포도 특산물과 넓은 쉼터가 있는 곳', 36.9154, 127.2063],
    ['망향휴게소', 'Manghyang Rest Area', '경부선', '충남 천안', '호두과자와 열린 화장실로 유명한 휴게소', 36.8548, 127.1812],
    ['천안삼거리휴게소', 'Cheonan Samgeori', '경부선', '충남 천안', '호두과자와 넓은 잔디 광장이 반기는 곳', 36.7918, 127.1674],
    ['청주휴게소', 'Cheongju Rest Area', '경부선', '충북 청주', '상·하행 여행객이 즐겨 찾는 중부권 쉼터', 36.6476, 127.3679],
    ['죽암휴게소', 'Jukam Rest Area', '경부선', '충북 청주', '대전 관문 앞에 자리한 경부선 대표 휴게소', 36.5042, 127.4342],
    ['신탄진휴게소', 'Sintanjin Rest Area', '경부선', '대전 대덕', '금강과 가까운 대전 북부의 편리한 휴게소', 36.4472, 127.4289],
    ['옥천휴게소', 'Okcheon Rest Area', '경부선', '충북 옥천', '아담한 규모와 깔끔한 편의시설을 갖춘 곳', 36.3065, 127.5718],
    ['금강휴게소', 'Geumgang Rest Area', '경부선', '충북 옥천', '탁 트인 금강 절경과 도리뱅뱅이 맛집', 36.2779, 127.6746],
    ['추풍령휴게소', 'Chupungnyeong', '경부선', '경북 김천', '대한민국 최초의 고속도로 휴게소', 36.2191, 128.0067],
    ['칠곡휴게소', 'Chilgok Rest Area', '경부선', '경북 칠곡', '대구·경북을 잇는 대표 먹거리 휴게소', 35.9949, 128.4316],
    ['경주휴게소', 'Gyeongju Rest Area', '경부선', '경북 경주', '천년 고도 경주로 향하는 길목의 휴게소', 35.8142, 129.1765],
    // 영동선 (8)
    ['용인휴게소', 'Yongin Rest Area', '영동선', '경기 용인', '수도권에서 동해로 떠나는 첫 번째 쉼터', 37.2414, 127.2456],
    ['덕평자연휴게소', 'Deokpyeong Eco', '영동선', '경기 이천', '산책로와 정원이 어우러진 자연 친화 휴게소', 37.2435, 127.3863],
    ['여주휴게소', 'Yeoju Rest Area', '영동선', '경기 여주', '여주쌀 비빔밥과 도자기 테마 휴게소', 37.2498, 127.5715],
    ['문막휴게소', 'Munmak Rest Area', '영동선', '강원 원주', '원주·강원 초입에서 쉬어가기 좋은 휴게소', 37.3145, 127.8075],
    ['횡성휴게소', 'Hoengseong Rest Area', '영동선', '강원 횡성', '횡성 한우떡더덕스테이크로 유명한 명소', 37.4567, 127.9973],
    ['평창휴게소', 'Pyeongchang Rest Area', '영동선', '강원 평창', '대관령으로 향하는 길목의 고원 휴게소', 37.5568, 128.4633],
    ['강릉대관령휴게소', 'Gangneung Rest Area', '영동선', '강원 강릉', '동해안으로 내려가기 직전 쉬어가는 휴게소', 37.7346, 128.8021],
    ['동해휴게소', 'Donghae Rest Area', '영동선', '강원 동해', '푸른 동해 바다가 한눈에 펼쳐지는 휴게소', 37.5794, 129.0936],
    // 서해안선 (7)
    ['화성휴게소', 'Hwaseong Rest Area', '서해안선', '경기 화성', '서해안 여행의 출발점이 되는 대형 휴게소', 37.1367, 126.8634],
    ['행담도휴게소', 'Haengdamdo', '서해안선', '충남 당진', '서해대교 위 바다를 품은 섬 휴게소', 36.9428, 126.8091],
    ['서산휴게소', 'Seosan Rest Area', '서해안선', '충남 서산', '어리굴젓백반으로 유명한 서해안 대표 쉼터', 36.7376, 126.5515],
    ['홍성휴게소', 'Hongseong Rest Area', '서해안선', '충남 홍성', '한우와 광천김 먹거리가 있는 깔끔한 휴게소', 36.5335, 126.5872],
    ['대천휴게소', 'Daecheon Rest Area', '서해안선', '충남 보령', '보령 해변 여행객이 자주 찾는 서해안 휴게소', 36.3223, 126.5642],
    ['군산휴게소', 'Gunsan Rest Area', '서해안선', '전북 군산', '금강을 건너 호남으로 이어지는 관문 휴게소', 35.9736, 126.7824],
    ['함평천지휴게소', 'Hampyeong Rest Area', '서해안선', '전남 함평', '나비 테마와 한우 먹거리로 알려진 휴게소', 35.0913, 126.5067],
    // 호남선 (6)
    ['탄천휴게소', 'Tancheon Rest Area', '호남선', '충남 공주', '논산·공주 구간의 아늑한 호남선 휴게소', 36.3324, 127.0537],
    ['이인휴게소', 'Iin Rest Area', '호남선', '충남 공주', '백제 문화권으로 이어지는 조용한 쉼터', 36.3516, 127.0812],
    ['여산휴게소', 'Yeosan Rest Area', '호남선', '전북 익산', '전북 초입에 자리한 전통 깊은 대형 휴게소', 36.0542, 127.0748],
    ['이서휴게소', 'Iseo Rest Area', '호남선', '전북 완주', '전주 인근 여행객이 즐겨 찾는 편의 휴게소', 35.8035, 127.0536],
    ['정읍녹두장군휴게소', 'Jeongeup Rest Area', '호남선', '전북 정읍', '내장산 단풍철에 붐비는 호남선 대표 쉼터', 35.5689, 126.8245],
    ['백양사휴게소', 'Baegyangsa Rest Area', '호남선', '전남 장성', '애기단풍 명산 아래 자리한 정겨운 휴게소', 35.4242, 126.8189],
    // 중부선 (5)
    ['하남드림휴게소', 'Hanam Dream Plaza', '중부선', '경기 하남', '수도권 외곽과 중부선을 잇는 랜드마크 휴게소', 37.5236, 127.2241],
    ['이천쌀휴게소', 'Icheon Rice Plaza', '중부선', '경기 이천', '구수한 이천쌀밥 정식으로 이름난 휴게소', 37.2912, 127.4342],
    ['마장프리미엄휴게소', 'Majang Premium', '중부선', '경기 이천', '쇼핑과 외식이 결합된 복합 휴게소', 37.2435, 127.3596],
    ['음성휴게소', 'Eumseong Rest Area', '중부선', '충북 음성', '충북 중부권 여행길의 쾌적한 휴게소', 36.9936, 127.5154],
    ['오창휴게소', 'Ochang Rest Area', '중부선', '충북 청주', '청주공항 인근에 자리한 중부선 거점 쉼터', 36.7166, 127.4342],
    // 남해선 (5)
    ['섬진강휴게소', 'Seomjingang Rest Area', '남해선', '전남 광양', '섬진강 풍경과 재첩국으로 유명한 명소 휴게소', 34.9885, 127.7689],
    ['사천휴게소', 'Sacheon Rest Area', '남해선', '경남 사천', '남해·사천 바다 여행길에 들르는 휴게소', 35.0729, 128.0819],
    ['진주휴게소', 'Jinju Rest Area', '남해선', '경남 진주', '서부 경남 교통의 요지에 자리한 휴게소', 35.1642, 128.1476],
    ['함안휴게소', 'Haman Rest Area', '남해선', '경남 함안', '연근우엉밥과 수박 특산물로 유명한 쉼터', 35.2891, 128.4316],
    ['진영휴게소', 'Jinyeong Rest Area', '남해선', '경남 김해', '부산·창원을 잇는 영남권 대표 대형 휴게소', 35.3189, 128.7581],
    // 중부내륙선 (5)
    ['여주분기점휴게소', 'Yeoju Junction', '중부내륙선', '경기 여주', '영동선과 중부내륙선이 만나는 길목의 쉼터', 37.2314, 127.5945],
    ['충주휴게소', 'Chungju Rest Area', '중부내륙선', '충북 충주', '사과돈가스로 유명한 중부내륙 대표 휴게소', 37.0189, 127.8542],
    ['문경휴게소', 'Mungyeong Rest Area', '중부내륙선', '경북 문경', '문경새재와 오미자 먹거리로 알려진 휴게소', 36.6881, 128.1205],
    ['선산휴게소', 'Seonsan Rest Area', '중부내륙선', '경북 구미', '환승휴게소로도 유명한 중부내륙 거점 쉼터', 36.2242, 128.3168],
    ['현풍휴게소', 'Hyeonpung Rest Area', '중부내륙선', '대구 달성', '수령 500년 느티나무가 반기는 테마 휴게소', 35.6945, 128.4472],
  ]),
};

export const MOUNTAIN_COURSE: ExploreTopicCourse = {
  id: 'mountain-korea',
  topicId: 'mountain',
  topicLabel: '마운틴',
  allTitle: '전국 산',
  name: '대한민국 명산 투어',
  subtitle: '전국 국립공원·대표 명산 150곳',
  badge: '산',
  color: '#22c55e',
  colorSoft: 'rgba(34, 197, 94, 0.18)',
  colorBorder: 'rgba(34, 197, 94, 0.55)',
  btnText: '#052e16',
  groupLabel: '지역',
  landmarks: KOREA_MOUNTAINS,
};

// Exactly 50 traditional markets across 16 Korean regions
export const MARKET_COURSE: ExploreTopicCourse = {
  id: 'market-korea',
  topicId: 'market',
  topicLabel: '마켓',
  allTitle: '전국 시장',
  name: '전국 전통시장 투어',
  subtitle: '대표 먹거리와 정이 넘치는 전통시장 50곳',
  badge: '장',
  color: '#fb7185',
  colorSoft: 'rgba(251, 113, 133, 0.18)',
  colorBorder: 'rgba(251, 113, 133, 0.55)',
  btnText: '#ffffff',
  groupLabel: '지역',
  landmarks: makeItems('MK', [
    // 서울특별시 (10)
    ['광장시장', 'Gwangjang Market', '서울특별시', '빈대떡·마약김밥', '100년 넘는 역사를 지닌 대표 먹거리 시장', 37.5701, 126.9996],
    ['통인시장', 'Tongin Market', '서울특별시', '기름떡볶이', '엽전 도시락 체험으로 유명한 서촌 시장', 37.5808, 126.9699],
    ['남대문시장', 'Namdaemun Market', '서울특별시', '갈치조림·호떡', '없는 것 없는 대한민국 최대 종합 전통시장', 37.5592, 126.9776],
    ['망원시장', 'Mangwon Market', '서울특별시', '닭강정·고로케', '트렌디한 먹거리가 가득한 인기 골목 시장', 37.5566, 126.906],
    ['노량진수산시장', 'Noryangjin Fish', '서울특별시', '회·해산물', '신선한 제철 수산물이 모이는 대형 어시장', 37.5137, 126.9396],
    ['경동시장', 'Gyeongdong Market', '서울특별시', '한약재·레트로카페', '청년몰과 한방 거리로 활기를 띤 동대문 시장', 37.5794, 127.0398],
    ['방산시장', 'Bangsan Market', '서울특별시', '베이킹·포장', '제과재료와 공예 소품으로 이름난 을지로 시장', 37.5681, 127.0018],
    ['가락시장', 'Garak Market', '서울특별시', '농수산물', '전국 농수산물이 모이는 송파 초대형 도매시장', 37.4932, 127.1142],
    ['동대문종합시장', 'Dongdaemun Market', '서울특별시', '원단·액세서리', '원단과 부자재가 끝없이 펼쳐진 패션 성지', 37.5705, 127.0085],
    ['영천시장', 'Yeongcheon Market', '서울특별시', '꽈배기·떡볶이', '서대문 독립문 앞 정겨운 골목 먹거리 시장', 37.5706, 126.9616],
    // 부산광역시 (6)
    ['자갈치시장', 'Jagalchi Market', '부산광역시', '꼼장어·회', '부산 바다를 대표하는 활기찬 수산시장', 35.0966, 129.0306],
    ['국제시장', 'Gukje Market', '부산광역시', '씨앗호떡·비빔당면', '영화 배경으로도 유명한 부산 대표 시장', 35.1008, 129.0282],
    ['부평깡통시장', 'Bupyeong Kkangtong', '부산광역시', '어묵·야시장', '전국 최초 상설 야시장이 열리는 중구 시장', 35.1021, 129.0258],
    ['기장시장', 'Gijang Market', '부산광역시', '대게·미역', '싱싱한 대게와 해산물로 붐비는 동부산 시장', 35.2442, 129.2179],
    ['구포시장', 'Gupo Market', '부산광역시', '구포국수', '낙동강 나루터 전통이 살아 있는 오래된 장터', 35.2066, 128.9998],
    ['부전마켓타운', 'Bujeon Market', '부산광역시', '먹거리·인삼', '서면 인근 부산 최대 규모 종합 전통시장', 35.1628, 129.0626],
    // 대구광역시 (4)
    ['서문시장', 'Seomun Market', '대구광역시', '납작만두·칼국수', '야시장 먹거리로 유명한 대구 최대 시장', 35.8689, 128.5809],
    ['칠성시장', 'Chilseong Market', '대구광역시', '한우·야시장', '신천변 야시장과 신선한 먹거리가 가득한 시장', 35.8758, 128.6042],
    ['방천시장', 'Bangcheon Market', '대구광역시', '김광석길', '감성 벽화 거리와 어우러진 대구 문화 시장', 35.8606, 128.6054],
    ['평화시장', 'Pyeonghwa Market', '대구광역시', '닭똥집골목', '동구 명물 닭똥집 튀김 골목으로 유명한 시장', 35.8819, 128.6225],
    // 인천광역시 (4)
    ['신포국제시장', 'Sinpo Market', '인천광역시', '닭강정·공갈빵', '줄 서서 먹는 닭강정이 유명한 인천 원조 시장', 37.4716, 126.6258],
    ['소래포구종합어시장', 'Sorae Fish Market', '인천광역시', '꽃게·새우', '서해안 제철 수산물이 모이는 활기찬 어시장', 37.3991, 126.7376],
    ['모래내시장', 'Moraenae Market', '인천광역시', '족발·분식', '남동구 최대 규모의 정겨운 서민 먹거리 시장', 37.4548, 126.7154],
    ['강화풍물시장', 'Ganghwa Market', '인천광역시', '밴댕이·인삼', '강화 특산물과 밴댕이 회무침이 인기인 시장', 37.7414, 126.4891],
    // 광주광역시 (2)
    ['양동시장', 'Yangdong Market', '광주광역시', '통닭·홍어', '호남 최대 규모의 역사와 활기를 지닌 시장', 35.1542, 126.9016],
    ['송정역시장', 'Songjeong Station', '광주광역시', '레트로간식', '1913년 개장 역사를 간직한 감성 야시장', 35.1376, 126.7945],
    // 대전광역시 (2)
    ['대전중앙시장', 'Daejeon Jungang', '대전광역시', '칼국수·만두', '대전역 앞 충청권 최대 종합 전통시장', 36.3292, 127.4328],
    ['유성오일장', 'Yuseong 5-Day', '대전광역시', '전통장터', '4·9일마다 정겨운 장이 서는 유성 대표 장터', 36.3578, 127.3389],
    // 울산광역시 (2)
    ['신정시장', 'Sinjeong Market', '울산광역시', '칼국수·국밥', '울산 남구 최대 규모로 먹거리가 풍부한 시장', 35.5342, 129.3106],
    ['언양알프스시장', 'Eonyang Market', '울산광역시', '불고기·국밥', '영남알프스 자락의 정겨운 전통 오일장 시장', 35.5654, 129.1242],
    // 경기도 (4)
    ['수원남문시장', 'Suwon Nammun', '경기도', '왕갈비통닭', '수원화성 팔달문 앞 9개 시장이 모인 명소', 37.2779, 127.0154],
    ['성남모란시장', 'Moran Market', '경기도', '전통오일장', '4·9일 전국 최대 규모 오일장이 열리는 곳', 37.4316, 127.1289],
    ['부천자유시장', 'Bucheon Jayu', '경기도', '반찬·먹거리', '부천역 인근 활기찬 서민 중심 전통시장', 37.4824, 126.7834],
    ['구리전통시장', 'Guri Market', '경기도', '곱창골목', '구리 곱창과 분식이 인기인 경기 동부 시장', 37.5998, 127.1416],
    // 강원특별자치도 (4)
    ['속초중앙시장', 'Sokcho Jungang', '강원특별자치도', '닭강정·오징어순대', '동해 여행 필수 코스로 사랑받는 시장', 38.2044, 128.5902],
    ['강릉중앙시장', 'Gangneung Jungang', '강원특별자치도', '감자옹심이·호떡', '강릉 시내 먹거리와 특산물이 모인 곳', 37.7544, 128.8986],
    ['원주중앙시장', 'Wonju Jungang', '강원특별자치도', '소고기골목', '2층 미로예술시장과 청년몰이 인기인 시장', 37.3501, 127.9498],
    ['춘천풍물시장', 'Chuncheon Market', '강원특별자치도', '전병·국밥', '남춘천역 인근 철교 아래 정겨운 풍물시장', 37.8642, 127.7214],
    // 충청북도 (2)
    ['청주육거리시장', 'Cheongju Yukgeori', '충청북도', '만두·족발', '충청권 대표 먹거리 골목을 품은 대형 시장', 36.6289, 127.4912],
    ['단양구경시장', 'Danyang Gugyeong', '충청북도', '마늘순대·닭강정', '마늘 특화 먹거리로 줄 서는 단양 대표 시장', 36.9822, 128.3689],
    // 충청남도 (2)
    ['예산상설시장', 'Yesan Market', '충청남도', '국수·바비큐', '레트로 리모델링으로 전국 명소가 된 시장', 36.6789, 126.8476],
    ['천안중앙시장', 'Cheonan Jungang', '충청남도', '호두과자·순대', '오래된 역사와 풍부한 먹거리가 있는 시장', 36.8058, 127.1526],
    // 전북특별자치도 (2)
    ['전주남부시장', 'Jeonju Nambu', '전북특별자치도', '콩나물국밥·야시장', '한옥마을 인근 정겨운 전주 대표 시장', 35.8135, 127.1471],
    ['군산공설시장', 'Gunsan Market', '전북특별자치도', '분식·수산물', '깔끔한 아케이드와 청년몰이 있는 군산 시장', 35.9845, 126.7166],
    // 전라남도 (2)
    ['여수교동시장', 'Yeosu Gyodong', '전라남도', '해산물·서대회', '여수 밤바다 인근 활기찬 포장마차 거리 시장', 34.7398, 127.7342],
    ['순천아랫장', 'Suncheon Araetjang', '전라남도', '국밥·야시장', '전남 동부권 최대 규모의 야시장·장터', 34.9472, 127.4889],
    // 경상북도 (2)
    ['포항죽도시장', 'Jukdo Market', '경상북도', '과메기·물회', '동해안 최대 규모의 싱싱한 수산·종합시장', 36.0365, 129.3689],
    ['안동구시장', 'Andong Market', '경상북도', '안동찜닭', '원조 안동찜닭 골목이 펼쳐진 경북 대표 시장', 36.5642, 128.7242],
    // 경상남도 (1)
    ['통영중앙시장', 'Tongyeong Jungang', '경상남도', '충무김밥·꿀빵', '강구안 항구 옆 활기 넘치는 통영 대표 시장', 34.8442, 128.4239],
    // 제주특별자치도 (1)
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
