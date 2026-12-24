// =====================================================================
//  벤슨 케이크 사전예약 — 설정 파일
//  이 파일 하나만 고치면 예약 페이지·확인 페이지·관리자 페이지에 모두 반영됩니다.
//  [필수] 표시된 항목은 배포 전에 반드시 채워 주세요.
// =====================================================================

// [필수] Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹) > SDK 구성 및 구성에서 복사
export const firebaseConfig = {
  apiKey: "AIzaSyCyMzGasfMzq5tfDPwVWEZvKDWzgI7wwIk",
  authDomain: "benson-cake-preorder.firebaseapp.com",
  projectId: "benson-cake-preorder",
  storageBucket: "benson-cake-preorder.firebasestorage.app",
  messagingSenderId: "780596595296",
  appId: "1:780596595296:web:3e74f4164f73350e175105"
};

// 메타 픽셀: 넥스트픽 전달 기본 코드가 index.html의 <head>에 설치되어 있습니다 (데이터세트 1686148093182564).
//           ID를 바꿀 때는 index.html <head>의 숫자(주석·init·noscript 3곳)를 함께 바꿔 주세요.

// 브랜드 이미지 (같은 저장소에 올린 파일 이름 또는 전체 주소). 비워 두면 글자로 표시합니다.
export const BRAND = {
  logoUrl: "logo-benson-white.svg",   // 빨간 배경용 흰색 로고. 하늘색 원본은 "logo-benson-blue.svg"
  heroImageUrl: ""    // 예: "cake.png" (배경이 투명한 케이크 사진 권장)
};

// 참여 매장 (직영 전 매장). 이름을 바꾸면 매장 계정의 매장명도 같이 바꿔야 합니다.
export const STORES = [
  "벤슨 63빌딩", "벤슨 서울대입구역점", "벤슨 을지로3가점", "벤슨 크리머리 서울",
  "벤슨 서현점", "벤슨 위례점", "벤슨 강남역점", "벤슨 잠실새내점", "벤슨 둔촌점",
  "벤슨 청량리역", "벤슨 미사점", "벤슨 반포점", "벤슨 화곡점", "벤슨 그랑서울",
  "벤슨 신림점", "벤슨 대치점", "벤슨 동부이촌점", "벤슨 마포점", "벤슨 목동점",
  "벤슨 이태원점", "벤슨 스타필드 수원", "벤슨 갤러리아 명품관", "벤슨 천호역점",
  "벤슨 롯데월드몰", "벤슨 용산역", "벤슨 서울역", "벤슨 선릉역",
  "벤슨 방배점",
  "벤슨 역삼역점",
  "벤슨 순화빌딩점"
];

// 매장 전화번호 (고객 화면의 '매장에 전화하기' 버튼, 확정 문자의 {storePhone}에 사용)
export const STORE_PHONES = {
  "벤슨 63빌딩": "070-4156-1848",
  "벤슨 서울대입구역점": "070-4160-9545",
  "벤슨 을지로3가점": "02-6365-8005",
  "벤슨 크리머리 서울": "070-4129-0588",
  "벤슨 서현점": "070-4101-4690",
  "벤슨 위례점": "070-4164-5364",
  "벤슨 강남역점": "070-4111-5169",
  "벤슨 잠실새내점": "070-8672-3200",
  "벤슨 둔촌점": "070-4111-5171",
  "벤슨 청량리역": "070-4280-0590",
  "벤슨 미사점": "070-4155-8636",
  "벤슨 반포점": "070-4110-3801",
  "벤슨 화곡점": "070-4140-6046",
  "벤슨 그랑서울": "02-2158-7549",
  "벤슨 신림점": "070-4122-9328",
  "벤슨 대치점": "070-4122-6958",
  "벤슨 동부이촌점": "070-4165-9694",
  "벤슨 마포점": "070-4109-0786",
  "벤슨 목동점": "070-4159-8210",
  "벤슨 이태원점": "070-4103-4068",
  "벤슨 스타필드 수원": "031-690-1197",
  "벤슨 갤러리아 명품관": "070-4270-0591",
  "벤슨 천호역점": "070-4167-4655",
  "벤슨 롯데월드몰": "070-4122-5470",
  "벤슨 용산역": "070-8648-3534",
  "벤슨 서울역": "070-4231-0589",
  "벤슨 선릉역": "070-4172-6092",
  "벤슨 방배점": "070-4104-2236",
  "벤슨 역삼역점": "010-9752-9282",   // 취소·변경 문의: 진정우 책임 (12/14 변경, 이전 070-4160-4835)
  "벤슨 순화빌딩점": "070-4240-4938"
};

// 매장 문의 담당자 이름 (선택) — 신청 완료·예약 확인 화면의 연락처 옆에 표시
export const STORE_CONTACTS = {
  "벤슨 역삼역점": "진정우 책임"
};

// 화면에 보여줄 매장 이름 (선택)
// 예약·매장 계정에 저장되는 매장 값은 위 STORES 그대로 두고, 고객에게 보이는 이름만 바꿀 때 씁니다.
// (STORES 값을 직접 바꾸면 기존 예약·매장 계정과 연결이 끊어집니다)
export const STORE_LABELS = {
  "벤슨 크리머리 서울": "벤슨 크리머리 서울(압구정점)",
  "마곡식품센터": "마곡식품연구센터"            // 아워홈 픽업 장소 (저장값은 그대로 "마곡식품센터")
};

// ---------------------------------------------------------------------
// 크리스마스 아이스크림 케이크 사전예약 (2026)
// ---------------------------------------------------------------------
// 예약 구분값 — 지금부터 들어오는 예약에 자동으로 붙습니다. 다음 행사 때는 이름만 바꾸면 됩니다.
export const CAMPAIGN = "크리스마스 사전예약";
// 구분값 없이 들어온 이전 예약(5,000원 할인 사전예약 등)을 관리자 화면·CSV에서 부르는 이름
export const LEGACY_CAMPAIGN = "이전 사전예약";

// 메인 화면에 보이는 행사 기간 문구 (표시용 — 신청은 기간 제한 없이 계속 받습니다)
export const RESERVE_PERIOD = { label: "11.20 ~ 12.13" };

// 픽업 가능 날짜: 12월 21일(월) ~ 12월 25일(금) 중에서만 선택 (시작일·마지막날 포함)
// 오늘 기준 '내일'보다 이른 날짜는 자동으로 빠지고, 고를 날짜가 하나도 없으면 신청 버튼이 '마감'으로 바뀝니다.
export const PICKUP_DATES = { first: "2026-12-21", last: "2026-12-25" };

// 아래 각 케이크 sale 값의 할인율(%) — 첫 할인 구간(30%)의 금액입니다.
// 신청 페이지에 보이는 할인율·금액은 바로 아래 DISCOUNT_TIERS에서 '오늘' 구간을 찾아 정합니다.
export const PREORDER_DISCOUNT_RATE = 30;

// 할인 구간 — 한국 시간 날짜 기준
//   until:    이 날짜까지 rate% 할인. 마지막 구간은 그 이후 전부.
//   campaign: 이 구간에 신청 페이지로 들어온 예약에 저장되는 구분값 (관리자 화면 '구분'에 표시)
//   period:   신청 페이지 상단에 보이는 기간 문구
//             (12.24 = 마지막 픽업일 12/25의 하루 전 — MIN_DAYS_AHEAD = 1이라 그날까지 신청 가능)
// 신청 페이지는 '오늘' 구간의 할인율로 금액을 보여 주고 그 구간의 구분값으로 저장합니다.
// 관리자 화면은 예약의 구분값으로 할인율을 정합니다 (현장 등록은 등록할 때 고른 할인율).
export const DISCOUNT_TIERS = [
  { until: "2026-12-13", rate: 30, label: "12/13까지 예약 (30% 할인)", campaign: CAMPAIGN,                   period: "11.20 ~ 12.13" },
  { until: "9999-12-31", rate: 20, label: "12/14부터 예약 (20% 할인)", campaign: "12/14부터 예약 (20% 할인)", period: "12.14 ~ 12.24" }
];

// 예약 가능 케이크 7종 (정가 price → 사전예약가 sale). image는 저장소에 올린 사진 파일 이름.
// desc: 신청 화면 케이크 카드에 보이는 제품 설명 (비워 두면 표시 안 함)
// image: 4:3 가로 사진 권장 (현재 800×600)
export const CAKES = [
  { name: "홀리데이 스트로베리 기프트박스",   price: 39000, sale: 27300, image: "menu-holiday-strawberry-giftbox.jpg",
    desc: "수제로 만든 초콜릿 크리스마스 선물상자에 스트로베리 아이스크림을 담은 매력적인 케이크" },
  { name: "초콜릿무스 원더랜드",             price: 43000, sale: 30100, image: "menu-chocolate-mousse-wonderland.jpg",
    desc: "초콜릿무스 아이스크림에 벤슨 원더랜드를 담은 연말 분위기의 케이크" },
  { name: "피스타치오 베리가든",             price: 39000, sale: 27300, image: "menu-pistachio-berry-garden.jpg",
    desc: "피스타치오 아이스크림에 상큼한 라즈베리를 더한 매력적인 케이크" },
  { name: "초콜릿 기프트박스",               price: 39000, sale: 27300, image: "menu-chocolate-giftbox.jpg",
    desc: "초콜릿으로 만든 선물상자에 초콜릿무스 아이스크림을 담은 고급스러운 케이크" },
  { name: "위시트리 저지밀크 쁘띠 케이크",     price: 15000, sale: 10500, image: "menu-wishtree-petit.jpg",
    desc: "소원을 비는 위시트리와 저지밀크 아이스크림의 귀엽고 감동적인 만남" },
  { name: "시크릿산타 스트로베리 쁘띠 케이크", price: 15000, sale: 10500, image: "menu-secretsanta-petit.jpg",
    desc: "선물을 전하는 시크릿산타와 스트로베리 아이스크림의 귀엽고 비밀스러운 만남" },
  { name: "디어마이 초코무스 쁘띠 케이크",     price: 15000, sale: 10500, image: "menu-dearmy-petit.jpg",
    desc: "산타의 친구 초코무스와 초콜릿무스 아이스크림의 귀엽고 달콤한 만남" }
];

export const MAX_QTY = 5;            // 케이크 1종당 최대 수량 (여러 종류를 함께 담을 수 있음)
export const MIN_DAYS_AHEAD = 1;     // 최소 1일 전 예약 → 내일부터 선택 가능
export const MAX_DAYS_AHEAD = 30;    // PICKUP_DATES.last를 비웠을 때만 사용 (오늘 + N일까지)

// 픽업 시간 선택 범위. 매장별 운영시간이 달라도 매장이 확인 후 확정하는 구조라 공통 범위로 둡니다.
export const PICKUP_TIME = { start: "11:00", end: "21:00", stepMin: 30 };

// ---------------------------------------------------------------------
// 개인정보 동의 (맘스터치 가맹문의 동의서 양식 기준: 수집·이용 / 제3자 제공 / 마케팅 수신)
// 문구를 바꾸면 version 날짜도 바꿔 주세요. 고객이 어느 버전에 동의했는지 예약 데이터에 함께 남습니다.
// ---------------------------------------------------------------------
const COMPANY = "㈜베러스쿱크리머리";
// [필수] 보유 기간 — 사내 개인정보 담당자 확인 후 확정
const RETENTION = "예약 처리 완료(픽업·취소) 후 1년. 단, 관계 법령에 따라 보존이 필요한 경우 해당 기간까지";

export const PRIVACY = {
  version: "2026-10-30.2",   // 제3자 제공 항목에 ㈜베러스쿱크리머리 추가
  company: COMPANY,
  intro: `${COMPANY}는 「개인정보 보호법」에 따라 고객님의 개인정보를 수집·이용하기 전에 동의를 받고 있습니다. 아래 내용을 자세히 읽어 보신 후 동의 여부를 선택해 주세요. 개인정보는 ${COMPANY}가 수집·이용합니다.`,

  // 1) 개인정보 수집·이용 (필수)
  collect: {
    items: "이름, 휴대폰번호, 픽업 매장, 픽업 희망 일시, 주문 상품·수량, 요청사항",
    purpose: "케이크 픽업 사전예약 접수·확인, 예약 확정·변경 안내 연락, 매장 픽업 시 본인 확인, 분쟁 처리",
    retention: RETENTION
  },

  // 2) 개인정보 제3자 제공 (필수)
  thirdParty: [
    {
      recipient: COMPANY,   // ㈜베러스쿱크리머리 (넥스트픽 요청으로 추가)
      purpose: "케이크 사전예약 접수·확인, 예약 확정·변경 안내 및 매장 픽업 처리",
      items: "이름, 휴대폰번호, 픽업 매장, 픽업 희망 일시, 주문 상품·수량",
      retention: RETENTION
    },
    {
      recipient: "㈜넥스트픽",
      purpose: "사전예약 프로모션 운영 지원 및 광고 성과 분석",   // [확인 필요] 넥스트픽의 실제 업무 범위
      items: "이름, 휴대폰번호, 픽업 매장, 픽업 희망 일시, 주문 상품·수량",
      retention: RETENTION
    }
  ],

  // 3) 마케팅 정보 수신 (선택)
  marketing: {
    items: "이름, 휴대폰번호",
    purpose: "벤슨 신제품·이벤트·프로모션 정보 안내",
    channels: "전화, 문자, 카카오톡 등",
    retention: "동의 철회 시까지 (철회 요청 시 지체 없이 파기)"
  },

  // 개인정보 처리 위탁 (안내)
  outsourcing: [
    { vendor: "Google LLC (Firebase)", task: "예약 정보 저장 및 서버 운영 (저장 위치: 대한민국 서울 리전)" }
  ],

  refusalRequired: "위 동의를 거부할 권리가 있습니다. 다만 동의하지 않으시면 사전예약 신청이 불가능합니다.",
  refusalMarketing: "동의하지 않으셔도 사전예약은 신청할 수 있습니다. 다만 제품 소개, 이벤트 등의 소식을 받으실 수 없습니다.",

  policyUrl: ""   // 벤슨 개인정보처리방침 전문 주소가 있으면 입력 (예: 공식 홈페이지 처리방침 페이지)
};

// 매장에서 보내는 문자 문구. {중괄호} 부분은 예약 정보로 자동으로 바뀝니다.
// 사용 가능: {name} {store} {storePhone} {datetime} {items}(줄바꿈 목록) {cake}(한 줄 요약) {qty}(총 수량) {code} {link}
export const MESSAGES = {
  confirmed:
`[벤슨] {name}님, 크리스마스 케이크 픽업 예약이 확정되었습니다.

픽업 매장: {store}
픽업 일시: {datetime}
주문 상품 (총 {qty}개)
{items}
예약번호: {code}

방문하셔서 휴대폰 번호 뒷자리를 말씀해 주시면 사전예약가({discount})로 결제해 드립니다.
취소 또는 제품 변경 필요 시, 매장({storePhone})으로 직접 연락 부탁드립니다.
예약 확인: {link}`,

  reschedule:
`[벤슨] {name}님, 요청하신 {datetime} 픽업이 어려워 연락드립니다.
가능하신 픽업 날짜와 시간을 이 번호로 답장해 주시면 다시 확정해 드리겠습니다.
예약번호: {code}`
};

// ---------------------------------------------------------------------
// 아래는 계산용입니다 (수정하지 않아도 됩니다)
// ---------------------------------------------------------------------
export const cakeByName = (name) => CAKES.find((c) => c.name === name) || null;
// 사전예약가: sale 값이 있으면 그대로, 없으면 할인율로 계산(10원 단위 반올림)
export const salePriceOf = (name) => {
  const c = cakeByName(name);
  if (!c || !c.price) return null;
  if (Number.isFinite(c.sale)) return c.sale;
  return Math.round((c.price * (100 - PREORDER_DISCOUNT_RATE)) / 100 / 10) * 10;
};
// 할인율별 사전예약가: sale 값의 할인율(30%)이면 sale 그대로, 그 밖은 정가 × (100 − 할인율)% (10원 단위 반올림)
export const priceAtRate = (name, rate) => {
  const c = cakeByName(name);
  if (!c || !c.price || !Number.isFinite(rate)) return null;
  if (rate === PREORDER_DISCOUNT_RATE && Number.isFinite(c.sale)) return c.sale;
  return Math.round((c.price * (100 - rate)) / 100 / 10) * 10;
};
// 한국 시간 오늘 날짜(YYYY-MM-DD)와 그날의 할인 구간
export const kstToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
export const tierForDate = (ymd) => DISCOUNT_TIERS.find((t) => ymd <= t.until) || DISCOUNT_TIERS[DISCOUNT_TIERS.length - 1];
export const currentTier = () => tierForDate(kstToday());
// 예약 구분값으로 할인 구간 찾기 (신청 페이지·아워홈 페이지로 들어온 예약만 해당, 없으면 null)
export const tierOfCampaign = (campaign) => {
  if (campaign && campaign === OURHOME.campaign) return { rate: OURHOME.rate, label: OURHOME.label, campaign };
  return DISCOUNT_TIERS.find((t) => t.campaign && t.campaign === campaign) || null;
};

// ---------------------------------------------------------------------
// 아워홈 임직원 케이크 사전예약 (ourhome.html) — 12/17~18 마곡 현장 영업
// 링크: https://benson-cake.github.io/benson-cake/ourhome.html
// ---------------------------------------------------------------------
export const OURHOME = {
  campaign: "아워홈 사전예약",                 // 관리자 화면 '구분' 값 (대시보드에서 따로 보기)
  rate: 30,                                    // 할인율(%) — 금액은 위 CAKES의 30% 할인가(sale)
  label: "아워홈 사전예약 (30% 할인)",          // 관리자·엑셀 할인 구분 표시
  title: { sub: "아워홈 임직원을 위한", main: "케이크 사전예약 혜택", tail: "(30% 할인)" },
  periodLabel: "픽업 12.22 ~ 12.24",            // 상단 기간 문구
  reserveUntil: "2026-12-19",                  // 이 날짜(한국 시간)까지 신청 접수, 이후 신청 버튼 잠김 (12/20 밤 마감 요청으로 앞당김, 원래 12/23)
  cakes: [                                     // CAKES의 이름과 똑같이 (12/14 오후: 쁘띠 3종 제외 → 12/22 원더랜드 제외 → 12/24 원더랜드 다시 판매)
    "홀리데이 스트로베리 기프트박스",
    "초콜릿무스 원더랜드"
  ],
  places: [                                    // 픽업 장소 (store 값으로 저장) · 아워홈 예약 문의 연락처
    { store: "마곡식품센터", spot: "1층 아워플레저 앞", tel: "010-6407-8093", contact: "안효철 책임",   // spot: 화면에 강조되는 정확한 픽업 위치
      payUrl: "https://bensonicecream.kr/q/dab8b3d5b4714479bde496d6e5dfe2ba" },                        // payUrl: 이 장소를 고른 예약의 결제 페이지
    { store: "벤슨 역삼역점", tel: "010-9752-9282", contact: "진정우 책임",
      payUrl: "https://bensonicecream.kr/q/5a5e763811764499967540089213b194" }
  ],
  pickupDates: { first: "2026-12-22", last: "2026-12-24" },
  pickupTimes: ["12:00", "12:30", "13:00", "17:00", "17:30", "18:00"],
  travelTimes: ["30분", "1시간", "1시간 30분", "2시간"],   // 픽업 후 이동 시간 (30분 단위, 최대 2시간 — 페이지에서 강조 안내)
  payNote: "",                                 // 결제 안내 문구 (비우면 표시 안 함) — KCP 결제 연동 후 정함
  // 결제 (12/16~): 예약 저장 → 신청 완료 화면 → 픽업 장소별 결제 페이지(places[].payUrl)로 바로 이동
  //   enabled: false로 바꾸면 결제 페이지로 넘기지 않고 신청 완료 화면에서 끝남
  payment: { provider: "벤슨 결제 페이지 (bensonicecream.kr)", enabled: true }
};
// 아워홈 픽업 장소 정보 (없으면 null)
export const ourhomePlace = (store) => OURHOME.places.find((p) => p.store === store) || null;

// 아워홈 페이지 동의서 — 수집 항목에 소속 사업부·팀이 더해져 버전을 따로 둡니다 (문구를 바꾸면 version도 바꿔 주세요)
// 12/22: 수집 주체를 ㈜아워홈으로 변경 (이전 버전 2026-12-14.ourhome2 = ㈜베러스쿱크리머리)
//        제3자 제공에서 수집 주체와 같아지는 '회사' 항목은 빼고 ㈜넥스트픽만 남김 — 법무 검토 결과에 따라 다시 조정
const OURHOME_COMPANY = "㈜아워홈";
export const OURHOME_PRIVACY = {
  ...PRIVACY,
  version: "2026-12-22.ourhome3",
  company: OURHOME_COMPANY,
  intro: `${OURHOME_COMPANY}은 「개인정보 보호법」에 따라 고객님의 개인정보를 수집·이용하기 전에 동의를 받고 있습니다. 아래 내용을 자세히 읽어 보신 후 동의 여부를 선택해 주세요. 개인정보는 ${OURHOME_COMPANY}이 수집·이용합니다.`,
  collect: {
    ...PRIVACY.collect,
    items: "소속 사업부, 소속 팀, 이름, 휴대폰번호, 픽업 장소, 픽업 희망 일시, 주문 상품·수량, 요청사항(초·이동 시간 포함)"
  },
  thirdParty: PRIVACY.thirdParty
    .filter((tp) => tp.recipient !== COMPANY)
    .map((tp) => ({ ...tp, items: "소속 사업부, 소속 팀, 이름, 휴대폰번호, 픽업 장소, 픽업 희망 일시, 주문 상품·수량" }))
};
