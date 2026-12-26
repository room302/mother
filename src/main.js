import { $, $$, app, wake, page, press, snd, stop, setup, setQuiet, isQuiet, load as pics, say, wait, light } from './ui.js';
import { DAYS } from './days.js';
import { load, store, now, onBack, sendOut } from './platform.js';

const TITLE = '엄마는 그 집에 온 적이 없다', N = 7, NTH = ['', '첫째 날', '둘째 날', '셋째 날', '넷째 날', '다섯째 날', '여섯째 날', '일곱째 날'];
let G; // { done: {날: 끝낸 시각}, at: {날: 이어 할 토막}, quiet }
const save = () => store(G);
// 앞의 날을 끝낸 뒤 첫 자정이 지나면 다음 날이 열린다
const opens = d => { if (d === 1) return 0; const t = G.done[d - 1]; if (!t) return Infinity; const m = new Date(t); m.setHours(24, 0, 0, 0); return m.getTime(); };
const ALL = 'all' in document.documentElement.dataset; // 평가용: 모든 날이 열려 있다
const ready = d => ALL || now() >= opens(d);
const left = d => { const m = Math.max(1, Math.ceil((opens(d) - now()) / 60000)); return m >= 60 ? `${m / 60 | 0}시간 ${m % 60 ? m % 60 + '분' : ''}`.trim() : m + '분'; };

function list() {
  stop(); snd(s => s.bed(0, .3)); const fresh = !G.done[1] && !G.at[1], cur = [1, 2, 3, 4, 5, 6, 7].find(d => !G.done[d]);
  app.innerHTML = `<div class="open"><h1>${TITLE}</h1><p>${fresh ? '이사한 지 사흘째 밤, 엄마가 내 방 사진을 보내왔다.' : cur ? DAYS[cur].recap : '일곱 밤의 이야기를 모두 봤어요.'}</p>
    <ol class="days">${DAYS.slice(1).map((D, i) => { const d = i + 1, ok = ready(d) || G.done[d]; return `<li><button data-d="${d}" class="${d === cur && ok ? 'now' : ''}" ${ok ? '' : 'disabled'}><span>${NTH[d]}</span><b>${ok ? D.title : '잠김'}</b><span>${G.done[d] ? '다시 보기' : ok ? (G.at[d] ? '이어서 하기' : '시작하기') : G.done[d - 1] ? left(d) + ' 뒤' : ''}</span></button></li>`; }).join('')}</ol>
    <p class="dim">하루에 한 편씩, 자정이 지나면 열려요. 밤에 이어폰을 끼고 하면 가장 무서워요.</p><p class="dim">갑자기 놀라는 장면과 큰 소리가 있어요. 심장이 약하거나 어린이라면 하지 마세요.</p>
    <button class="btn" data-q>${isQuiet() ? '소리 켜기' : '소리 끄기'}</button></div>`;
  scrollTo(0, 0);
  $$('[data-d]').forEach(b => b.onclick = () => play(+b.dataset.d));
  $('[data-q]').onclick = e => { flip(); e.target.textContent = isQuiet() ? '소리 켜기' : '소리 끄기'; };
}
function flip() { const q = !isQuiet(); setQuiet(q); G.quiet = q; save(); }

let turn = 0;
async function play(d) {
  stop(); const me = ++turn, D = DAYS[d]; wake(); snd(s => s.bed(.45)); pics(D.pics);
  for (let i = G.done[d] ? 0 : G.at[d] || 0; i < D.parts.length; i++) {
    if (!G.done[d]) { G.at[d] = i; save(); }
    await D.parts[i](); if (me !== turn) return; if (i + 1 < D.parts.length) snd(s => s.bed(.4));
  }
  if (!G.done[d]) { G.done[d] = now(); delete G.at[d]; save(); }
  end(d);
}
function end(d) {
  const D = DAYS[d]; page(`<div class="open"><p class="dim">${NTH[d]} 끝</p><h1>${d < N ? D.tease : TITLE}</h1><p>${d < N ? (ready(d + 1) ? NTH[d + 1] + ' 이야기가 열려 있어요.' : `${NTH[d + 1]}은 오늘 밤 0시에 열려요. ${left(d + 1)} 남았어요.`) : '일곱 밤의 이야기가 끝났어요. 끝까지 함께해 줘서 고마워요.'}</p>
    ${d < N && ready(d + 1) ? `<button class="btn go" id="on">${NTH[d + 1]} 시작하기</button>` : ''}<button class="btn" id="share">친구에게 공유하기</button><button class="btn" id="out">목록으로</button></div>`);
  light(); snd(s => s.bed(.25)); $('#out').onclick = list; if ($('#on')) $('#on').onclick = () => play(d + 1);
  $('#share').onclick = async () => { const k = await sendOut(`${D.share}.\n${TITLE}, ${NTH[d]}. 밤에 소리 켜고 혼자 해 봐.`); if (k !== 'open') toast(k === 'copy' ? '문구를 복사했어요. 친구에게 붙여 넣어 주세요.' : '공유하지 못했어요. 잠시 뒤 다시 눌러 주세요.'); };
}
let tt; const toast = t => { const x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(tt); tt = setTimeout(() => x.hidden = true, 2600); };

const leave = () => { turn++; list(); };
load().then(s => { G = { done: {}, at: {}, ...s }; setup({ back: leave, flip, quiet: !!G.quiet }); list(); onBack(leave); setInterval(() => { if ($('.days') && document.visibilityState === 'visible') { const f = document.activeElement?.dataset?.d, y = scrollY; list(); scrollTo(0, y); if (f) $(`[data-d="${f}"]`)?.focus(); } }, 30000); });
