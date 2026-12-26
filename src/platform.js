// 스토어와 웹 버전에서 쓰는 저장, 시각, 뒤로가기, 공유. 토스에 올릴 때는 이 파일만 바꾼다.
// 광고, 방문 통계, 로그인이 없다. 진행 기록은 이 기기(localStorage)에만 남는다.

const KEY = 'mother-7';

// ---------- 시각 ----------
// 기기 시계를 돌려 다음 날을 미리 열기 어렵게, 게임을 올려 둔 서버의 시각에 맞춘다. 인터넷이 없으면 기기 시각을 쓴다.
let offset = 0;
export const now = () => Date.now() + offset;
const sync = async () => {
  const r = await fetch('./manifest.webmanifest', { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(1500) });
  const t = Date.parse(r.headers.get('date')); if (t > 1e12 && Math.abs(t - Date.now()) > 60000) offset = t - Date.now();
};

// ---------- 저장 ----------
let last = '';
export const load = async () => {
  await sync().catch(() => {});
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && v.s ? v.s : {}; } catch { return {}; }
};
export const store = s => {
  const body = JSON.stringify(s); if (body === last) return; last = body;
  try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), uid: null, s })); } catch {}
};

// ---------- 화면과 뒤로가기 ----------
const inList = () => !!document.querySelector('.days');
export const onBack = fn => { // Esc 키와 브라우저의 뒤로가기는 게임 안에서 한 단계씩 돌아간다. 목록에서는 막지 않는다.
  addEventListener('keydown', e => { if (e.key === 'Escape' && !inList()) fn(); });
  const guard = () => { if (!inList() && !(history.state && history.state.g)) history.pushState({ g: 1 }, ''); };
  document.addEventListener('click', () => setTimeout(guard));
  addEventListener('popstate', () => { if (!inList()) { fn(); guard(); } });
};

// ---------- 공유 ----------
export const sendOut = async text => {
  const t = location.protocol === 'https:' ? `${text}\n${new URL('./', location.href).href}` : text;
  if (navigator.share) try { await navigator.share({ text: t }); return 'open'; } catch (e) { if (e.name === 'AbortError') return 'open'; }
  try { await navigator.clipboard.writeText(t); return 'copy'; } catch { return 'fail'; }
};

if ('serviceWorker' in navigator && location.port !== '4308') navigator.serviceWorker.register('./sw.js').catch(() => {});
