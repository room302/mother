// 엄마는 그 집에 온 적이 없다: 모든 소리를 실시간으로 합성한다. 외부 음원 없음.
window.makeSound = ctx => {
  const R = ctx.sampleRate;
  const buf = (sec, fn, ch = 1) => {
    const b = ctx.createBuffer(ch, Math.ceil(sec * R), R);
    for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); fn(d, c); }
    return b;
  };
  const white = buf(4, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
  const brown = buf(9, d => {
    let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
    const n = R / 2 | 0; for (let i = 0; i < n; i++) d[i] = d[i] * i / n + d[d.length - n + i] * (1 - i / n); // 이음매 없애기
  }, 2);
  // 콘크리트 복도의 울림
  const room = buf(3.2, d => {
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / R, k = .5 * Math.exp(-t * 1.1) + .06;
      l += k * ((Math.random() * 2 - 1) - l);
      d[i] = l * Math.exp(-t * 2.1) * (t < .012 ? t / .012 : 1);
    }
    for (const t of [.011, .019, .031, .047, .068]) d[t * R * (1 + Math.random() * .1) | 0] += .5 * Math.exp(-t * 14);
  }, 2);

  const out = ctx.createGain(), lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -9; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2;
  out.gain.value = .9; const last = ctx.createGain(); last.gain.value = .82; out.connect(lim).connect(last).connect(ctx.destination);
  const verb = ctx.createConvolver(); verb.buffer = room; verb.connect(out);

  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const filt = (type, f, q = .7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  // 소리 하나를 내보내는 길: dry 직접음, wet 복도 울림, pan 좌우
  const bus = (dry, wet, pan = 0) => {
    const i = gain(1), p = ctx.createStereoPanner(), w = gain(wet), d = gain(dry);
    p.pan.value = pan; i.connect(p); p.connect(d).connect(out); p.connect(w).connect(verb);
    return i;
  };
  const env = (p, t, pts) => { p.setValueAtTime(pts[0][1], t); for (const [dt, v] of pts.slice(1)) p.linearRampToValueAtTime(v, t + dt); };
  const noise = (t, len, src = white) => { const n = ctx.createBufferSource(); n.buffer = src; n.loop = true; n.start(t, Math.random() * 3); n.stop(t + len); return n; };
  const osc = (type, f, t, len) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); o.stop(t + len); return o; };
  const hit = (to, t, f, q, v, len, type = 'bandpass') => { const g = gain(0); env(g.gain, t, [[0, v], [len * .25, v * .32], [len, 0]]); noise(t, len + .02).connect(filt(type, f, q)).connect(g).connect(to); };
  const now = d => ctx.currentTime + .01 + (d || 0);

  const S = {
    key(d) { const t = now(d), b = bus(3.2, .6); hit(b, t, 2600, 1.2, .35, .025); hit(b, t + .004, 420, 1, .5, .04); },
    paper(d) {
      const t = now(d), b = bus(1.2, .3), g = gain(0), f = filt('bandpass', 1800, .6);
      f.frequency.setValueAtTime(1300, t); f.frequency.linearRampToValueAtTime(4800, t + .16); f.frequency.linearRampToValueAtTime(2200, t + .3);
      env(g.gain, t, [[0, 0], [.03, .28], [.09, .07], [.15, .34], [.32, 0]]);
      noise(t, .35).connect(f).connect(g).connect(b);
    },
    step(d, v = 1, pan = 0, near = .5) {
      const t = now(d), b = bus(near * 1.5 * v, 1.2 * v, pan), o = osc('triangle', 120, t, .2), g = gain(0);
      o.frequency.exponentialRampToValueAtTime(42, t + .12); env(g.gain, t, [[0, 0], [.004, .8], [.16, 0]]); o.connect(g).connect(b);
      hit(b, t, 420, .8, 1.3, .09); hit(b, t + .05, 1500, .6, .3, .11);
    },
    buzz(d, v = 1) { // 바닥에 놓인 휴대폰 진동
      for (const k of [0, .62]) {
        const t = now(d) + k, b = bus(.55 * v, .32 * v), g = gain(0), am = gain(.5), lfo = osc('sine', 27, t, .46);
        env(g.gain, t, [[0, 0], [.03, .55], [.38, .5], [.45, 0]]);
        lfo.connect(gain(.3)).connect(am.gain);
        const o = osc('sawtooth', 158, t, .46), o2 = osc('square', 79, t, .46);
        o.connect(filt('lowpass', 900)).connect(am); o2.connect(filt('lowpass', 420)).connect(am);
        noise(t, .46).connect(filt('bandpass', 2300, 3)).connect(gain(.35)).connect(am);
        am.connect(g).connect(b);
      }
    },
    wrong(d) { const t = now(d), b = bus(1, .5); for (const k of [0, .13]) { const g = gain(0), o = osc('square', 72, t + k, .1); env(g.gain, t + k, [[0, 0], [.01, .45], [.07, .4], [.095, 0]]); o.connect(filt('lowpass', 800)).connect(g).connect(b); } },
    unlock(d) {
      const t = now(d), b = bus(1.1, 1.2); hit(b, t, 3100, 2, .5, .03); hit(b, t + .07, 900, 2, .6, .05);
      [523.25, 622.25, 739.99].forEach((f, i) => { const g = gain(0), a = t + .12 + i * .09; env(g.gain, a, [[0, 0], [.01, .13], [1.3, 0]]); osc('sine', f, a, 1.35).connect(g).connect(b); });
    },
    creak(d, pan = .5, v = 1) { // 멀리서 문이 조금 열리는 소리
      const t = now(d), b = bus(.2 * v, 3 * v, pan), g = gain(0), o = osc('sawtooth', 70, t, 1.9);
      let a = t; for (let i = 0; i < 12; i++) { a += .1 + Math.random() * .07; o.frequency.linearRampToValueAtTime(60 + Math.random() * 90 + i * 5, a); }
      env(g.gain, t, [[0, 0], [.25, .35], [.7, .12], [1.1, .4], [1.8, 0]]);
      const m = gain(0); for (const [f, q] of [[640, 14], [1180, 18], [2150, 20]]) { const x = filt('bandpass', f, q); o.connect(x); x.connect(m); }
      m.gain.value = 1.6; m.connect(g).connect(b);
    },
    knock(d, pan = -.6) { const t = now(d), b = bus(.06, .7, pan); for (const f of [173, 291, 512, 877]) { const g = gain(0); env(g.gain, t, [[0, 0], [.003, 60 / f * .7], [.9, 0]]); osc('sine', f, t, .95).connect(g).connect(b); } hit(b, t, 700, 1, .4, .05); },
    drip(d, pan = .4) { const t = now(d), b = bus(.2, 1.4, pan), g = gain(0), o = osc('sine', 1150, t, .09); o.frequency.exponentialRampToValueAtTime(1900, t + .06); env(g.gain, t, [[0, 0], [.004, .28], [.08, 0]]); o.connect(g).connect(b); },
    shutter(d) { const t = now(d), b = bus(1.2, .7); hit(b, t, 3400, .8, .9, .03, 'highpass'); hit(b, t + .008, 900, 1.2, .9, .05); hit(b, t + .085, 2500, .8, .7, .045, 'highpass'); hit(b, t + .09, 600, 1, .6, .06); },
    heart(d, n = 8) { for (let i = 0; i < n; i++) for (const [k, v] of [[0, 1], [.27, .65]]) { const t = now(d) + i * .92 + k, b = bus(.9, .12), g = gain(0), o = osc('sine', 62, t, .3); o.frequency.exponentialRampToValueAtTime(36, t + .16); const a = v * Math.min(1, (i + 2) / 4); env(g.gain, t, [[0, 0], [.02, a * .55], [.26, 0]]); o.connect(g).connect(b); hit(b, t, 210, 1.1, a * 1.5, .11); } },
    breath(d, pan = .85) { // 바로 귀 옆의 숨소리
      for (const [k, len, f, v] of [[0, 1.1, 1500, .16], [1.35, 1.5, 850, .24]]) {
        const t = now(d) + k, b = bus(1.9, .15, pan), g = gain(0); env(g.gain, t, [[0, 0], [len * .45, v], [len, 0]]);
        const n = noise(t, len); for (const [m, q, a] of [[1, 2.5, 1], [2.1, 4, .5], [.45, 1.5, .5]]) { const x = filt('bandpass', f * m, q); x.frequency.linearRampToValueAtTime(f * m * .7, t + len); n.connect(x).connect(gain(a * 2.2)).connect(g); }
        g.connect(b);
      }
    },
    sting(d) { // 불협화 현악과 저음 충격
      const t = now(d), b = bus(.4, .75), g = gain(0), lp = filt('lowpass', 500, 1);
      lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(4200, t + .45); lp.frequency.exponentialRampToValueAtTime(350, t + 5);
      env(g.gain, t, [[0, 0], [.06, .8], [.5, 1.15], [1.6, .5], [5.2, 0]]);
      for (const f of [233.1, 247.7, 466.2, 493.9, 523.9, 698.5, 740.6, 987.2]) for (const k of [-7, 6]) {
        const o = osc('sawtooth', f, t, 5.3), v = osc('sine', 5 + Math.random() * 2, t, 5.3), a = gain(9); o.detune.value = k + Math.random() * 8; v.connect(a).connect(o.detune);
        o.connect(gain(.13)).connect(lp);
      }
      lp.connect(g).connect(b);
      const s = osc('sine', 72, t, 3.2), sg = gain(0); s.frequency.exponentialRampToValueAtTime(29, t + 1.4); env(sg.gain, t, [[0, 0], [.012, .6], [.6, .35], [3.1, 0]]); s.connect(sg).connect(bus(.9, .2));
      hit(b, t, 160, .7, 1.2, .35, 'lowpass');
    }
  };

  Object.assign(S, {
    beep(d, hi) { const t = now(d), b = bus(.8, .3), g = gain(0); env(g.gain, t, [[0, 0], [.01, .4], [.2, .3], [.3, 0]]); const o = osc('triangle', hi ? 988 : 392, t, .32); o.connect(g).connect(b); osc('sine', hi ? 1976 : 784, t, .32).connect(gain(.2)).connect(g); },
    ding(d) { const t = now(d), b = bus(.5, .6); [[1318, 0], [1046, .28]].forEach(([f, k]) => { const g = gain(0); env(g.gain, t + k, [[0, 0], [.005, .3], [1.4, 0]]); osc('sine', f, t + k, 1.45).connect(g).connect(b); osc('sine', f * 2.76, t + k, .5).connect(gain(.12)).connect(g); }); },
    lift(d) { const t = now(d), b = bus(.6, .4), g = gain(0), o = osc('sawtooth', 58, t, 1.9); o.frequency.linearRampToValueAtTime(96, t + .5); o.frequency.linearRampToValueAtTime(60, t + 1.8); env(g.gain, t, [[0, 0], [.3, .3], [1.5, .25], [1.85, 0]]); o.connect(filt('lowpass', 520)).connect(g).connect(b); noise(t, 1.9).connect(filt('bandpass', 700, .8)).connect(gain(.12)).connect(g); hit(b, t + 1.8, 380, 1, .9, .12); },
    bell(d) { const t = now(d), b = bus(.7, .8); [[784, 0], [622, .5], [784, 1.3], [622, 1.8]].forEach(([f, k]) => { const g = gain(0); env(g.gain, t + k, [[0, 0], [.008, .34], [1, 0]]); osc('triangle', f, t + k, 1.05).connect(g).connect(b); osc('sine', f * 3, t + k, .4).connect(gain(.18)).connect(g); }); },
    murmur(d, len = 3.2, pan = 0) { // 알아들을 수 없는 목소리
      const t = now(d), b = bus(.9, .8, pan), g = gain(0), o = osc('sawtooth', 190, t, len), n = noise(t, len), m = gain(1);
      const f1 = filt('bandpass', 500, 6), f2 = filt('bandpass', 1500, 8); let a = t;
      while (a < t + len - .3) { const k = .11 + Math.random() * .14; f1.frequency.linearRampToValueAtTime(320 + Math.random() * 520, a + k); f2.frequency.linearRampToValueAtTime(900 + Math.random() * 1500, a + k); o.frequency.linearRampToValueAtTime(165 + Math.random() * 55, a + k); g.gain.linearRampToValueAtTime(Math.random() < .22 ? .02 : .4 + Math.random() * .5, a + k * .5); g.gain.linearRampToValueAtTime(.08, a + k); a += k; }
      g.gain.linearRampToValueAtTime(0, t + len); o.connect(gain(.5)).connect(m); n.connect(gain(.35)).connect(m);
      m.connect(f1).connect(g); m.connect(f2).connect(gain(.6)).connect(g); g.connect(filt('highpass', 350)).connect(b); hit(b, t, 2400, 1, .25, len, 'highpass');
    },
    warm(d) { const t = now(d), b = bus(.5, .9); [196, 293.7, 392, 493.9, 587.3, 784].forEach((f, i) => { const g = gain(0), k = t + i * .22; env(g.gain, k, [[0, 0], [1.2, .14], [4, .10], [7, 0]]); osc('sine', f, k, 7.1).connect(g).connect(b); osc('triangle', f * 1.003, k, 7.1).connect(gain(.35)).connect(g); }); },
    good(d) { const t = now(d), b = bus(.6, .6); [[440, 0], [659.3, .12]].forEach(([f, k]) => { const g = gain(0); env(g.gain, t + k, [[0, 0], [.01, .22], [.9, 0]]); osc('sine', f, t + k, .95).connect(g).connect(b); }); }
  });

  Object.assign(S, {
    scream(d, k0 = 1, v = 1) { // 갑자기 나타날 때: 찢어지는 소리와 충격음
      const t = now(d), b = bus(.75 * v, .5 * v), g = gain(0); env(g.gain, t, [[0, 0], [.008, 1.5], [.5, 1.1], [1.1, .3], [1.9, 0]]);
      for (const f of [612, 655, 918, 977, 1391, 1475].map(x => x * k0)) { const o = osc('sawtooth', f, t, 1.95), m = osc('square', 31 + Math.random() * 18, t, 1.95); o.frequency.linearRampToValueAtTime(f * 1.32, t + .16); o.frequency.exponentialRampToValueAtTime(f * .55, t + 1.8); m.connect(gain(70)).connect(o.frequency); o.connect(gain(.12)).connect(g); }
      noise(t, 1.9).connect(filt('bandpass', 2700 * k0, 1.1)).connect(gain(.75)).connect(g); g.connect(filt('highpass', 260 * k0)).connect(b);
      const o = osc('sine', 130, t, .9), k = gain(0); o.frequency.exponentialRampToValueAtTime(34, t + .4); env(k.gain, t, [[0, 0], [.004, .9], [.85, 0]]); o.connect(k).connect(b); hit(b, t, 1100, .5, 1.4, .16);
    },
    gasp(d, v = 1) { // 숨을 크게 들이켜는 소리
      const t = now(d), b = bus(1.6 * v, .5), g = gain(0), f = filt('bandpass', 700, 1.6), f2 = filt('bandpass', 2200, 3), n = noise(t, .9); env(g.gain, t, [[0, 0], [.06, .5], [.55, 1.1], [.7, 0]]);
      f.frequency.exponentialRampToValueAtTime(2600, t + .65); f2.frequency.exponentialRampToValueAtTime(5200, t + .65); n.connect(f).connect(g); n.connect(f2).connect(g); g.connect(b);
    },
    drop(d) { // 위에서 떨어져 멈춘다: 밧줄이 팽팽해지는 소리와 들숨
      const t = now(d), b = bus(.32, .25), o = osc('sawtooth', 1900, t, .24), g = gain(0); o.frequency.exponentialRampToValueAtTime(170, t + .2); env(g.gain, t, [[0, 0], [.03, .5], [.2, .4], [.23, 0]]); o.connect(filt('lowpass', 2600)).connect(g).connect(b);
      const l = osc('sine', 110, t + .19, 1.2), k = gain(0); l.frequency.exponentialRampToValueAtTime(30, t + .7); env(k.gain, t + .19, [[0, 0], [.005, 1.2], [1.15, 0]]); l.connect(k).connect(b); hit(b, t + .19, 700, .6, 1.8, .18);
      S.gasp(d + .24, .8); S.creak(d + .3, 0, .8);
    },
    slam(d) { // 유리를 두 손으로 치는 소리
      for (const [k, v] of [[0, .8], [.12, 1.2], [.62, .7]]) { const t = now(d) + k, b = bus(.52, .42, k === .12 ? .4 : -.4); hit(b, t, 190, .8, 2.4 * v, .22); hit(b, t, 1300, .8, 1.3 * v, .09);
        for (const f of [823, 1291, 2137, 3079]) { const g = gain(0); env(g.gain, t, [[0, 0], [.002, .22 * v], [.5, 0]]); osc('sine', f, t, .52).connect(g).connect(b); } const o = osc('sine', 88, t, .5), g = gain(0); o.frequency.exponentialRampToValueAtTime(34, t + .3); env(g.gain, t, [[0, 0], [.003, 1 * v], [.45, 0]]); o.connect(g).connect(b); }
      S.gasp(d + .14, .7);
    },
    choir(d, len = 1.6) { // 여러 사람이 한꺼번에 내는 목소리
      const t = now(d), b = bus(1.5, 1.1), g = gain(0); env(g.gain, t, [[0, 0], [.02, .9], [len * .65, .7], [len * .95, 1.7], [len, 0]]);
      for (let i = 0; i < 14; i++) { const f = 150 + i * 23 + Math.random() * 14, o = osc('sawtooth', f, t, len + .05), v = osc('sine', 4 + Math.random() * 4, t, len + .05); v.connect(gain(f * .03)).connect(o.frequency); o.frequency.setValueAtTime(f, t + len * .65); o.frequency.linearRampToValueAtTime(f * 1.7, t + len); o.connect(gain(.13)).connect(g); }
      const m = gain(1.5); for (const [f, x] of [[640, 5], [1080, 7], [2500, 7]]) { const z = filt('bandpass', f, x); g.connect(z); z.connect(m); } m.connect(b); hit(b, t, 130, .7, 1.6, .3, 'lowpass');
    },
    bangs(d) { // 문을 점점 세게 두드리는 소리
      [0, .13, .25, .36, .46, .55, .64, .73, .82].forEach((k, i) => { const t = now(d) + k, v = .6 + i * .08, b = bus(.42, .4, i % 2 ? .3 : -.3), o = osc('triangle', 150, t, .25), g = gain(0); o.frequency.exponentialRampToValueAtTime(48, t + .16); env(g.gain, t, [[0, 0], [.003, 1.1 * v], [.22, 0]]); o.connect(g).connect(b); hit(b, t, 520, .7, 1.7 * v, .09); hit(b, t + .02, 2300, 3, .5 * v, .05); });
      S.scream(d + .42, .72, .7);
    },
    claw(d) { // 여러 손톱이 긁으며 모여드는 소리
      for (let i = 0; i < 26; i++) { const k = 1.1 * Math.sqrt(i / 26), t = now(d) + k, b = bus(2, .6, Math.random() * 1.8 - .9), f = filt('bandpass', 2400 + Math.random() * 2600, 5), g = gain(0), l = .09 + Math.random() * .1; f.frequency.linearRampToValueAtTime(1500 + Math.random() * 1500, t + l); env(g.gain, t, [[0, 0], [.01, .5 + k * .5], [l, 0]]); noise(t, l + .02).connect(f).connect(g).connect(b); }
    },
    whisper(d, pan = -.9) { // 귀 바로 옆의 속삭임
      const t = now(d), b = bus(1.5, .12, pan), g = gain(0), n = noise(t, 2.3), a = filt('bandpass', 1500, 3), c = filt('bandpass', 3400, 3); let k = t;
      for (const len of [.2, .13, .24, .3, .16, .5]) { a.frequency.linearRampToValueAtTime(900 + Math.random() * 1200, k + len); c.frequency.linearRampToValueAtTime(2600 + Math.random() * 2400, k + len); g.gain.linearRampToValueAtTime(.5 + Math.random() * .35, k + len * .4); g.gain.linearRampToValueAtTime(.03, k + len); k += len + .05; }
      g.gain.linearRampToValueAtTime(0, k + .05); n.connect(a).connect(g); n.connect(c).connect(gain(.5)).connect(g); g.connect(b);
    },
    rise(d, len = 4) { // 조여 오는 소리
      const t = now(d), b = bus(.5, .5), g = gain(0); env(g.gain, t, [[0, 0], [len * .5, .12], [len * .97, .6], [len, 0]]);
      for (const f of [110, 116.5, 233, 246]) { const o = osc('sawtooth', f, t, len); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + len); o.connect(gain(.55)).connect(g); }
      const l = filt('lowpass', 300); l.frequency.exponentialRampToValueAtTime(3000, t + len); g.connect(l).connect(b);
    },
    rattle(d) { const t = now(d), b = bus(1, .9); for (let i = 0; i < 11; i++) { const k = t + i * .085 + Math.random() * .03; hit(b, k, 1900 + Math.random() * 900, 4, .9, .05); hit(b, k, 240, 1, .8, .07); } }
  });

  // ---- 1일차에 새로 만든 소리
  Object.assign(S, {
    ear(d, len = 5) { // 모든 소리가 끊긴 뒤 귀에서 나는 가는 소리
      const t = now(d), b = bus(1, 0), g = gain(0); env(g.gain, t, [[0, 0], [.6, .030], [len * .8, .038], [len, 0]]);
      for (const f of [6120, 6187, 7950]) osc('sine', f, t, len).connect(g); g.connect(b);
      const l = osc('sine', 38, t, len), k = gain(0); env(k.gain, t, [[0, 0], [len * .5, .05], [len, .11]]); l.connect(k).connect(b);
    },
    crack(d, v = 1, pan = -.4) { // 목뼈가 꺾이는 소리
      for (const [k, f, a] of [[0, 1500, 1], [.045, 2300, .55], [.12, 980, .9], [.15, 3100, .4]]) { const t = now(d) + k + Math.random() * .012, b = bus(1.7 * v, .35 * v, pan); hit(b, t, f, 2.5, 2.4 * a, .022); hit(b, t, f * .33, 2, 1.8 * a, .045); }
    },
    croak(d, len = 1.8, v = 1, pan = 0) { // 목구멍에서 끊겨 나오는 숨
      const t = now(d), b = bus(1.5 * v, .4 * v, pan), m = gain(1); let a = t;
      for (const [f, q, x] of [[430, 6, 1], [1050, 8, .8], [2350, 7, .35]]) m.connect(filt('bandpass', f, q)).connect(gain(x * 3)).connect(b);
      while (a < t + len) { const p = (a - t) / len, g = gain(0), w = Math.sin(Math.PI * Math.min(1, p * 1.15 + .08)); env(g.gain, a, [[0, 0], [.0015, 2.2 * w * (.6 + Math.random() * .5)], [.016, 0]]); noise(a, .02).connect(g).connect(m); a += .030 + .045 * p * p + Math.random() * .013; }
    },
    crawl(d, len = 5) { // 오른쪽 천장에서 머리 위까지 기어 온다
      const n = 8; for (let i = 0; i < n; i++) {
        const q = i / (n - 1), t = now(d) + len * (q * .93) + (i % 2 ? .10 : 0), v = .5 + q * .9, b = bus(1.1 * v, .5, .95 * (1 - q)), g = gain(0), f = filt('bandpass', 900 + Math.random() * 500, .9);
        env(g.gain, t, [[0, 0], [.10, .55], [.30, .2], [.40, 0]]); f.frequency.linearRampToValueAtTime(520, t + .4); noise(t, .42).connect(f).connect(g).connect(b);
        const o = osc('triangle', 96, t + .36, .22), h = gain(0); o.frequency.exponentialRampToValueAtTime(44, t + .5); env(h.gain, t + .36, [[0, 0], [.006, .9], [.18, 0]]); o.connect(h).connect(b); hit(b, t + .36, 330, .9, 1.1, .08);
        if (i % 3 === 2) S.crack(d + len * q * .93 + .2, .4 * v, .95 * (1 - q));
      }
    },
    ring(d, n = 2, pan = 0, v = 1) { // 전화벨. v가 작으면 벽 안에서 울리는 것처럼 먹먹하다
      for (let i = 0; i < n; i++) for (const [j, f] of [[0, 659], [.16, 784], [.32, 988], [.62, 659], [.78, 784], [.94, 988]]) { const t = now(d) + i * 2.1 + j, b = bus(.55 * v, .5, pan), g = gain(0); env(g.gain, t, [[0, 0], [.01, .32], [.2, 0]]); osc('triangle', f, t, .22).connect(filt('lowpass', v < 1 ? 700 : 5000)).connect(g).connect(b); }
    },
    hair(d) { // 머리카락이 어깨에 스치는 소리
      const t = now(d), b = bus(1.6, .05, .25), g = gain(0), f = filt('bandpass', 5200, .8); env(g.gain, t, [[0, 0], [.35, .20], [.8, .07], [1.2, .24], [1.9, 0]]); f.frequency.linearRampToValueAtTime(3400, t + 1.9); noise(t, 1.95).connect(f).connect(g).connect(b);
    }
  });

  // 계속 깔리는 복도 소리: 공기, 저음, 형광등
  const bed = gain(0); bed.connect(out); let timer = 0, level = 0;
  const startBed = () => {
    const t = ctx.currentTime, long = 36000;
    const air = noise(t, long, brown), lf = filt('lowpass', 420); air.connect(lf).connect(gain(.26)).connect(bed);
    const wind = gain(.10), wl = osc('sine', .09, t, long); noise(t, long).connect(filt('bandpass', 520, 2.2)).connect(wind).connect(bed); wl.connect(gain(.05)).connect(wind.gain);
    const sweep = osc('sine', .07, t, long); sweep.connect(gain(110)).connect(lf.frequency);
    const d = gain(.13), dl = osc('sine', .11, t, long); dl.connect(gain(.05)).connect(d.gain);
    for (const [f, v] of [[41.2, .55], [43.1, .5], [92.5, .4], [98, .35], [233.1, .10], [247, .09]]) osc('triangle', f, t, long).connect(gain(v)).connect(d);
    d.connect(bed);
    const hum = gain(.05), hf = filt('highpass', 90);
    for (const [f, v] of [[120, 1], [240, .6], [360, .5], [600, .28], [1080, .14], [2040, .05]]) osc('sawtooth', f, t, long).connect(filt('lowpass', f * 1.4)).connect(gain(v)).connect(hf);
    hf.connect(hum).connect(bed); S.hum = hum;
  };
  const far = () => {
    const p = Math.random() * 1.6 - .8, k = Math.random();
    if (k < .34) S.drip(0, p); else if (k < .58) S.knock(0, p); else if (k < .78) S.creak(0, p, .8);
    else for (let i = 0; i < 4; i++) S.step(i * .58, .30, p, .03); // 위층 발소리
  };
  S.flicker = () => { if (!S.hum) return; const t = ctx.currentTime; for (const [a, v] of [[0, .16], [.05, .01], [.12, .14], [.18, .012], [.3, .05]]) S.hum.gain.setValueAtTime(v, t + a); hit(bus(.12, .2), t + .01, 4200, 3, .5, .03); };
  S.bed = (v, sec = 2.5) => {
    if (v && !S.hum) startBed();
    if (v === level) return; level = v;
    bed.gain.cancelScheduledValues(ctx.currentTime); bed.gain.setValueAtTime(bed.gain.value, ctx.currentTime); bed.gain.linearRampToValueAtTime(v, ctx.currentTime + sec);
    clearTimeout(timer);
    const loop = () => { timer = setTimeout(() => { if (level > .3 && ctx.state === 'running') far(); loop(); }, 8000 + Math.random() * 9000); };
    if (v) loop();
  };
  S.mute = q => { out.gain.setTargetAtTime(q ? 0 : .9, ctx.currentTime, .03); };
  return S;
};
