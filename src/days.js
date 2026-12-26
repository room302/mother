// 일곱 날의 이야기. 하루는 몇 토막으로 나뉘고, 나갔다 오면 멈춘 토막부터 이어진다
import { $, dark, snd, shake, wait, page, head, say, SAY, next, press, button, chat, add, mom, gone, pic, reply, sys, photo, tell, show, black, light, im, hush } from './ui.js';
import * as P from './puzzles.js';
const E = '엄마', REAL = '엄마 (이모 전화)';
// 갑자기 나타난다: 어둠 → 흐릿한 형체 → 얼굴
async function appear(n, { dim = .10, hold = 1900, before = 1600, dark: d = 2200, sound } = {}) {
  await black(d); show(n, dim); await wait(before); show(n);
  snd(sound || (s => { s.scream(0, .66, .82); s.croak(.5, 1.5, .9); })); shake([400]); await wait(hold); show(''); await wait(2600);
}

export const DAYS = [null,
{ title: '달라진 사진', recap: '이사한 지 사흘째 밤이에요.', pics: ['roomA', 'roomB', 'roomN', 'look0', 'look1', 'look2', 'look3', 'look4', 'above0', 'above1'], share: '엄마가 내 방 사진을 보냈다. 엄마는 우리 집에 온 적이 없는데', parts: [
  async () => {
    chat(E); await sys('이사 사흘째, 밤 11시 40분', 1400);
    await mom('자니?'); await reply('아직. 엄마는?'); await mom('네 방 사진 보고 있었어');
    await pic('roomA', '어젯밤 내 방 사진'); await mom('이건 어제', 900); await pic('roomB', '오늘 밤 내 방 사진'); await mom('이건 오늘', 900); await mom('뭐가 달라졌게?', 1800); await next('사진 비교하기');
  },
  P.differ,
  async () => { chat(E); await wait(500); await reply('엄마 이거 어디서 찍었어?'); await gone(2600); await wait(1500); await mom('맞혀 봐', 700); await next('사진 자세히 보기'); },
  P.where,
  async () => {
    chat(E); await wait(500); await reply('엄마 우리 집 언제 왔어?'); await gone(1900); await wait(1300); await gone(3200); await wait(1800);
    await mom('엄마는 그 집에 간 적이 없는데', 900); await wait(900); await reply('그럼 이거 누가 찍은 거야'); await gone(2400); await wait(2200); await mom('어제 사진 왼쪽 위', 500); await next('어제 사진 크게 보기');
    photo('어제 사진, 왼쪽 위', 'look0', '천장에 사람이 붙어 있다'); snd(s => { s.bed(0, .08); s.ear(0, 9); });
    await wait(2600); say('어제도 있었어요.'); await wait(2600);
    const ph = $('#ph'); ph.src = im('look1'); snd(s => s.crack(0, .7)); say('사진인데.'); await wait(1500);
    ph.src = im('look3'); snd(s => s.crack(0, 1)); await wait(900); ph.src = im('look2'); snd(s => s.crack(0, 1.2)); say(''); await wait(1900);
    ph.src = im('look4'); snd(s => { s.crack(0, 1); s.croak(.1, 1.7, .9); }); shake(60); await wait(2000); $('.photo').innerHTML = ''; say('사진을 불러올 수 없습니다.'); await wait(2000);
    chat(E); await wait(1200); await pic('roomN', '방금 찍힌 내 방 사진. 침대에 내가 앉아 있고, 천장 구석에는 아무도 없다'); await mom('이건 지금', 1200); await next('사진 크게 보기');
    photo('지금 사진', 'roomN', '침대에 내가 앉아 있고, 왼쪽 위 천장에는 아무도 없다'); await tell('침대에 앉아 있는 건 나예요.', '왼쪽 위에는 이제 아무도 없어요.', '이 사진을 찍은 자리는, 천장이었어요.');
    snd(s => s.crawl(0, 5)); await wait(5600); snd(s => s.hair(0)); await wait(1500); say('머리 위에서 뭔가 내려와 어깨에 닿았어요.'); await wait(1200); await next('위를 본다');
    await black(2300); show('above0'); await wait(1700); show('above1'); snd(s => { s.scream(0, .66, .82); s.croak(.5, 1.5, .9); }); shake([400]); await wait(1900); show(''); await wait(3000);
  },
  async () => { chat('모르는 번호'); light(); await wait(700); await mom('지우야 엄마야. 이모 전화로 보내', 600); await mom('엄마 어제 휴대폰을 잃어버렸어'); await mom('혹시 엄마 번호로 문자 오면'); await mom('답장하지 마', 2200); await wait(1500); }],
  tease: '엄마가 둘이에요.' },

{ title: '두 엄마', recap: '엄마 번호로 내 방 사진이 왔어요. 진짜 엄마는 휴대폰을 잃어버렸대요.', pics: ['call0', 'bed1'], share: '엄마가 둘이다. 둘 다 자기가 진짜라고 한다', parts: [
  async () => {
    chat(E); await sys('이사 나흘째, 밤 11시 20분'); await mom('지우야 엄마 휴대폰 찾았어'); await reply('어디서 찾았어?'); await gone(2600); await mom('가까운 데서', 700); await next('다른 문자 보기');
    chat(E); await mom('지우야 엄마야. 아직 이모 전화야', 700); await mom('그 번호에 답장 안 했지?'); await wait(700); await sys('이름이 둘 다 엄마로 떠요.'); await sys('같은 것을 물어보고 가짜를 찾아야 해요.'); await next('두 엄마에게 물어보기');
  },
  P.twins,
  async () => {
    chat(E); await wait(500); await reply('너 누구야'); await gone(2800); await wait(1200); await mom('엄마한테 왜 그래', 700); await mom('얼굴 보면 알잖아', 1900); await wait(500);
    page(`<div class="ringing"><p class="dim">영상통화</p><h1>엄마</h1><button class="btn go" id="yes">받기</button><button class="btn" id="no">거절</button></div>`);
    snd(s => s.ring(0, 6)); shake([400, 300, 400]); await new Promise(ok => { $('#yes').onclick = ok; $('#no').onclick = ok; }); hush(); await wait(250); hush(false);
    photo('엄마와 영상통화 중', 'call0', '어둡고 낮은 곳에서 내다본 방. 사람의 두 다리가 보인다'); snd(s => s.bed(.12)); await tell('화면이 어두워요. 낮은 곳이에요.', '누가 걸터앉아 있어요. 다리만 보여요.');
    snd(s => s.breath(0, 0)); await wait(1400); await tell('내가 발을 움직였더니, 화면 속 발도 움직였어요.'); snd(s => s.whisper(0, 0)); await tell('“발 시리겠다.”'); await next('침대 밑을 본다');
    await appear('bed1');
  },
  async () => { chat(REAL); light(); await wait(900); await mom('지우야 아까 전화가 왜 그래', 700); await mom('쿵쿵거려서 네 말이 하나도 안 들리더라'); await mom('위층 사람들 원래 그렇게 뛰니?', 1800); await reply('엄마'); await reply('여기 맨 위층이야'); await wait(1500); }],
  tease: '천장에서 발소리가 나요.' },

{ title: '맨 위층', recap: '가짜 엄마는 침대 밑에 있었어요. 그리고 이 집 위에는 아무도 살지 않아요.', pics: ['hatch0', 'hatch1', 'hatch2'], share: '우리 집은 맨 위층인데, 위에서 발소리가 난다', parts: [
  async () => {
    chat(REAL); await sys('이사 닷새째, 새벽 1시 10분'); await mom('오늘은 이모 집으로 와. 거기 있지 말고'); await reply('막차 끊겼어. 아침에 갈게'); await mom('그럼 불 다 켜 놓고 있어', 1200); await wait(900);
    snd(s => { s.step(0, 1, .8); s.step(.7, 1, .5); s.step(1.4, 1.1, .2); }); await sys('천장에서 발소리가 나요.', 2200); snd(s => { s.step(0, 1.1, -.1); s.step(.7, 1.1, -.4); }); await sys('느리게, 한 걸음씩.', 1900); await next('발소리 따라가기');
  },
  P.steps,
  async () => {
    photo('문 앞 천장', 'hatch0', '천장 점검구의 뚜껑이 열려 있고 안은 캄캄하다'); snd(s => s.creak(0, 0, 1)); await tell('천장 점검구예요.', '이사 온 날에는 닫혀 있었어요.', '발소리는 뚜껑 위에서 멈췄어요.'); await next('휴대폰 불을 비춘다');
    await black(1500); show('hatch0'); await wait(1700); show(''); snd(s => s.hair(0)); await wait(1500); show('hatch1'); snd(s => s.crack(0, 1, 0)); await wait(1500); show(''); await wait(1000);
    show('hatch2'); snd(s => { s.drop(0); s.scream(.05, .72, .8); }); shake([400]); await wait(1900); show(''); await wait(2600);
  },
  async () => { chat(E); light(); await wait(1200); await mom('놀랐니', 600); await gone(2200); await mom('위에만 있으려니까 네가 잘 안 보여서', 1200); await mom('이제 내려가 있을게', 2200); await wait(1500); }],
  tease: '사진을 찍은 자리가 밤마다 낮아져요.' },

{ title: '내려오는 사진', recap: '천장 점검구에 있던 엄마가 이제 내려와 있겠대요.', pics: ['h1', 'h2', 'h3', 'h4', 'back0', 'pil1'], share: '엄마가 보내는 사진이 밤마다 낮아진다. 오늘은 침대 높이다', parts: [
  async () => { chat(E); await sys('이사 엿새째, 밤 12시 5분'); await mom('그동안 찍은 거 보내 줄게'); for (const n of ['h3', 'h1', 'h4', 'h2']) await pic(n, '내 방 사진'); await reply('이걸 언제 다 찍었어'); await gone(1900); await mom('높은 데서부터 보면 알아', 900); await next('사진 순서 맞추기'); },
  P.order,
  async () => {
    chat(E); await wait(500); await reply('지금 어디 있어?'); await gone(3000); await wait(2200); await mom('누워 있어', 700); await wait(1200); await sys('새벽 3시. 깜빡 잠이 들었다가 진동에 깼어요.', 1900); await pic('back0', '누워 있는 사람의 뒤통수'); await mom('이건 지금', 900); await next('사진 크게 보기');
    photo('지금 사진', 'back0', '누워서 휴대폰을 보는 사람의 뒷모습'); snd(s => s.bed(.1)); await tell('누워서 휴대폰을 보는 사람이에요.', '베개도, 옷도 내 거예요.', '그럼 이걸 찍은 사람은 내 등 뒤에 누워 있어요.');
    snd(s => s.breath(0, .85)); await wait(2400); say('목덜미에 숨이 닿았어요.'); snd(s => s.breath(.6, .85)); await wait(2400); await next('돌아눕는다');
    await appear('pil1', { dark: 2800, sound: s => { s.sting(0); s.whisper(.1, .8); s.croak(.4, 1.6, 1, .5); }, hold: 2300 });
  },
  async () => { chat(REAL); light(); await wait(900); await mom('집주인하고 통화했어', 700); await mom('전에 살던 사람도 한 달을 못 채웠대'); await mom('나가면서 이상한 말을 했다더라', 1700); await reply('무슨 말?'); await mom('침대 옆 벽지는 뜯지 말라고', 2300); await wait(1500); }],
  tease: '벽지 안에 쪽지가 있어요.' },

{ title: '벽을 보는 거울', recap: '엄마는 밤마다 조금씩 내려왔어요. 전에 살던 사람은 벽지를 뜯지 말라고 했대요.', pics: ['mirB', 'mir0', 'mir1'], share: '거울이 벽을 보고 있다. 내가 돌려놓은 게 아니다', parts: [
  async () => { chat(REAL); await sys('이사 이레째, 밤 11시 50분'); await mom('짐은 다 쌌니?'); await reply('응. 이사 차는 모레 아침에 와'); await mom('이틀만 버텨. 엄마도 갈게', 1300); await wait(700); snd(s => s.paper(0)); await sys('침대 옆 벽지가 들떠 있어요.', 1700); await sys('안에서 찢어진 쪽지가 나왔어요.', 1500); await next('쪽지 맞추기'); },
  P.strips,
  async () => {
    photo('침대 옆 거울', 'mirB', '벽을 보고 돌아서 있는 전신거울'); await tell('거울은 사흘째 되던 밤부터 벽을 보고 있었어요.', '내가 돌려놓은 게 아니에요.'); await next('거울을 바로 돌린다');
    snd(s => s.creak(0, 0, 1.4)); await wait(900); photo('거울 속', 'mir0', '거울 속에 내가 서 있다'); await tell('내가 보여요.', '뒤에는 아무도 없어요.'); snd(s => s.heart(0, 4)); await wait(3000); say('불이 깜빡였어요.');
    await black(1100, false); light(); show(''); await wait(1300); snd(s => s.ear(0, 4)); await black(1500, false); show('mir1'); snd(s => { s.sting(0); s.gasp(.1, 1); s.croak(.6, 1.7, 1, .3); }); shake([400]); await wait(2500); show(''); await wait(2400);
  },
  async () => { chat(E); light(); await wait(1000); await mom('이제 숨을 필요 없겠다', 900); await wait(1100); snd(s => s.ring(0, 2, -.6, .5)); await sys('방 안에서 휴대폰이 울려요.', 2300); await sys('엄마가 잃어버린 휴대폰의 벨소리예요.', 2300); }],
  tease: '벨소리는 벽 쪽에서 나요.' },

{ title: '벨이 울리는 틈', recap: '거울을 돌리자 바로 뒤에 서 있었어요. 엄마가 잃어버린 휴대폰은 이 방에서 울려요.', pics: ['gap0', 'gap1'], share: '잃어버린 엄마 휴대폰이 내 방 틈새에서 울린다', parts: [
  async () => { chat(REAL); await sys('이사 여드레째, 밤 12시 30분'); await mom('생각났어'); await mom('반찬 상자 쌀 때 휴대폰을 같이 넣었나 봐', 1700); await reply('그럼 처음부터 이 방에 있었네'); await wait(700); snd(s => s.ring(0, 1, -.6, .5)); await sys('또 벨이 울려요.', 1900); await sys('방 안 물건들이 모두 돌아가 있어요. 한 곳을 가리키는 것처럼.', 1900); await next('어디를 가리키는지 보기'); },
  P.point,
  async () => {
    photo('침대와 옷장 사이', 'gap0', '좁은 틈 안쪽에서 푸른 불빛이 새어 나온다'); snd(s => s.ring(0, 2, 0, .6)); await tell('좁은 틈에서 휴대폰 불빛이 새어 나와요.', '손을 넣으면 닿을 것 같아요.'); await wait(900); snd(s => s.bed(0, .05)); say('벨이 멈췄어요. 누가 받은 것처럼.'); await wait(2600); await next('틈 안을 들여다본다');
    await black(2600); show('gap0', .6); await wait(1900); show('gap1'); snd(s => { s.gasp(0, 1.2); s.claw(.1); s.croak(.7, 1.8, 1); }); shake([400]); await wait(2500); show(''); await wait(2400);
  },
  async () => {
    page(head('엄마가 잃어버린 휴대폰') + `<div class="old"><small>보내지 못한 문자 1통. 받는 사람: 선우</small>선우야. 밥은</div>` + SAY()); light(); await tell('발밑에 휴대폰이 놓여 있어요.', '엄마가 쓴 문자가 아니에요. 선우라는 사람도 몰라요.'); await next('엄마에게 물어보기');
    chat(REAL); await mom('집주인한테 물어봤어', 900); await mom('그 집에 처음 살던 사람 이름이 선우래'); await mom('선우 엄마가 병원에서 매일 문자를 보냈는데', 1800); await mom('마지막 문자는 다 못 쓰고 돌아가셨대', 2300); await wait(700); await mom('아들이 이사 간 것도 모르고', 2000); await wait(1500); }],
  tease: '마지막 밤, 엄마가 부탁을 해요.' },

{ title: '못 보낸 문자', recap: '이 집에 있던 건 선우의 엄마였어요. 아들이 이사 간 것도 모르고 기다렸대요.', pics: ['door0', 'door1', 'roomZ'], share: '엄마가 마지막으로 부탁을 했다. 못 보낸 문자가 있다고', parts: [
  async () => { chat(E); await sys('이사 가기 전 마지막 밤'); await mom('내일 가니?'); await reply('네'); await gone(3400); await wait(1500); await mom('문자 하나만 써 줄래', 900); await mom('손이 말을 안 들어서', 1700); await next('못 보낸 문자 보기'); },
  P.letter,
  async () => {
    chat(E); await wait(500); add('me', '선우에게 문자를 보냈어요.'); snd(s => s.warm(0)); await wait(2600); await gone(2600); await wait(900); await reply('저는 선우가 아니에요'); await gone(2800); await wait(2200); await mom('알아', 700); await wait(1500); await mom('그래도 밥은 먹었니', 2400); await reply('네. 먹었어요'); await gone(1800); await mom('그럼 엄마 갈게', 1200); await wait(700);
    snd(s => s.creak(0, .3, 1.5)); await sys('현관문이 열리는 소리가 났어요.', 2300); await next('현관을 본다');
    photo('현관', 'door0', '문이 열려 있고 복도는 텅 비어 있다'); snd(s => s.bed(.1)); await tell('문이 열려 있어요.', '복도에는 아무도 없어요.'); await wait(1300);
    await black(1700); show('door1'); snd(s => { s.sting(0); s.croak(.5, 2, .9); }); shake([400]); await wait(3300); show(''); await wait(2300); photo('현관', 'door0', '문이 열려 있고 복도는 텅 비어 있다'); light(); snd(s => s.warm(0)); await tell('이번에는 정말 아무도 없어요.', '천장도, 침대 밑도, 거울 속도.'); await next('아침이 될 때까지 기다린다');
  },
  async () => {
    chat(REAL); await sys('아침 9시'); await mom('엄마 도착했어. 문 열어'); await reply('응 지금 나가'); await sys('엄마가 처음으로 이 집에 왔어요. 짐을 다 싸고 침대에 나란히 앉아 쉬었어요.', 2600); await sys('엄마는 이모 집으로 돌아갔어요.', 1900); await mom('오늘 찍은 사진 잘 나왔더라'); await pic('roomZ', '아침의 내 방. 침대에 나와 엄마가 나란히 앉아 있다'); await reply('응 잘 나왔네'); await gone(2600); await wait(1600); await mom('근데 지우야', 1200); await wait(1300); snd(s => { s.bed(0, .08); s.ear(0, 9); }); await mom('이거 누가 찍어 준 거니?', 2600); await wait(2600); await next('사진 크게 보기');
    photo('오늘 사진', 'roomZ', '천장 구석에서 내려다본 방. 나와 엄마가 침대에 앉아 있다'); await tell('방에는 엄마와 나, 둘뿐이었어요.', '사진은 천장에서 찍혔어요.'); snd(s => s.crack(0, .8, .8)); await wait(3000); await black(1800); await wait(400);
  }],
  tease: '' }];
