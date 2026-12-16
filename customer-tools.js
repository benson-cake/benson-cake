// 고객 화면(신청 완료·예약 확인)에서 함께 쓰는 기능: 예약 내용 공유
// 확정 문자를 보내지 않는 대신, 고객이 예약 내용을 직접 저장해 두도록 돕습니다.
import { STORE_PHONES, PREORDER_DISCOUNT_RATE } from "./config.js";
import * as CFG from "./config.js";
const storeLabel = (s) => (CFG.STORE_LABELS && CFG.STORE_LABELS[s]) || s;   // 화면 표시용 매장 이름

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

export const prettyDate = (ymd) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${m}월 ${d}일(${WEEK[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]})`;
};

export const itemsOf = (r) => (Array.isArray(r.items) && r.items.length ? r.items : [{ name: r.cake, qty: r.qty }]);

/** 예약의 할인율(%) — 구분값(campaign)으로 찾고, 모르면 null */
export const rateOfRow = (r) => {
  if (typeof CFG.tierOfCampaign !== "function") return PREORDER_DISCOUNT_RATE;    // 이전 config.js
  const t = r ? CFG.tierOfCampaign(r.campaign) : null;
  return t ? t.rate : null;
};

/* 아워홈 임직원 사전예약 (ourhome.html) — 픽업 장소·문의 연락처 안내 */
const OH = CFG.OURHOME || null;
export const isOurhome = (r) => Boolean(OH && r && r.campaign === OH.campaign);
export const timeText = (t) => (t === "그 외" ? "그 외 시간" : t);
export const placeTitle = (r) => (isOurhome(r) ? "픽업 장소" : "픽업 매장");
export const homeHref = (r) => (isOurhome(r) ? "ourhome.html" : "./");
const placeOf = (r) => (isOurhome(r) && OH.places.find((p) => p.store === r.store)) || {};
/** 예약 문의 연락처 — 아워홈 예약은 장소별 담당자 번호, 그 외는 매장 번호 */
export const telFor = (r) => placeOf(r).tel || STORE_PHONES[r.store] || "";
/** 화면에 보여줄 픽업 위치 — 아워홈 장소는 정확한 위치(spot)까지 (예: 마곡식품연구센터 1층 아워플레저 앞) */
export const placeText = (r) => `${storeLabel(r.store)}${placeOf(r).spot ? ` ${placeOf(r).spot}` : ""}`;
/** 결제 페이지 주소 — 아워홈 예약이고 결제가 켜져 있을 때 픽업 장소별 payUrl, 없으면 "" */
export const payUrlFor = (r) => (OH && OH.payment && OH.payment.enabled && placeOf(r).payUrl) || "";
/** 문의 담당자 이름 (예: 안효철 책임), 없으면 "" — 아워홈 장소 담당자 → 매장 담당자(STORE_CONTACTS) 순 */
export const contactFor = (r) => placeOf(r).contact || (CFG.STORE_CONTACTS && CFG.STORE_CONTACTS[r.store]) || "";
/** 받침에 맞는 조사 (으)로 */
export const ro = (w) => { const c = (w || "").charCodeAt(w.length - 1) - 0xac00; const j = c >= 0 && c < 11172 ? c % 28 : 0; return j === 0 || j === 8 ? "로" : "으로"; };

export const payNote = (rate) =>
  `매장에서 휴대폰 번호 뒷자리 4자리를 말씀해 주시면 ${rate != null ? `사전예약가(${rate}% 할인)` : "사전예약가"}로 결제해 드려요.`;

/** 예약별 결제 안내 (아워홈은 OURHOME.payNote — 비어 있으면 "") */
export const payNoteFor = (r) => (isOurhome(r) ? OH.payNote || "" : payNote(rateOfRow(r)));

/** 공유·복사용 예약 요약 문구 */
export function reservationText(r, statusUrl) {
  const tel = telFor(r), who = contactFor(r), pay = payNoteFor(r);
  return [
    isOurhome(r) ? "[벤슨] 아워홈 임직원 케이크 사전예약" : "[벤슨] 크리스마스 케이크 픽업 예약",
    `예약번호: ${r.code}`,
    `${placeTitle(r)}: ${placeText(r)}`,
    `픽업 일시: ${prettyDate(r.pickupDate)} ${timeText(r.pickupTime)}`,
    `주문 상품 (총 ${r.qty}개)`,
    ...itemsOf(r).map((i) => `- ${i.name} ${i.qty}개`),
    "",
    ...(pay ? [`결제: ${pay}`] : []),
    tel ? `취소·변경: ${isOurhome(r) ? `${storeLabel(r.store)}${who ? ` ${who}` : ""}` : "매장"}(${tel})으로 연락해 주세요.` : "취소·변경: 예약한 매장으로 연락해 주세요.",
    `예약 확인: ${statusUrl}`
  ].join("\n");
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (_) {
    try {
      const t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove();
      return ok;
    } catch (_) { return false; }
  }
}

/** 공유 시트(카카오톡 나에게 보내기 등). 지원하지 않으면 문구를 복사합니다.
 *  반환값: "shared" | "cancelled" | "copied" | "failed" */
export async function shareReservation(r, statusUrl) {
  const text = reservationText(r, statusUrl);
  if (navigator.share) {
    try { await navigator.share({ title: "벤슨 케이크 픽업 예약", text }); return "shared"; }
    catch (err) { if (err && err.name === "AbortError") return "cancelled"; }
  }
  return (await copyText(text)) ? "copied" : "failed";
}

/** 공유 버튼을 연결하고, 결과 안내 문구를 noteEl에 보여 줍니다. */
export function wireSaveButtons({ shareBtn, noteEl, getRow, statusUrl }) {
  const say = (t) => { if (!noteEl) return; noteEl.textContent = t; noteEl.hidden = !t; };
  if (shareBtn) shareBtn.onclick = async () => {
    const r = getRow(); if (!r) return;
    const res = await shareReservation(r, statusUrl);
    if (res === "copied") say("예약 내용을 복사했어요. 카카오톡 ‘나와의 채팅’이나 메모에 붙여 넣어 두세요.");
    else if (res === "failed") say("복사하지 못했어요. 이 화면을 캡처해 두세요.");
    else say("");
  };
}
