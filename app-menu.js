// =====================================================================
//  벤슨 관리자 앱 — 메뉴 목록
//  새 관리 기능을 만들면 여기에 한 줄 추가하면 앱 홈 화면에 나타납니다.
//
//  title : 메뉴 이름
//  desc  : 한 줄 설명
//  href  : 같은 저장소의 파일 이름(예: "admin.html") 또는 전체 주소(https://…)
//  icon  : "cake" | "clipboard" | "chart" | "store" | "users" | "bell" | "link" 중 하나
// =====================================================================
export const APP_NAME = "벤슨 관리자";

export const APP_MENU = [
  { title: "공지사항", desc: "본사 공지 확인 · 긴급 알림 · 매장별 확인 현황", href: "notice.html", icon: "bell" },
  { title: "매장 점검", desc: "점장·SV 매장 점검 · 사진 · 승인", href: "inspection.html", icon: "clipboard" },
  { title: "매장 컨설팅", desc: "SV·본사: 목표 대비 매출 리포트 · 점장: 합의 액션", href: "consulting.html", icon: "chart" }
];
