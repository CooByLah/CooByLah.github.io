// Musik santai buatan sendiri, disintesis di browser (tanpa file lagu).
(() => {
  const BEAT = 60 / 64, BAR = BEAT * 4;
  // akor: bass + tiga nada pad, dalam nomor MIDI
  const CHORDS = [[48, 64, 67, 71], [45, 60, 64, 67], [41, 60, 64, 69], [43, 59, 62, 67],
    [48, 64, 67, 74], [40, 59, 62, 67], [41, 57, 60, 64], [43, 59, 62, 65]];
  const MELODY = [72, 74, 76, 79, 81, 84]; // pentatonik mayor, jadi selalu enak di akor mana pun
  const freq = n => 440 * Math.pow(2, (n - 69) / 12);

  function voice(ctx, out, note, at, length, type, peak, attack) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq(note);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.1);
  }

  function chain(ctx) {
    const master = ctx.createGain(), soft = ctx.createBiquadFilter(), echo = ctx.createDelay(2), back = ctx.createGain();
    soft.type = 'lowpass';
    soft.frequency.value = 2600;
    echo.delayTime.value = BEAT * 0.75;
    back.gain.value = 0.32;
    soft.connect(master);
    soft.connect(echo).connect(back).connect(echo);
    back.connect(master);
    master.connect(ctx.destination);
    return { input: soft, master };
  }

  function playBar(ctx, out, bar, at) {
    const [bass, ...pad] = CHORDS[bar % CHORDS.length];
    voice(ctx, out, bass, at, BAR * 1.1, 'sine', 0.16, 0.12);
    pad.forEach((n, i) => voice(ctx, out, n, at + i * 0.04, BAR * 1.25, 'sine', 0.045, 1.1));
    for (let beat = 0; beat < 4; beat++) {
      if (beat % 2) voice(ctx, out, pad[(bar + beat) % pad.length] + 12, at + beat * BEAT, BEAT * 1.6, 'triangle', 0.028, 0.02);
      if (Math.random() < 0.45) voice(ctx, out, MELODY[Math.floor(Math.random() * MELODY.length)], at + beat * BEAT + (Math.random() < 0.3 ? BEAT / 2 : 0), BEAT * 2.2, 'triangle', 0.05, 0.015);
    }
  }
  window.ambientMusic = { chain, playBar, BAR };

  let ctx, out, timer, next = 0, bar = 0;
  const wanted = () => localStorage.getItem('music') !== 'off';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music-toggle';
  const label = () => {
    const on = ctx && ctx.state === 'running' && wanted();
    button.textContent = on ? '♫' : '♪';
    button.classList.toggle('off', !on);
    button.title = button.ariaLabel = on ? 'Music on. Click to mute.' : 'Music off. Click to play.';
  };
  const schedule = () => {
    while (next < ctx.currentTime + 1.5) { playBar(ctx, out.input, bar++, next); next += BAR; }
  };
  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = chain(ctx);
      ctx.onstatechange = label;
    }
    ctx.resume();
    out.master.gain.cancelScheduledValues(ctx.currentTime);
    out.master.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.master.gain.linearRampToValueAtTime(1.4, ctx.currentTime + 2);
    if (!timer) { next = ctx.currentTime + 0.1; schedule(); timer = setInterval(schedule, 400); }
    label();
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    if (ctx) ctx.suspend();
    label();
  }
  button.addEventListener('click', () => {
    const playing = timer && ctx.state === 'running';
    localStorage.setItem('music', playing ? 'off' : 'on');
    playing ? stop() : start();
  });
  // mulai pada sentuhan pertama, kecuali pengunjung pernah mematikannya
  const first = e => {
    if (e.target === button) return;
    document.removeEventListener('pointerdown', first);
    document.removeEventListener('keydown', first);
    if (wanted()) start();
  };
  document.addEventListener('pointerdown', first);
  document.addEventListener('keydown', first);
  // diam saat tab disembunyikan
  document.addEventListener('visibilitychange', () => { if (ctx && timer) document.hidden ? ctx.suspend() : ctx.resume(); });
  label();
  document.body.appendChild(button);
})();
