// 날마다 하나씩 푸는 퍼즐. 모두 그 화면에 있는 것만으로 풀린다
import { $, $$, app, im, snd, wait, page, head, say, SAY, HINT, hints } from './ui.js';
const bad = t => { snd(s => s.wrong(0)); say(t); }, ok_ = t => { snd(s => s.good(0)); say(t); };
const nl = t => new Promise(t);

// 1일차: 달라진 곳
const SPOT = [['거울이 벽 쪽으로 돌아가 있어요.', 56, 67, 27, 53, 61, 40], ['문이 열려 있어요.', 71, 100, 19, 57, 85, 39], ['슬리퍼가 침대 앞에 와 있어요.', 46, 57, 53, 59, 51.8, 56], ['의자가 침대 쪽으로 돌아가 있어요.', 49, 70, 57, 83, 60, 68]];
export const differ = () => nl(ok => {
  let day = 'roomB'; const found = new Set();
  page(head('오늘 사진에서 달라진 곳 네 군데') + `<div class="photo"><img id="ph" alt="내 방 사진"><button class="tap" aria-label="사진에서 달라진 곳 누르기"></button></div><div class="row"><button class="btn" data-d="roomA">어제 사진</button><button class="btn" data-d="roomB">오늘 사진</button></div>${SAY('두 사진을 번갈아 보고, 오늘 사진에서 누르세요. 0 / 4')}${HINT}`);
  const box = $('.photo'), show = () => { $('#ph').src = im(day); $$('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === day)); $$('.ring').forEach(x => x.hidden = day === 'roomA'); };
  show(); $$('[data-d]').forEach(b => b.onclick = () => { day = b.dataset.d; snd(s => s.key(0)); show(); });
  const left = () => SPOT.findIndex((_, k) => !found.has(k));
  hints(i => { const k = left(); return k < 0 ? '다 찾았어요.' : i % 2 ? '정답: ' + SPOT[k][0] : '힌트: ' + ['키가 큰 물건을 보세요.', '밖으로 나가는 곳을 보세요.', '바닥에 있던 작은 것이 움직였어요.', '앉는 물건을 보세요.'][k]; });
  $('.tap').onclick = async e => {
    if (found.size === 4) return; const q = box.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 100, y = (e.clientY - q.top) / q.height * 100;
    if (x < 33 && y > 17 && y < 36) { snd(s => s.crack(0, .5)); return say('거기는 달라진 곳이 아니에요. 어제도 있었어요.'); }
    if (day === 'roomA') return say('오늘 사진에서 찾아 누르세요.');
    const i = SPOT.findIndex(s => x >= s[1] && x <= s[2] && y >= s[3] && y <= s[4]);
    if (i < 0) return bad('여기는 그대로예요. ' + found.size + ' / 4');
    if (found.has(i)) return say('이미 찾은 곳이에요. ' + found.size + ' / 4');
    found.add(i); const o = document.createElement('i'); o.className = 'ring'; o.style.left = SPOT[i][5] + '%'; o.style.top = SPOT[i][6] + '%'; box.append(o);
    ok_(SPOT[i][0] + ' ' + found.size + ' / 4'); if (found.size === 4) { await wait(2000); ok(); }
  };
});

// 방 평면도 바탕
const ROOM = `<rect x="2" y="2" width="216" height="260" fill="#d8d3c2" stroke="#23211b" stroke-width="4"/><rect x="136" y="0" width="56" height="7" fill="#7a2a10"/>`;
const spot = (n, x, y) => `<g class="spot" tabindex="0" role="button" aria-label="${n}번 자리" data-k="${n}"><circle cx="${x}" cy="${y}" r="28" fill="transparent"/><circle cx="${x}" cy="${y}" r="14" fill="#23211b"/><text x="${x}" y="${y + 5}" style="fill:#fff">${n}</text></g>`;
const tap = (sel, f) => $$(sel).forEach(g => { g.onclick = () => f(g); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(g); } }; });

export const where = () => nl(ok => {
  page(head('이 사진은 어디에서 찍었을까요?') + `<div class="two"><div class="photo"><img src="${im('roomB')}" alt="오늘 받은 내 방 사진"></div><svg class="plan" viewBox="0 0 220 264" role="group" aria-label="내 방 평면도">${ROOM}
    <g fill="#b9b29c" stroke="#23211b" stroke-width="1.5"><rect x="42" y="12" width="66" height="128"/><rect x="172" y="118" width="40" height="80"/><circle cx="141" cy="160" r="11"/></g><text x="75" y="80">침대</text><text x="192" y="162">책상</text><text x="150" y="26">문</text>
    ${spot(1, 178, 34)}${spot(2, 22, 26)}${spot(3, 198, 240)}${spot(4, 22, 240)}</svg></div>${SAY('평면도에서 번호를 누르세요.')}<div id="hi"></div>${HINT}`);
  let step = 0;
  hints(i => step ? (i % 2 ? '정답: 천장에 닿은 높이예요.' : '힌트: 책상 윗면과 스탠드 꼭대기가 다 내려다보여요. 천장도 아주 가까워요.') : (i % 2 ? '정답: 3번이에요.' : '힌트: 사진에서 가장 크게 보이는 물건이 찍은 자리와 가장 가까워요.'));
  tap('.spot', g => {
    if (step) return; if (g.dataset.k !== '3') return bad(g.dataset.k + '번에서는 책상이 이렇게 가까이 보이지 않아요.');
    step = 1; g.querySelectorAll('circle')[1].setAttribute('fill', '#a33a12'); ok_('책상 바로 뒤예요. 그럼 얼마나 높은 곳에서 찍었을까요?');
    $('#hi').innerHTML = ['의자에 앉은 높이', '서서 팔을 든 높이', '천장에 닿은 높이'].map((t, i) => `<button class="btn" data-h="${i}">${t}</button>`).join('');
    $$('[data-h]').forEach(b => b.onclick = async () => { if (step === 2) return; if (b.dataset.h !== '2') return bad('그 높이에서는 천장이 이렇게 가까이 안 보여요.'); step = 2; snd(s => { s.bed(.2, 1); s.crack(.5, .35, .7); }); say('천장이에요. 사람이 서 있을 수 없는 자리예요.'); await wait(3000); ok(); });
  });
});

// 2일차: 두 엄마의 답장에서 가짜 고르기
const TWIN = [
  ['반찬 뭐 보냈는지 기억나?', ['장조림이랑 깻잎, 멸치볶음 보냈지', 1], ['깻잎 보냈잖아. 어제 라면이랑 먹더라', 0], '어제 무엇과 먹었는지는 이 방에서 봐야 알 수 있어요.', '송장에는 반찬 이름만 있어요. 어떻게 먹었는지는 없어요.'],
  ['우리 집 몇 층인지 알아?', ['4층. 위에는 아무도 안 살아', 0], ['4층이라며. 송장에 그렇게 썼는데', 1], '4층이 맨 위층이라는 말은 메모 어디에도 없어요.', '두 답장 모두 4층은 맞아요. 덧붙인 말을 보세요.'],
  ['내가 새로 산 거 뭐게?', ['침대 샀다고 했잖아. 잠은 잘 오니?', 1], ['침대. 파란 이불도 잘 골랐더라', 0], '이불 색은 통화에서 말한 적이 없어요.', '이삿날 통화에서 나온 물건은 하나뿐이에요.']];
export const twins = async () => {
  for (let n = 0; n < 3; n++) await nl(ok => {
    const [q, a, b, why, hint] = TWIN[n]; let over = false;
    page(head('가짜의 답장을 누르세요') + `<div class="facts"><strong>진짜 엄마가 아는 것</strong><p>엄마는 이 집에 온 적이 없다.</p><p>택배 송장: 해솔빌라 4층, 장조림, 깻잎, 멸치볶음</p><p>이삿날 통화: “나 침대 새로 샀어.”</p></div><p class="ask">${n + 1} / 3 &nbsp;${q}</p><button class="rep" data-r="${a[1]}">${a[0]}</button><button class="rep" data-r="${b[1]}">${b[0]}</button>${SAY('이 집에 와 본 사람만 할 수 있는 말을 찾으세요.')}${HINT}`);
    hints(['힌트: ' + hint, '정답: “' + (a[1] ? b : a)[0] + '”']);
    $$('.rep').forEach(r => r.onclick = async () => { if (over) return; if (r.dataset.r === '1') return bad('이건 이 집에 와 보지 않아도 할 수 있는 말이에요.'); over = true; r.classList.add('bad'); ok_(why); await wait(3000); ok(); });
  });
};

// 3일차: 발소리 따라가기
const WALK = [['침대 쪽', -1, 0, 3], ['창문 쪽', 0, 1, 2], ['책상 쪽', 1, 0, 2], ['문 쪽', 0, -1, 4], ['침대 쪽', -1, 0, 1]], X = 5, Y = 6;
export const steps = () => nl(ok => {
  const c = 40; let over = false, playing = false;
  const cells = Array.from({ length: X * Y }, (_, i) => `<rect class="spot" tabindex="0" role="button" aria-label="왼쪽에서 ${i % X + 1}번째, 위에서 ${(i / X | 0) + 1}번째 칸" data-k="${i}" x="${20 + i % X * c}" y="${22 + (i / X | 0) * c}" width="${c}" height="${c}" fill="${i === 3 * X + 4 ? '#d9a441' : '#d8d3c2'}" stroke="#8d8772"/>`).join('');
  page(head('발소리가 멈춘 칸을 누르세요') + `<svg class="plan big" viewBox="0 0 240 284" role="group" aria-label="천장을 칸으로 나눈 그림"><rect width="240" height="284" fill="#b9b29c"/>${cells}<g pointer-events="none"><text x="120" y="16">문</text><text x="120" y="278">창문</text><text x="10" y="138" style="writing-mode:vertical-rl;text-anchor:middle">침대</text><text x="230" y="138" style="writing-mode:vertical-rl;text-anchor:middle">책상</text><text x="200" y="167">시작</text></g></svg>
    <ol class="log">${WALK.map((w, i) => `<li data-l="${i}">${i + 1}. ${w[0]} ${w[3]}걸음</li>`).join('')}</ol>${SAY('노란 칸에서 시작해 한 걸음에 한 칸씩 움직였어요.')}<button class="btn" id="play">발소리 듣기</button>${HINT}`);
  hints(['힌트: 3번까지 따라가면 맨 아래 줄, 책상 쪽에서 두 번째 칸이에요.', '정답: 위에서 두 번째 줄의 한가운데 칸이에요.']);
  $('#play').onclick = async () => { if (playing) return; playing = true; let x = 4; for (let i = 0; i < WALK.length; i++) { const li = $(`[data-l="${i}"]`); if (!li || over) return; li.classList.add('on'); for (let k = 0; k < WALK[i][3] && !over; k++) { x += WALK[i][1]; snd(s => s.step(0, 1.1, (x - 2) / 2.4, .35)); await wait(430); } await wait(420); li.classList.remove('on'); } playing = false; };
  tap('.spot', async g => { if (over) return; if (+g.dataset.k !== 1 * X + 2) return bad('여기가 아니에요. 노란 칸에서 다시 한 칸씩 따라가 보세요.'); over = true; g.setAttribute('fill', '#a33a12'); ok_('여기서 발소리가 멈췄어요. 문 바로 앞, 내 머리 위예요.'); await wait(3000); ok(); });
});

// 4일차: 높은 곳에서 찍은 사진부터
export const order = () => nl(ok => {
  const P = ['h3', 'h1', 'h4', 'h2'], right = ['h1', 'h2', 'h3', 'h4']; let got = [], over = false;
  page(head('높은 곳에서 찍은 사진부터 차례로 누르세요') + `<div class="four">${P.map((n, i) => `<button data-p="${n}" aria-label="사진 ${i + 1}"><img src="${im(n)}" alt="높이가 다른 내 방 사진"></button>`).join('')}</div>${SAY('네 장 모두 같은 방이에요. 0 / 4')}${HINT}`);
  hints(['힌트: 책상 윗면이 넓게 보일수록 높은 곳에서 찍은 사진이에요.', '정답: 오른쪽 위, 오른쪽 아래, 왼쪽 위, 왼쪽 아래 순서예요.']);
  const draw = () => $$('.four button').forEach(b => { const i = got.indexOf(b.dataset.p); b.className = i < 0 ? '' : 'on'; b.querySelector('b')?.remove(); if (i >= 0) b.insertAdjacentHTML('beforeend', `<b>${i + 1}</b>`); });
  $$('.four button').forEach(b => b.onclick = async () => {
    if (over) return; const n = b.dataset.p; if (got.includes(n)) { got = got.slice(0, got.indexOf(n)); draw(); return say(got.length + ' / 4'); }
    got.push(n); snd(s => s.key(0)); draw(); say(got.length + ' / 4'); if (got.length < 4) return;
    if (got.join() !== right.join()) { got = []; setTimeout(draw, 500); return bad('순서가 달라요. 처음부터 다시 눌러 보세요.'); }
    over = true; ok_('천장, 문틀, 책상, 침대. 밤마다 조금씩 내려왔어요.'); await wait(3400); ok();
  });
});

// 5일차: 찢어진 쪽지
const NOTE = ['이 집에 살면 엄마한테서 문자가', '온다. 우리 엄마가 아니다. 밤마다 조금씩', '내려온다. 어디까지 왔는지 알고 싶으면 벽을 보는', '거울을 바로 돌려라. 거울을 돌려놓은 건 그 사람', '이다. 거울에는 그 사람이 서 있는', '자리가 보이니까.'];
export const strips = () => nl(ok => {
  let o = [3, 0, 4, 2, 5, 1], sel = -1, over = false;
  page(head('찢어진 쪽지를 이어 붙이세요') + `<div class="strips"></div>${SAY('두 조각을 차례로 누르면 자리가 바뀌어요.')}${HINT}`);
  const draw = () => { $('.strips').innerHTML = o.map((k, i) => `<button data-i="${i}" class="${i === sel ? 'on' : ''}">${NOTE[k]}</button>`).join(''); $$('.strips button').forEach(b => b.onclick = async () => {
    if (over) return; const i = +b.dataset.i; if (sel < 0) { sel = i; snd(s => s.key(0)); return draw(); }
    if (sel !== i) { [o[i], o[sel]] = [o[sel], o[i]]; snd(s => s.paper(0)); } sel = -1; draw();
    if (o.every((k, j) => k === j)) { over = true; ok_('쪽지가 이어졌어요. 전에 살던 사람이 남긴 글이에요.'); await wait(1200); const n = document.createElement('button'); n.className = 'btn go'; n.textContent = '거울 앞으로 간다'; app.append(n); n.scrollIntoView({ block: 'end' }); n.onclick = () => ok(); }
    else say('맨 위에서부터 ' + (o.findIndex((k, j) => k !== j)) + '조각이 맞아요.');
  }); };
  hints(i => i % 2 ? '정답의 첫 줄: “' + NOTE[0] + '” 다음은 “' + NOTE[1] + '”' : '힌트: 줄 끝에서 끊긴 말이 다음 줄 첫 말로 이어져요. 첫 조각은 “이 집에”로 시작해요.'); draw();
});

// 6일차: 물건들이 가리키는 곳
const TO = [40, 166], THING = [['거울', 112, 52], ['의자', 150, 178], ['슬리퍼', 128, 104], ['스탠드', 194, 150]], CAND = [[1, 30, 34], [2, 96, 236], [3, 40, 166], [4, 196, 60], [5, 40, 236], [6, 178, 236]];
export const point = () => nl(ok => {
  let over = false;
  const arrow = ([n, x, y]) => { const a = Math.atan2(TO[1] - y, TO[0] - x), g = a * 180 / Math.PI; return `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M-14 0H16M8 -7L17 0L8 7" fill="none" stroke="#7a2a10" stroke-width="4"/></g><text x="${x}" y="${y - 14}" style="font-size:13px">${n}</text>`; };
  page(head('물건들이 함께 가리키는 곳은 어디일까요?') + `<svg class="plan big" viewBox="0 0 220 264" role="group" aria-label="화살표가 그려진 방 평면도">${ROOM}<g fill="#c6bfa9" stroke="#8d8772"><rect x="8" y="8" width="62" height="136"/><rect x="8" y="188" width="62" height="70"/></g><text x="39" y="92" style="font-size:13px">침대</text><text x="39" y="212" style="font-size:13px">옷장</text>${CAND.map(c => spot(...c)).join('')}<g id="rays" stroke="#a33a12" stroke-width="2" stroke-dasharray="5 4"></g><g pointer-events="none">${THING.map(arrow).join('')}</g></svg>${SAY('화살표를 끝까지 이으면 한 곳에서 만나요. 번호를 누르세요.')}${HINT}`);
  hints(i => { if (i) { $('#rays').innerHTML = THING.map(t => `<path d="M${t[1]} ${t[2]}L${TO}"/>`).join(''); return '정답: 네 선이 3번에서 만나요.'; } $('#rays').innerHTML = THING.slice(0, 2).map(t => `<path d="M${t[1]} ${t[2]}L${t[1] + (TO[0] - t[1]) * .6} ${t[2] + (TO[1] - t[2]) * .6}"/>`).join(''); return '힌트: 거울과 의자의 선을 조금 이어 놓았어요.'; });
  tap('.spot', async g => { if (over) return; if (g.dataset.k !== '3') return bad(g.dataset.k + '번을 벗어나는 화살표가 있어요.'); over = true; g.querySelectorAll('circle')[1].setAttribute('fill', '#a33a12'); snd(s => s.ring(.6, 1, -.6, .5)); ok_('침대와 옷장 사이 틈이에요. 벨소리도 그 안에서 나요.'); await wait(3400); ok(); });
});

// 7일차: 못 보낸 문자
const PART = ['선우야', '밥은 먹었니', '눈 온다, 미끄러우니 조심해', '엄마가'], MORE = ['지우야', '덥다, 물 많이 마셔', '이모가'];
export const letter = () => nl(ok => {
  const T = [PART[3], MORE[1], PART[1], MORE[0], PART[2], MORE[2], PART[0]]; let got = [], over = false;
  page(head('마지막 문자를 완성해 주세요') + `<div class="old"><small>7월, 비</small>선우야. 밥은 먹었니. 비 온다, 우산 챙겨. 엄마가.</div><div class="old"><small>8월, 더위</small>선우야. 밥은 먹었니. 덥다, 물 많이 마셔. 엄마가.</div><div class="old"><small>10월, 바람</small>선우야. 밥은 먹었니. 바람 분다, 창문 닫고 자. 엄마가.</div><div class="blank"><small class="dim">12월, 눈. 보내지 못함</small><div id="line"></div></div><div class="tiles">${T.map((t, i) => `<button data-t="${i}">${t}</button>`).join('')}</div><button class="btn" id="undo">하나 지우기</button>${SAY('앞에 보낸 문자들을 보고 네 조각을 차례로 고르세요.')}${HINT}`);
  hints(['힌트: 부르는 말, 안부, 날씨, 보낸 사람 순서예요. 12월에는 눈이 왔어요.', '정답: ' + PART.join('. ') + '.']);
  const draw = () => { $('#line').textContent = got.length ? got.map(i => T[i]).join('. ') + '.' : '…'; $$('[data-t]').forEach(b => b.disabled = got.includes(+b.dataset.t)); }; draw();
  $('#undo').onclick = () => { if (!over) { got.pop(); draw(); } };
  $$('[data-t]').forEach(b => b.onclick = async () => { if (over || got.length > 3) return; got.push(+b.dataset.t); snd(s => s.key(0)); draw(); if (got.length < 4) return;
    if (got.map(i => T[i]).join() !== PART.join()) { bad('앞의 문자들과 다른 곳이 있어요. 다시 골라 보세요.'); const w = got; setTimeout(() => { if (got === w && !over) { got = []; draw(); } }, 900); return; }
    over = true; ok_('문자가 완성됐어요.'); await wait(2200); ok(); });
});
