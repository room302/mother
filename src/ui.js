// 화면과 소리를 다루는 공통 도구
export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export const app = $('#app'), dark = $('#dark'), im = n => './img/' + n + '.jpg';
let S = null, quiet = false, run = 0, back = () => {}, flip = () => {};
export const setup = o => { back = o.back; flip = o.flip; quiet = o.quiet; };
export const snd = f => { if (S) try { f(S); } catch (e) { console.error(e); } };
export const shake = p => { try { if (!quiet && navigator.vibrate) navigator.vibrate(p); } catch {} };
export function wake() { if (S) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(); c.resume(); S = window.makeSound(c); S.mute(quiet);
  document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else c.resume(); }); }
export const setQuiet = v => { quiet = v; if (S) S.mute(v); };
export const hush = (on = true) => { if (S) S.mute(on || quiet); }; // 벨소리를 바로 끊는다
export const isQuiet = () => quiet;
// 목록으로 나가거나 다른 날을 열면 앞서 돌던 장면은 여기서 멈춘다
export const stop = () => { run++; dark.className = ''; dark.innerHTML = ''; dark.style.backgroundImage = ''; };
export const wait = ms => { const r = run; return new Promise(ok => setTimeout(() => { if (r === run) ok(); }, ms * (window.SPEED || 1))); };
export const press = el => { const r = run; return new Promise(ok => { el.onclick = () => { if (r === run) { el.onclick = null; ok(); } }; }); };
export const load = list => list.forEach(n => { const i = new Image(); i.src = im(n); });

const down = () => scrollTo(0, document.body.scrollHeight);
export function page(html) { app.innerHTML = `<div class="top row"><button data-back>목록</button><button data-mute style="text-align:right;padding:0">${quiet ? '소리 켜기' : '소리 끄기'}</button></div>` + html; $('[data-back]').onclick = back; $('[data-mute]').onclick = e => { flip(); e.target.textContent = quiet ? '소리 켜기' : '소리 끄기'; }; scrollTo(0, 0); }
export const head = t => `<div class="head"><h2>${t}</h2></div>`;
export const say = t => { $('#say').textContent = t; };
export const SAY = (t = ' ') => `<p class="say" id="say" aria-live="polite">${t}</p>`;
export function button(t, where = app) { const b = document.createElement('button'); b.className = 'btn go'; b.textContent = t; where.append(b); down(); return b; }
export async function next(t) { const b = button(t); await press(b); snd(s => s.key(0)); b.remove(); }
export const hints = list => { let i = 0; const b = $('#hint'); b.onclick = () => { const h = typeof list === 'function' ? list(i) : list[Math.min(i, list.length - 1)]; i++; say(h); b.textContent = '힌트 더 보기'; }; };
export const HINT = '<button class="btn" id="hint">힌트 보기</button>';

// ---------- 문자 ----------
export function chat(who) { page(head(who) + '<div class="chat" id="chat" aria-live="polite"></div>'); }
export function add(cls, html) { const p = document.createElement('div'); p.className = 'b ' + cls; p.innerHTML = html; $('#chat').append(p); down(); return p; }
const DOTS = '<i></i><i></i><i></i>';
export async function mom(text, think = 1500) { const d = add('dots', DOTS); await wait(think); d.remove(); add('', text); snd(s => s.buzz(0, .7)); shake([120, 80, 120]); await wait(900); }
export async function gone(ms) { const d = add('dots', DOTS); await wait(ms); d.remove(); } // 쓰다가 만다
export async function pic(n, alt) { add('pic', `<img src="${im(n)}" alt="${alt}">`); snd(s => s.buzz(0, .7)); shake([120, 80, 120]); await wait(1100); }
export async function reply(text) { const b = button(text); await press(b); b.remove(); snd(s => s.key(0)); add('me', text); await wait(700); }
export async function sys(text, ms = 1300) { add('sys', text); await wait(ms); }

// ---------- 사진과 어둠 ----------
export function photo(title, n, alt, over = '') { page(head(title) + `<div class="photo"><img id="ph" src="${im(n)}" alt="${alt}">${over}</div>` + SAY()); }
export async function tell(...lines) { for (const l of lines) { say(l); await wait(1500 + l.length * 65); } }
export const show = (n, dim) => { dark.style.backgroundImage = n ? `url(${im(n)})` : ''; dark.style.filter = dim ? `brightness(${dim})` : ''; };
export async function black(ms, ear = true) { dark.innerHTML = ''; show(''); dark.classList.add('on'); snd(s => { s.bed(0, .08); if (ear) s.ear(0, ms / 1000 + 2); }); await wait(ms); }
export const light = () => { dark.className = ''; show(''); };
