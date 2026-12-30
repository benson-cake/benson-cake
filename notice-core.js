// =====================================================================
//  벤슨 매장 공지센터 — 데이터·팝업 모듈
//  · 벤슨 관리자앱 안에 있지만 로그인·계정·공지 자료는 매장점검과 완전히 분리되어 있습니다.
//  · app-shell.js가 불러와서, 공지센터에 로그인된 태블릿이면 다른 메뉴를 보는 중에도 팝업이 뜹니다.
//  · 저장소만 같은 Firebase 프로젝트(benson-inspect)를 쓰고, 이름이 nb_ 로 시작하는 칸에만 저장합니다.
// =====================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDAtsKTCyJWH_f8coxlPUu8S-1uqPG8gVk",
  authDomain: "benson-inspect.firebaseapp.com",
  projectId: "benson-inspect",
  storageBucket: "benson-inspect.firebasestorage.app",
  messagingSenderId: "350593894076",
  appId: "1:350593894076:web:edc8e078c705dc7d0172b9",
  measurementId: "G-3T2EKVB301"
};
const FIREBASE_SDK = "10.12.2";
/* 아이디는 그대로 두고 비밀번호를 새로 발급할 수 있게, 아이디 뒤에 보이지 않는 세대(gen) 주소를 붙입니다. 1 = 처음 만든 계정 */
export const MAX_GEN = 6;
export const emailOf = (id, gen = 1) => `${String(id).toLowerCase()}@${gen > 1 ? `s${gen}.` : ""}notice.${FIREBASE_CONFIG.authDomain}`;
export const DEMO = new URLSearchParams(location.search).has("demo");

/* ---------- 운영 기준: 바꾸려면 여기만 고칩니다 ---------- */
export const SNOOZE_MIN = 10;            // 긴급 팝업을 미뤘을 때 다시 뜨는 간격(분)
export const CATEGORIES = [
  ["ops", "매장운영"], ["promo", "프로모션"], ["new", "신제품"], ["manual", "매뉴얼"], ["pos", "POS"],
  ["edu", "교육"], ["finance", "회계·정산"], ["order", "발주"], ["delivery", "배달플랫폼"]
];
export const MAX_FILES = 5, MAX_FILE_MB = 10;   // 공지 하나에 올릴 수 있는 파일 수와 크기
const CHUNK = 900000;                            // 파일은 이 크기로 나눠 저장(한 칸 최대 1MB)
export const LEVELS = {
  urgent: { label: "긴급", desc: "즉시 조치가 필요할 때. 팝업이 뜨고, 확인할 때까지 다시 뜹니다." },
  important: { label: "중요", desc: "정책 변경·필수 숙지. 목록 위쪽에 올리고 확인 완료를 받습니다." },
  normal: { label: "일반", desc: "일반 안내. 목록에 올리고 열람 여부만 봅니다." }
};
export const catLabel = k => (CATEGORIES.find(c => c[0] === k) || [])[1] || "기타";

/* ---------- 작은 도구 ---------- */
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const ms = t => !t ? 0 : typeof t === "number" ? t : t.toMillis ? t.toMillis() : 0;
const p2 = n => String(n).padStart(2, "0");
export const fmtDay = t => { const d = new Date(ms(t) || Date.now()); return `${p2(d.getMonth() + 1)}.${p2(d.getDate())}`; };
export const fmtFull = t => { if (!ms(t)) return "방금"; const d = new Date(ms(t)); return `${d.getFullYear()}.${p2(d.getMonth() + 1)}.${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
export const fmtDue = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return ""; const d = new Date(+m[1], +m[2] - 1, +m[3]); return `${+m[2]}월 ${+m[3]}일(${"일월화수목금토"[d.getDay()]})까지`; };
const linkify = s => esc(s).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장이 안 돼도 동작에는 지장 없음 */ } };

/* 이 공지가 그 매장 대상인가 / 그 매장이 읽었나·확인했나 (수정 후 '다시 확인 요청'하면 rev가 올라 미확인으로 돌아감) */
export const isFor = (n, sid) => n.audType !== "stores" || (n.audStores || []).includes(sid);
export const fmtSize = b => b >= 1048576 ? `${(b / 1048576).toFixed(1)}MB` : `${Math.max(1, Math.round(b / 1024))}KB`;
export const markOf = (reads, n) => reads?.items?.[n.id] || {};
export const isRead = (reads, n) => (markOf(reads, n).rr || 0) >= (n.rev || 1);
export const isAcked = (reads, n) => (markOf(reads, n).ar || 0) >= (n.rev || 1);
export const isDone = (reads, n) => n.level === "normal" ? isRead(reads, n) || isAcked(reads, n) : isAcked(reads, n);
const RANK = { urgent: 0, important: 1, normal: 2 };
/* 정렬: 미확인 긴급 → 미확인 중요 → 나머지는 최신순 */
export function sortFor(reads) {
  const k = n => !reads || isDone(reads, n) ? 2 : RANK[n.level];
  const at = n => ms(n.createdAt) || Date.now();
  return (a, b) => k(a) - k(b) || at(b) - at(a);
}

/* =====================================================================
   데이터: Firebase
   ===================================================================== */
async function firebaseApi() {
  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK}`;
  const [A, AU, FS] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`), import(`${base}/firebase-firestore.js`)]);
  const app = A.initializeApp(FIREBASE_CONFIG, "benson-notice");     // 이름을 따로 둬서 점검앱 로그인과 섞이지 않음
  const auth = AU.getAuth(app), db = FS.getFirestore(app);
  const ts = () => FS.serverTimestamp();
  const C = c => FS.collection(db, "nb_" + c), D = (c, id) => FS.doc(db, "nb_" + c, id);
  const rows = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  const one = s => s.exists() ? { id: s.id, ...s.data() } : null;
  return {
    mode: "firebase",
    onAuth: cb => AU.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email } : null)),
    login: (email, pw) => AU.signInWithEmailAndPassword(auth, email, pw),
    /* 아이디 로그인: 세대별로 확인해 '사용 중'인 계정으로 들어감. 확인은 임시 창에서 해서 화면이 깜빡이지 않음 */
    async loginId(id, pw) {
      const app2 = A.initializeApp(FIREBASE_CONFIG, "notice-probe-" + Date.now());
      let stopped = "", bad = null;
      try {
        const a2 = AU.initializeAuth(app2, { persistence: AU.inMemoryPersistence }), db2 = FS.getFirestore(app2);
        for (const g of [...Array.from({ length: MAX_GEN - 1 }, (_, i) => i + 2), 1]) {
          const email = emailOf(id, g); let u;
          try { u = (await AU.signInWithEmailAndPassword(a2, email, pw)).user; }
          catch (e) { if (!/invalid-credential|wrong-password|user-not-found/.test(e?.code || "")) throw e; bad = e; continue; }
          const m = one(await FS.getDoc(FS.doc(db2, "nb_members", u.uid)));
          if (m && m.active !== false) { await AU.signInWithEmailAndPassword(auth, email, pw); return; }
          stopped ||= email;
        }
      } finally { A.deleteApp(app2).catch(() => {}); }
      if (stopped) { await AU.signInWithEmailAndPassword(auth, stopped, pw); return; }
      throw bad;
    },
    logout: () => AU.signOut(auth),
    async changePassword(uid, pw) { await AU.updatePassword(auth.currentUser, pw); try { await FS.updateDoc(D("members", uid), { mustChangePw: false }); } catch (e) { console.warn(e); } },
    /* 마스터는 nb_config/owner에 적힌 한 사람. 아직 없으면 점검앱 마스터가 최초 1회 등록 */
    async getMe(uid) {
      const o = one(await FS.getDoc(D("config", "owner")));
      if (o?.uid === uid) return { uid, name: o.name || "마스터", role: "master", active: true };
      const m = one(await FS.getDoc(D("members", uid)));
      if (m) return { ...m, uid };
      if (!o) { const x = one(await FS.getDoc(FS.doc(db, "members", uid))); if (x?.role === "master" && x.active === true) return { uid, name: x.name || "마스터", role: "claim", active: true }; }
      return null;
    },
    claimOwner: (uid, name) => FS.setDoc(D("config", "owner"), { uid, name, createdAt: ts() }),
    listMembers: async () => rows(await FS.getDocs(C("members"))).map(m => ({ ...m, uid: m.id })),
    listStoreAccounts: async () => rows(await FS.getDocs(FS.query(C("members"), FS.where("role", "==", "store")))).map(m => ({ ...m, uid: m.id })),
    listInspectStores: async () => rows(await FS.getDocs(FS.collection(db, "stores"))).filter(s => s.active !== false),
    updateMember: (uid, patch) => FS.updateDoc(D("members", uid), patch),
    /* 보조 로그인 창에서 만들어 마스터 로그인은 그대로 유지 */
    async createAccounts(list, onEach) {
      const sec = A.initializeApp(FIREBASE_CONFIG, "notice-" + Date.now());
      try {
        const sa = AU.initializeAuth(sec, { persistence: AU.inMemoryPersistence });
        for (const r of list) {
          try {
            const cred = await AU.createUserWithEmailAndPassword(sa, r.email, r.password);
            await AU.signOut(sa);
            await FS.setDoc(D("members", cred.user.uid), { ...r.doc, active: true, createdAt: ts() });
            onEach(r, null, cred.user.uid);
          } catch (e) { onEach(r, e); }
        }
      } finally { await A.deleteApp(sec); }
    },
    watchNotices: (n, cb, err) => FS.onSnapshot(FS.query(C("notices"), FS.orderBy("createdAt", "desc"), FS.limit(n)), s => cb(rows(s)), err),
    watchUrgent: (cb, err) => FS.onSnapshot(FS.query(C("notices"), FS.where("popup", "==", true)), s => cb(rows(s)), err),
    watchReads: (sid, cb, err) => FS.onSnapshot(D("reads", sid), s => cb(one(s) || { id: sid, items: {} }), err),
    watchAllReads: (cb, err) => FS.onSnapshot(C("reads"), s => cb(rows(s)), err),
    getNotice: async id => one(await FS.getDoc(D("notices", id))),
    listAllNotices: async () => rows(await FS.getDocs(C("notices"))),
    newId: () => FS.doc(C("notices")).id,
    createNotice: (id, data) => FS.setDoc(D("notices", id), { ...data, createdAt: ts(), updatedAt: ts() }),
    updateNotice: (id, patch) => FS.updateDoc(D("notices", id), { ...patch, updatedAt: ts() }),
    deleteNotice: id => FS.deleteDoc(D("notices", id)),
    /* 사진·파일: 유료 저장소 없이 문서 여러 칸으로 나눠 저장 */
    async putFile(meta, bytes, by, onPart) {
      for (let i = 0; i < meta.n; i++) {
        await FS.setDoc(D("files", `${meta.id}_${i}`), { by, data: FS.Bytes.fromUint8Array(bytes.subarray(i * CHUNK, (i + 1) * CHUNK)) });
        onPart?.(i + 1, meta.n);
      }
    },
    async getFile(meta, onPart) {
      let k = 0;
      const parts = await Promise.all(Array.from({ length: meta.n }, async (_, i) => {
        const s = await FS.getDoc(D("files", `${meta.id}_${i}`)); if (!s.exists()) throw new Error("파일을 찾을 수 없습니다. 올린 사람에게 다시 올려 달라고 요청해 주세요.");
        onPart?.(++k, meta.n); return s.data().data.toUint8Array();
      }));
      return new Blob(parts, { type: meta.type || "application/octet-stream" });
    },
    async dropFile(meta) { for (let i = 0; i < meta.n; i++) await FS.deleteDoc(D("files", `${meta.id}_${i}`)); },
    mark: (sid, nid, m) => FS.setDoc(D("reads", sid), { sid, updatedAt: ts(), items: { [nid]: { ...m, ...(m.ar ? { aAt: ts() } : { rAt: ts() }) } } }, { merge: true })
  };
}

/* =====================================================================
   데이터: 미리보기(주소 끝에 ?demo) — 저장되지 않습니다
   ===================================================================== */
function demoApi() {
  const now = Date.now(), H = 3600e3;
  const names = [["BSC0009", "벤슨 마포점"], ["BSC0021", "벤슨 목동점"], ["BSC0008", "벤슨 그랑서울"], ["BSC0003", "벤슨 서울역"], ["BSC0007", "벤슨 스타필드 수원"], ["BSC0004", "벤슨 청량리역점"]];
  const members = { "d-dept": { name: "담당자 예시", dept: "마케팅팀", role: "dept", loginId: "marketing", active: true }, "d-master": { name: "마스터 예시", role: "master", active: true } };
  names.forEach(([sid, name], i) => { members[i ? "d-s" + i : "d-store"] = { name, sid, role: "store", loginId: sid.toLowerCase(), active: true }; });
  const mk = (id, level, category, title, h, x = {}) => ({ id, level, category, title, body: "", todos: [], due: "", files: [], images: [], audType: "all", audStores: [], archived: false, popup: level === "urgent", rev: 1, byUid: "d-dept", byName: "담당자 예시", byDept: "마케팅팀", createdAt: now - h * H, ...x });
  const d = new Date(now + 24 * H), due = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const txt = new TextEncoder().encode("미리보기용 예시 파일입니다."), ex = { id: "demo", name: "1월 POP 교체 체크리스트.txt", size: txt.length, type: "text/plain", n: 1 };
  let notices = [
    mk("n1", "urgent", "order", "신정 연휴 식자재 발주 일정 변경 안내", 1, { due, byDept: "물류팀", todos: ["연휴 기간 사용량을 확인하고 발주 수량 입력하기", "냉동고 여유 공간 확인하기"], body: "신정 연휴로 물류센터가 쉬어 발주 마감 시간이 바뀝니다.\n\n마감 이후에는 추가 발주가 어려우니 꼭 시간 안에 넣어 주세요. (예시 내용입니다)" }),
    mk("n2", "important", "promo", "1월 온·오프라인 프로모션 시행 안내", 2, { files: [ex], todos: ["1월 POP로 교체하기", "근무자 전원에게 행사 내용 공유하기"], body: "1월 프로모션 내용과 매장 준비 사항입니다. (예시 내용입니다)" }),
    mk("n3", "important", "pos", "1월 프로모션 POS 자료수신 안내", 3, { byDept: "영업팀", todos: ["영업 시작 전 POS 자료수신 누르기", "키오스크 화면에 행사 메뉴가 보이는지 확인하기"], body: "자료수신을 하지 않으면 행사 할인이 적용되지 않습니다. (예시 내용입니다)" }),
    mk("n4", "normal", "new", "피넛초콜릿 신제품 판매 가이드", 22, { body: "신제품 특징과 고객 안내 문구입니다. (예시 내용입니다)" }),
    mk("n5", "important", "finance", "12월 매출 및 비용 마감 안내", 26, { byDept: "회계팀", body: "12월 비용 증빙을 기한 안에 제출해 주세요. (예시 내용입니다)" }),
    mk("n6", "normal", "ops", "매장 일일 점검 기준 안내", 47, { byDept: "영업팀", body: "오픈·마감 점검 기준입니다. (예시 내용입니다)" })
  ];
  const seen = (h, ids, ack = true) => ({ items: Object.fromEntries(ids.map(i => [i, ack ? { rr: 1, rAt: now - h * H, ar: 1, aAt: now - h * H } : { rr: 1, rAt: now - h * H }])) });
  const reads = { BSC0009: seen(20, ["n5", "n6"]), BSC0021: seen(1, ["n1", "n2", "n3", "n4", "n5", "n6"]), BSC0008: seen(.5, ["n1", "n5"]), BSC0003: seen(5, ["n6"]), BSC0007: seen(1, ["n1", "n2", "n4"], false) };
  const files = { demo: txt }, subs = new Set(); let auth = [], cur = null, seq = 1;
  const cp = o => o == null ? o : JSON.parse(JSON.stringify(o));
  const fire = () => subs.forEach(f => f());
  const sub = f => { subs.add(f); setTimeout(f, 0); return () => subs.delete(f); };
  const newest = () => [...notices].sort((a, b) => b.createdAt - a.createdAt);
  const mem = () => Object.entries(members).map(([uid, m]) => ({ ...cp(m), uid }));
  return {
    mode: "demo",
    onAuth(cb) { auth.push(cb); setTimeout(() => cb(cur), 0); return () => { auth = auth.filter(x => x !== cb); }; },
    async login(uid) { cur = { uid, email: "" }; auth.forEach(f => f(cur)); },
    async logout() { cur = null; auth.forEach(f => f(null)); },
    async changePassword() {}, async claimOwner() {},
    async getMe(uid) { return members[uid] ? { ...cp(members[uid]), uid } : null; },
    async listMembers() { return mem().filter(m => m.role !== "master"); },
    async listStoreAccounts() { return mem().filter(m => m.role === "store"); },
    async listInspectStores() { return [...names, ["BSC0016", "벤슨 이태원점"], ["BSC0017", "벤슨 대치점"]].map(([id, name]) => ({ id, name })); },
    async updateMember(uid, p) { Object.assign(members[uid], p); },
    async createAccounts(list, onEach) { for (const r of list) { const uid = "u" + seq++; members[uid] = { ...r.doc, active: true }; onEach(r, null, uid); } },
    watchNotices: (n, cb) => sub(() => cb(cp(newest().slice(0, n)))),
    watchUrgent: cb => sub(() => cb(cp(notices.filter(n => n.popup)))),
    watchReads: (sid, cb) => sub(() => cb({ id: sid, items: {}, ...cp(reads[sid] || {}) })),
    watchAllReads: cb => sub(() => cb(Object.entries(reads).map(([id, r]) => ({ id, ...cp(r) })))),
    async getNotice(id) { return cp(notices.find(n => n.id === id)) || null; },
    async listAllNotices() { return cp(notices); },
    newId: () => "x" + seq++,
    async createNotice(id, data) { notices.push({ id, ...cp(data), createdAt: Date.now() }); fire(); },
    async updateNotice(id, p) { Object.assign(notices.find(n => n.id === id), cp(p), { updatedAt: Date.now() }); fire(); },
    async deleteNotice(id) { notices = notices.filter(n => n.id !== id); fire(); },
    async putFile(meta, bytes) { files[meta.id] = bytes; },
    async getFile(meta) { if (!files[meta.id]) throw new Error("파일을 찾을 수 없습니다."); return new Blob([files[meta.id]], { type: meta.type }); },
    async dropFile(meta) { delete files[meta.id]; },
    async mark(sid, nid, m) { const r = reads[sid] ||= { items: {} }; r.items[nid] = { ...r.items[nid], ...m, ...(m.ar ? { aAt: Date.now() } : { rAt: Date.now() }) }; fire(); }
  };
}
let apiP;
export const getApi = () => apiP ||= DEMO ? Promise.resolve(demoApi()) : firebaseApi();
export const metaOf = (id, name, type, size) => ({ id, name, type, size, n: Math.max(1, Math.ceil(size / CHUNK)) });
const blobs = new Map();                        // 한 번 받은 파일은 화면을 닫기 전까지 다시 받지 않음(무료 한도 절약)
export async function loadBlob(meta, onPart) {
  if (!blobs.has(meta.id)) { const p = getApi().then(a => a.getFile(meta, onPart)); blobs.set(meta.id, p); p.catch(() => blobs.delete(meta.id)); }
  return blobs.get(meta.id);
}

export const markRead = async (n, sid, me) => (await getApi()).mark(sid, n.id, { rr: n.rev || 1, byName: me.name || "", by: me.uid });
export const markAck = async (n, sid, me) => (await getApi()).mark(sid, n.id, { rr: n.rev || 1, ar: n.rev || 1, byName: me.name || "", by: me.uid });

/* =====================================================================
   공지 본문 모양 (상세 화면과 팝업이 함께 씀)
   ===================================================================== */
export const levelChip = l => `<span class="bn-lv ${LEVELS[l] ? l : "normal"}">${LEVELS[l]?.label || "일반"}</span>`;
const fileMap = new Map();
export const extOf = n => (/\.([a-z0-9]{1,5})$/i.exec(n || "") || [, "파일"])[1].toUpperCase();
const isPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name), isImg = f => /^image\/(png|jpe?g|gif|webp)$/i.test(f.type);
const canView = f => isPdf(f) || isImg(f);
export function bodyHtml(n) {
  const due = fmtDue(n.due);
  (n.files || []).forEach(f => fileMap.set(f.id, f));
  return `${n.todos?.length || due ? `<div class="bn-todo"><div class="bn-todo-h"><b>매장에서 할 일</b>${due ? `<span>${due}</span>` : ""}</div>
      ${n.todos?.length ? `<ol>${n.todos.map(t => `<li>${linkify(t)}</li>`).join("")}</ol>` : ""}</div>` : ""}
    ${n.body ? `<div class="bn-body">${linkify(n.body)}</div>` : ""}
    ${n.images?.length ? `<div class="bn-imgs" data-imgs>${n.images.map(() => `<div class="bn-img">사진 불러오는 중…</div>`).join("")}</div>` : ""}
    ${n.files?.length ? `<div class="bn-files"><b>첨부 파일</b>${n.files.map(f => `<button type="button" data-file="${esc(f.id)}"><span class="bn-ext">${esc(extOf(f.name))}</span><span class="bn-fn">${esc(f.name)}<small>${fmtSize(f.size)}</small></span><span class="bn-go">${canView(f) ? "열기" : "내려받기"}</span></button>`).join("")}</div>` : ""}`;
}
export async function fillImages(root, n) {
  const box = root.querySelector("[data-imgs]"); if (!box) return;
  await Promise.all(n.images.map(async (m, i) => {
    const cell = box.children[i];
    try {
      const u = URL.createObjectURL(await loadBlob(m)); if (!cell) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "bn-img"; b.innerHTML = `<img src="${u}" alt="공지 사진 ${i + 1}">`; b.onclick = () => zoom(u);
      cell.replaceWith(b);
    } catch { if (cell) cell.textContent = "사진을 불러오지 못했습니다."; }
  }));
}
/* 첨부 파일 열기: 사진·PDF는 앱 안에서, 그 밖의 파일은 태블릿에 내려받기 */
function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-file]"); if (!b || b.disabled) return;
  const f = fileMap.get(b.dataset.file), go = b.querySelector(".bn-go"), old = go.textContent; if (!f) return;
  b.disabled = true; go.textContent = "받는 중…";
  try {
    const blob = await loadBlob(f, (k, n) => { if (n > 1) go.textContent = `받는 중 ${Math.round(k / n * 100)}%`; });
    if (isImg(f)) zoom(URL.createObjectURL(blob)); else if (isPdf(f)) await viewPdf(blob, f.name); else save(blob, f.name);
    go.textContent = old;
  } catch (x) { console.warn(x); go.textContent = "다시 시도"; }
  b.disabled = false;
});
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
let pdfP;
const loadPdfjs = () => pdfP ||= new Promise((ok, no) => { const t = document.createElement("script"); t.src = PDFJS + "pdf.min.js"; t.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js"; ok(pdfjsLib); }; t.onerror = () => { pdfP = null; no(new Error("PDF 보기 도구를 불러오지 못했습니다.")); }; document.head.appendChild(t); });
async function viewPdf(blob, name) {
  let doc;
  try { const L = await loadPdfjs(); doc = await L.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false, cMapUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/", cMapPacked: true }).promise; }
  catch (e) { console.warn(e); save(blob, name); return; }        // 못 열면 내려받기로 대신함
  const v = document.createElement("div"); v.className = "bn-pdf"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", name);
  v.innerHTML = `<div class="bn-pdf-h"><b>${esc(name)}</b><span>${doc.numPages}쪽</span><button type="button" data-s>내려받기</button><button type="button" data-c>닫기</button></div><div class="bn-pdf-m" tabindex="0"></div>`;
  document.body.appendChild(v); const m = v.querySelector(".bn-pdf-m"), prev = document.activeElement;
  const end = () => { v.remove(); io.disconnect(); doc.destroy(); prev?.focus?.(); };
  v.querySelector("[data-c]").onclick = end; v.querySelector("[data-s]").onclick = () => save(blob, name);
  v.addEventListener("keydown", e => { if (e.key === "Escape") end(); }); v.querySelector("[data-c]").focus();
  const w = Math.min(m.clientWidth - 24, 1000), first = (await doc.getPage(1)).getViewport({ scale: 1 });
  const io = new IntersectionObserver(es => es.forEach(async x => {          // 보이는 쪽부터 그려서 긴 매뉴얼도 바로 열림
    if (!x.isIntersecting || x.target.dataset.on) return; x.target.dataset.on = 1;
    try {
      const p = await doc.getPage(+x.target.dataset.p), v0 = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: w / v0.width * Math.min(devicePixelRatio || 1, 2) });
      x.target.style.height = `${w * v0.height / v0.width}px`; x.target.width = vp.width; x.target.height = vp.height;
      await p.render({ canvasContext: x.target.getContext("2d"), viewport: vp }).promise;
    } catch (e) { console.warn(e); }
  }), { root: m, rootMargin: "600px" });
  for (let i = 1; i <= doc.numPages; i++) { const c = document.createElement("canvas"); c.dataset.p = i; c.style.cssText = `width:${w}px;height:${w * first.height / first.width}px`; m.appendChild(c); io.observe(c); }
}
export function zoom(src) {
  const z = document.createElement("div"); z.className = "bn-zoom"; z.tabIndex = -1;
  z.innerHTML = `<img src="${esc(src)}" alt="공지 사진 크게 보기"><button type="button">닫기</button>`;
  z.onclick = () => z.remove(); z.onkeydown = e => { if (e.key === "Escape") z.remove(); };
  document.body.appendChild(z); z.querySelector("button").focus();
}
const css = document.createElement("style");
css.textContent = `
.bn-lv{display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:7px;font-size:13px;font-weight:700;white-space:nowrap;flex:none}
.bn-lv.urgent{background:#C2364B;color:#fff}.bn-lv.important{background:#F3E2B3;color:#5B4300}.bn-lv.normal{background:#E3EBF5;color:#3D5570}
.bn-todo{background:#EEF3F9;border-radius:12px;padding:16px 18px;margin:0 0 18px}
.bn-todo-h{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;justify-content:space-between;font-size:16px;color:#22364A}
.bn-todo-h span{font-weight:800;color:#C2364B}
.bn-todo ol{margin:10px 0 0;padding-left:24px;display:grid;gap:8px;font-size:17px;line-height:1.5;font-weight:600}
.bn-body{white-space:pre-wrap;overflow-wrap:anywhere;font-size:17px;line-height:1.7}
.bn-body a,.bn-todo a{color:#2F66A8}
.bn-imgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:18px}
.bn-img{border:1px solid #D6E0EC;border-radius:12px;background:#F6F8FB;min-height:120px;display:grid;place-items:center;padding:0;overflow:hidden;color:#5E6E7F;font:inherit;font-size:14px}
button.bn-img{cursor:zoom-in}.bn-img img{display:block;width:100%;max-height:420px;object-fit:contain}
.bn-files{display:grid;gap:8px;margin-top:20px}
.bn-files>button{display:flex;align-items:center;gap:14px;width:100%;min-height:64px;padding:10px 16px;border-radius:12px;border:1.5px solid #B9C7D8;background:#fff;color:#1E2B38;font:inherit;text-align:left;cursor:pointer}
.bn-ext{flex:none;min-width:52px;height:34px;padding:0 8px;border-radius:8px;background:#8AACDA;color:#14263A;display:grid;place-items:center;font-size:13px;font-weight:800}
.bn-fn{flex:1;min-width:0;font-weight:700;overflow-wrap:anywhere;font-size:16px;line-height:1.35}.bn-fn small{display:block;font-weight:500;color:#5E6E7F;font-size:14px}.bn-go{font-weight:700;color:#2F66A8;white-space:nowrap}
.bn-pdf{position:fixed;inset:0;z-index:390;background:#4A5663;display:flex;flex-direction:column}
.bn-pdf-h{display:flex;align-items:center;gap:12px;background:#8AACDA;color:#14263A;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px}.bn-pdf-h b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.bn-pdf-h span{white-space:nowrap;opacity:.85;margin-right:auto}
.bn-pdf-h button{min-height:48px;padding:0 18px;border-radius:10px;border:0;background:rgba(255,255,255,.55);color:#14263A;font:inherit;font-weight:700;white-space:nowrap}.bn-pdf-h [data-c]{background:#fff;color:#22364A}
.bn-pdf-m{flex:1;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px}.bn-pdf-m canvas{background:#fff;flex:none}
.bn-zoom{position:fixed;inset:0;z-index:400;background:rgba(12,20,30,.92);display:grid;place-items:center;padding:16px}
.bn-zoom img{max-width:100%;max-height:calc(100vh - 100px);object-fit:contain}
.bn-zoom button{min-height:48px;padding:0 28px;border:0;border-radius:12px;background:#fff;color:#1E2B38;font:inherit;font-weight:700}
.bn-pop-bg,.bn-bar{font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:#1E2B38;word-break:keep-all;box-sizing:border-box}
.bn-pop-bg *,.bn-bar *{box-sizing:border-box}
.bn-pop-bg{position:fixed;inset:0;z-index:300;background:rgba(18,28,40,.62);display:grid;place-items:center;padding:16px}
.bn-pop{width:100%;max-width:720px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);background:#fff;border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(10,20,30,.4)}
.bn-pop-h{background:#C2364B;color:#fff;padding:16px 24px;display:flex;justify-content:space-between;gap:12px;font-size:17px;font-weight:800}
.bn-pop-h span{font-weight:600;font-size:15px}
.bn-pop-m{padding:22px 24px;overflow:auto;flex:1;min-height:0}
.bn-pop-m h2{margin:0 0 6px;font-size:26px;line-height:1.35;letter-spacing:-.02em}
.bn-meta{color:#5E6E7F;font-size:14px;margin:0 0 18px}
.bn-pop-f{display:flex;gap:10px;padding:14px 24px 18px;border-top:1px solid #D6E0EC}
.bn-pop-f button{min-height:60px;border-radius:14px;font:inherit;font-size:17px;font-weight:700;cursor:pointer;flex:1;border:1.5px solid #D6E0EC;background:#fff;color:#1E2B38}
.bn-pop-f .go{flex:2;background:#8AACDA;border-color:#8AACDA;color:#14263A;font-weight:800}
.bn-bar{position:fixed;left:50%;transform:translateX(-50%);top:calc(76px + env(safe-area-inset-top,0px));z-index:290;width:min(680px,calc(100vw - 24px));background:#fff;border:1px solid #D6E0EC;border-radius:14px;box-shadow:0 10px 30px rgba(20,32,45,.25);display:flex;align-items:center;gap:12px;padding:12px 12px 12px 16px}
.bn-bar div{flex:1;min-width:0}.bn-bar b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.bn-bar small{color:#5E6E7F;font-size:13px}
.bn-bar a,.bn-bar button{display:inline-flex;align-items:center;min-height:48px;padding:0 16px;border-radius:10px;font:inherit;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;white-space:nowrap}
.bn-bar a{background:#8AACDA;color:#14263A}.bn-bar button{border:0;background:transparent;color:#5E6E7F;padding:0 10px}
.bn-home{font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;display:flex;align-items:center;gap:14px;min-height:72px;padding:14px 18px;border-radius:14px;text-decoration:none;margin:0 0 16px;background:#F3E2B3;color:#3F2F00}
.bn-home.urgent{background:#C2364B;color:#fff}.bn-home div{flex:1;min-width:0}.bn-home b{display:block;font-size:17px}.bn-home small{font-size:14px}.bn-home>span{font-weight:700;white-space:nowrap}
.bn-count{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:#C2364B;color:#fff;font-size:13px;font-weight:800;margin-left:8px;vertical-align:1px}
.bn-pop-bg :focus-visible,.bn-bar :focus-visible,.bn-files :focus-visible,.bn-imgs :focus-visible,.bn-zoom :focus-visible{outline:3px solid #22364A;outline-offset:2px}
@media (max-width:520px){.bn-pop-h{padding:14px 18px}.bn-pop-m{padding:18px}.bn-pop-m h2{font-size:21px}.bn-pop-f{padding:12px 18px;flex-direction:column-reverse}.bn-pop-f button{min-height:52px;flex:none}.bn-bar .bn-lv{display:none}}`;
document.head.appendChild(css);

/* 알림음: 화면을 한 번이라도 만진 뒤부터 소리가 납니다(브라우저 정책) */
let ac;
addEventListener("pointerdown", () => { try { ac ||= new AudioContext(); ac.resume(); } catch { /* 소리 없이 진행 */ } });
function chime() {
  try {
    if (!ac || ac.state !== "running") return;
    [880, 1175, 880].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .22;
      o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .21);
    });
  } catch { /* 소리 없이 진행 */ }
}

/* 화면 계속 켜두기: 매장 태블릿이 꺼지면 팝업도 볼 수 없어서, 기기별로 켜고 끌 수 있게 함 */
const WAKE = "nb_wake"; let lock = null, wakeFor = false;
export const markTablet = yes => lsSet("nb_tablet", yes);
export const wakeSupported = "wakeLock" in navigator;
export const wakeOn = () => lsGet(WAKE, true);      // 매장 태블릿은 기본으로 켜 둠
async function applyWake() {
  if (!wakeSupported) return;
  try {
    if (wakeOn() && wakeFor && document.visibilityState === "visible") { if (!lock || lock.released) lock = await navigator.wakeLock.request("screen"); }
    else if (lock) { await lock.release(); lock = null; }
  } catch { /* 배터리 절약 모드 등에서는 거절될 수 있음 */ }
}
export function setWake(on) { lsSet(WAKE, on); return applyWake(); }
export function wakeStore(yes) { wakeFor = yes; return applyWake(); }
document.addEventListener("visibilitychange", applyWake); addEventListener("pointerdown", applyWake);

/* =====================================================================
   팝업·알림 (매장 계정에서만)
   ===================================================================== */
const SNOOZE = "nb_snooze", SEEN = "nb_seen";
const ON_PAGE = location.pathname.endsWith("notice.html");
let stopNow = null;
export const stopPopup = () => { stopNow?.(); stopNow = null; };
export async function startPopup(me) {
  stopPopup();
  const api = await getApi(), sid = me.sid;
  let offs = [], urgent = [], recent = [], reads = null, gotU = false, gotR = false, open = null, bar = null, timer = null, ready = false;
  const kOf = n => `${sid}:${n.id}:${n.rev || 1}`;

  const onHash = () => render();
  const stop = () => { offs.forEach(f => f()); offs = []; closePop(); bar?.remove(); bar = null; clearTimeout(timer); reads = null; removeEventListener("hashchange", onHash); };
  const closePop = () => { open?.el.remove(); open = null; };
  const mine = list => list.filter(n => !n.archived && isFor(n, sid));

  function render() {
    if (!reads || !gotU || !gotR) return;
    const todo = mine(urgent).filter(n => !isAcked(reads, n)).sort((a, b) => ms(a.createdAt) - ms(b.createdAt));
    const fresh = mine(recent).filter(n => !isDone(reads, n));
    drawHome(todo, fresh);
    drawBar(fresh.filter(n => n.level !== "urgent")); ready = true;
    const snooze = lsGet(SNOOZE, {}), now = Date.now(), due = todo.filter(n => !(snooze[kOf(n)] > now));
    clearTimeout(timer);
    const next = Math.min(...todo.map(n => snooze[kOf(n)] || 0).filter(t => t > now));
    if (Number.isFinite(next)) timer = setTimeout(render, next - now + 200);
    if (open && !due.some(n => kOf(n) === open.key)) closePop();
    if (!open && due.length) show(due[0], due.length);
    else if (open) open.el.querySelector("[data-n]").textContent = due.length > 1 ? `${due.length}건 남음` : "";
  }

  function show(n, count) {
    const el = document.createElement("div"); el.className = "bn-pop-bg";
    el.innerHTML = `<div class="bn-pop" role="alertdialog" aria-modal="true" aria-labelledby="bnT">
      <div class="bn-pop-h">긴급 공지<span data-n>${count > 1 ? `${count}건 남음` : ""}</span></div>
      <div class="bn-pop-m" tabindex="0"><h2 id="bnT">${esc(n.title)}</h2><p class="bn-meta">${esc(catLabel(n.category))} · ${fmtFull(n.createdAt)}</p>${bodyHtml(n)}</div>
      <div class="bn-pop-f"><button type="button" data-later>${SNOOZE_MIN}분 뒤 다시 보기</button><button type="button" class="go" data-ok>확인 완료</button></div></div>`;
    document.body.appendChild(el); open = { el, key: kOf(n) };
    fillImages(el, n); chime();
    const go = el.querySelector("[data-ok]"), prev = document.activeElement; go.focus();
    el.addEventListener("keydown", e => {            // 팝업 밖으로 초점이 나가지 않게
      if (e.key !== "Tab") return;
      const f = [...el.querySelectorAll("a,button,[tabindex='0']")], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    });
    el.querySelector("[data-later]").onclick = () => {
      const now = Date.now(), s = Object.fromEntries(Object.entries(lsGet(SNOOZE, {})).filter(([, t]) => t > now));
      s[kOf(n)] = now + SNOOZE_MIN * 60e3; lsSet(SNOOZE, s);
      closePop(); prev?.focus?.(); render();
    };
    go.onclick = () => {
      go.disabled = true; go.textContent = "저장 중…";
      markAck(n, sid, me).catch(e => { console.warn(e); if (open?.el === el) { go.disabled = false; go.textContent = "저장 실패, 다시 누르기"; } });
      setTimeout(() => { if (open?.el === el && !go.disabled) return; if (open?.el === el) { go.disabled = false; go.textContent = "인터넷 확인 후 다시 누르기"; } }, 8000);
    };
  }

  function drawBar(list) {
    const seen = lsGet(SEEN, []), n = list.filter(x => !seen.includes(kOf(x))).sort((a, b) => RANK[a.level] - RANK[b.level] || ms(b.createdAt) - ms(a.createdAt));
    if (ON_PAGE && /^#\/n\//.test(location.hash)) { bar?.remove(); bar = null; return; }
    if (!n.length) { bar?.remove(); bar = null; return; }
    if (ON_PAGE && !ready) { lsSet(SEEN, [...new Set([...seen, ...n.map(kOf)])].slice(-200)); return; }   // 공지 화면을 연 것 자체가 목록을 본 것
    if (bar?.dataset.k === kOf(n[0])) return;
    const isNew = ready; bar?.remove();
    bar = document.createElement("div"); bar.className = "bn-bar"; bar.setAttribute("role", "status"); bar.dataset.k = kOf(n[0]);
    bar.innerHTML = `${levelChip(n[0].level)}<div><b>${esc(n[0].title)}</b><small>${n.length > 1 ? `새 공지 ${n.length}건` : "새 공지"}</small></div><a href="${ON_PAGE ? "" : "notice.html"}#/n/${esc(n[0].id)}">보기</a><button type="button">닫기</button>`;
    const done = () => { lsSet(SEEN, [...new Set([...lsGet(SEEN, []), ...n.map(kOf)])].slice(-200)); bar?.remove(); bar = null; };
    bar.querySelector("button").onclick = done; bar.querySelector("a").addEventListener("click", done);
    document.body.appendChild(bar); if (isNew) chime();
  }

  function drawHome(todo, fresh) {                 // 관리자앱 첫 화면: 미확인 개수와 확인 요청 띠
    const box = document.querySelector("[data-notice-home]"); if (!box) return;
    const n = new Set([...todo, ...fresh].map(x => x.id)).size, link = document.querySelector('a[href="notice.html"] b');
    if (link) { link.querySelector(".bn-count")?.remove(); if (n) link.insertAdjacentHTML("beforeend", `<span class="bn-count" aria-label="미확인 ${n}건">${n}</span>`); }
    const f = todo[0] || fresh.find(x => x.level === "important");
    box.innerHTML = f ? `<a class="bn-home ${f.level}" href="notice.html#/n/${esc(f.id)}"><div><b>${esc(f.title)}</b><small>${f.level === "urgent" ? "긴급 확인 요청" : "확인이 필요한 중요 공지"}</small></div><span>확인하기</span></a>` : "";
  }

  const err = e => console.warn("공지 알림 연결 실패", e?.code || e);
  offs = [api.watchUrgent(r => { urgent = r; gotU = true; render(); }, err),
    api.watchNotices(5, r => { recent = r; gotR = true; render(); }, err),
    api.watchReads(sid, r => { reads = r; render(); }, err)];
  addEventListener("hashchange", onHash);
  stopNow = stop;
}

/* 관리자앱의 다른 화면(첫 화면·매장 점검·매장 컨설팅)에서: 공지센터에 매장 계정으로 로그인돼 있으면 알림을 켬 */
export async function autoPopup() {
  const api = await getApi();
  api.onAuth(async u => {
    stopPopup(); wakeStore(false);
    const box = document.querySelector("[data-notice-home]"); if (box) box.innerHTML = "";
    if (!u) {                                      // 매장 태블릿으로 쓰던 기기인데 로그아웃된 경우만 알려 줌
      if (box && lsGet("nb_tablet", false)) box.innerHTML = `<a class="bn-home" href="notice.html"><div><b>공지센터에서 로그아웃됐어요</b><small>로그인해야 긴급 공지 팝업이 떠요</small></div><span>로그인</span></a>`;
      return;
    }
    try { const m = await api.getMe(u.uid); if (m?.role === "store" && m.active !== false) { await startPopup(m); wakeStore(true); } } catch (e) { console.warn("공지 알림을 켜지 못했습니다", e?.code || e); }
  });
}
