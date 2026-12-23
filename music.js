// Pemutar musik: semua lagu buatan sendiri, disintesis di browser (tanpa file lagu).
(() => {
  // chords: [bass, tiga nada pad] dalam nomor MIDI; melody pentatonik supaya selalu selaras
  const TRACKS = [
    { name: 'Night Village', bpm: 64, cutoff: 2600, lead: 'triangle', chance: 0.45, arp: 2,
      chords: [[48, 64, 67, 71], [45, 60, 64, 67], [41, 60, 64, 69], [43, 59, 62, 67], [48, 64, 67, 74], [40, 59, 62, 67], [41, 57, 60, 64], [43, 59, 62, 65]],
      melody: [72, 74, 76, 79, 81, 84] },
    { name: 'Morning Meadow', bpm: 88, cutoff: 3800, lead: 'triangle', chance: 0.65, arp: 1,
      chords: [[43, 62, 67, 71], [50, 62, 66, 69], [40, 59, 64, 67], [48, 60, 64, 67]],
      melody: [74, 76, 79, 81, 83, 86] },
    { name: 'Rainy Cave', bpm: 54, cutoff: 1500, lead: 'sine', chance: 0.3, arp: 2, rain: true,
      chords: [[45, 60, 64, 69], [41, 60, 65, 69], [38, 57, 62, 65], [40, 59, 64, 67]],
      melody: [69, 72, 74, 76, 79, 81] },
    { name: 'Snow Peak', bpm: 60, cutoff: 5000, lead: 'sine', chance: 0.55, arp: 1, bell: true,
      chords: [[50, 62, 66, 73], [47, 62, 66, 69], [43, 59, 62, 66], [45, 61, 64, 69]],
      melody: [86, 88, 90, 93, 95] },
    { name: 'Campfire', bpm: 76, cutoff: 2200, lead: 'triangle', chance: 0.35, arp: 1, arpBoth: true,
      chords: [[41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64]],
      melody: [69, 72, 74, 77, 79] },
    { name: 'Ocean Drift', bpm: 58, cutoff: 1900, lead: 'sine', chance: 0.4, arp: 1,
      chords: [[46, 58, 62, 69], [43, 58, 62, 65], [39, 58, 63, 67], [41, 57, 60, 65]],
      melody: [70, 72, 74, 77, 79, 82] },
    { name: 'Cherry Blossom', bpm: 72, cutoff: 4200, lead: 'triangle', chance: 0.6, arp: 1, bell: true,
      chords: [[45, 60, 64, 69], [41, 60, 65, 69], [48, 60, 64, 67], [43, 59, 62, 67]],
      melody: [76, 77, 81, 83, 84, 88] },
    { name: 'Desert Caravan', bpm: 92, cutoff: 3000, lead: 'triangle', chance: 0.55, arp: 1, drums: true,
      chords: [[40, 59, 64, 68], [41, 60, 65, 69], [40, 59, 64, 68], [38, 57, 62, 65]],
      melody: [76, 77, 80, 81, 83] },
    { name: 'Village Festival', bpm: 108, cutoff: 4500, lead: 'triangle', chance: 0.75, arp: 1, arpBoth: true, drums: true,
      chords: [[48, 64, 67, 72], [41, 60, 65, 69], [43, 62, 67, 71], [48, 64, 67, 72]],
      melody: [72, 74, 76, 79, 81, 84] },
    { name: 'Nether Glow', bpm: 66, cutoff: 1300, lead: 'sine', chance: 0.3, arp: 2, drums: true,
      chords: [[38, 57, 62, 65], [39, 58, 63, 67], [36, 55, 60, 63], [37, 56, 61, 65]],
      melody: [62, 65, 68, 69, 74] },
    { name: 'End Void', bpm: 46, cutoff: 3400, lead: 'sine', chance: 0.25, arp: 2, bell: true,
      chords: [[37, 56, 63, 68], [33, 57, 61, 68], [35, 54, 61, 66], [32, 56, 59, 63]],
      melody: [80, 83, 85, 87, 90] }
  ];
  const BARS_PER_TRACK = 40; // lalu lanjut ke lagu berikutnya
  const beatOf = t => 60 / t.bpm, barOf = t => beatOf(t) * 4;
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

  // nada latar: ditahan penuh selama akor, lalu menyilang dengan akor berikutnya
  function hold(ctx, out, note, at, length, peak, attack, release) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = freq(note);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.setValueAtTime(peak, at + length);
    gain.gain.linearRampToValueAtTime(0, at + length + release);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + release + 0.05);
  }

  function kick(ctx, out, at) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(110, at);
    osc.frequency.exponentialRampToValueAtTime(45, at + 0.12);
    gain.gain.setValueAtTime(0.09, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + 0.25);
  }
  function hat(ctx, out, at) {
    const length = Math.floor(ctx.sampleRate * 0.04), buffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    noise.buffer = buffer;
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    gain.gain.value = 0.02;
    noise.connect(filter).connect(gain).connect(out);
    noise.start(at);
  }

  // jalur suara satu lagu; dibuang saat lagu diganti supaya nada lama tidak menumpuk
  function chain(ctx, dest, track) {
    const bus = ctx.createGain(), soft = ctx.createBiquadFilter(), echo = ctx.createDelay(2), back = ctx.createGain();
    soft.type = 'lowpass';
    soft.frequency.value = track.cutoff;
    echo.delayTime.value = beatOf(track) * 0.75;
    back.gain.value = 0.32;
    soft.connect(bus);
    soft.connect(echo).connect(back).connect(echo);
    back.connect(bus);
    bus.connect(dest);
    let rain;
    if (track.rain) {
      const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const filter = ctx.createBiquadFilter(), level = ctx.createGain();
      rain = ctx.createBufferSource();
      rain.buffer = noise;
      rain.loop = true;
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      level.gain.value = 0.02;
      rain.connect(filter).connect(level).connect(bus);
      rain.start();
    }
    return { input: soft, bus, rain };
  }

  function playBar(ctx, out, track, bar, at) {
    const BEAT = beatOf(track), BAR = BEAT * 4;
    const [bass, ...pad] = track.chords[bar % track.chords.length];
    hold(ctx, out, bass, at, BAR, 0.085, 0.3, 0.3);
    pad.forEach(n => hold(ctx, out, n, at, BAR, 0.03, 0.6, 0.6));
    for (let beat = 0; beat < 4; beat++) {
      const t = at + beat * BEAT;
      if (track.drums) {
        if (beat % 2 === 0) kick(ctx, out, t);
        hat(ctx, out, t + BEAT / 2);
      }
      if (track.arpBoth || beat % track.arp === 0) voice(ctx, out, pad[(bar + beat) % pad.length] + 12, t + (track.arpBoth ? BEAT / 2 : 0), BEAT * 1.6, 'triangle', 0.028, 0.02);
      if (Math.random() < track.chance) {
        const note = track.melody[Math.floor(Math.random() * track.melody.length)], when = t + (Math.random() < 0.3 ? BEAT / 2 : 0);
        voice(ctx, out, note, when, BEAT * 2.2, track.lead, 0.05, 0.015);
        if (track.bell) voice(ctx, out, note + 12, when, BEAT, 'sine', 0.012, 0.005);
      }
    }
  }
  window.ambientMusic = { TRACKS, chain, playBar, barOf };

  // ---- pemutar ----
  const save = (k, v) => localStorage.setItem(k, v);
  let index = Math.min(Math.max(0, parseInt(localStorage.getItem('musicTrack'), 10) || 0), TRACKS.length - 1);
  let volume = localStorage.getItem('musicVolume') === null ? 60 : Math.min(100, Math.max(0, Number(localStorage.getItem('musicVolume')) || 0));
  let ctx, master, session, timer, next = 0, bar = 0, playing = false;
  const level = () => volume / 100 * 2.2;

  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const btn = (text, title, run) => { const b = make('button', { type: 'button', textContent: text, title, ariaLabel: title }); b.addEventListener('click', run); return b; };

  // jalan = benar-benar bersuara (browser bisa menahan audio sampai ada klik)
  const audible = () => playing && ctx && ctx.state === 'running';
  const schedule = () => {
    while (next < ctx.currentTime + 1.5) {
      if (bar >= BARS_PER_TRACK) return select(index + 1);
      playBar(ctx, session.input, TRACKS[index], bar++, next);
      sessionStorage.setItem('musicBar', bar - 1);
      next += barOf(TRACKS[index]);
    }
  };
  function drop() {
    clearInterval(timer);
    if (!session) return;
    const old = session;
    session = null;
    old.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    setTimeout(() => { if (old.rain) old.rain.stop(); old.bus.disconnect(); }, 700);
  }
  function play(from = 0) {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = level();
      master.connect(ctx.destination);
      ctx.onstatechange = paint;
    }
    ctx.resume();
    drop();
    session = chain(ctx, master, TRACKS[index]);
    session.bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    session.bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2);
    bar = from;
    next = ctx.currentTime + 0.1;
    playing = true;
    sessionStorage.setItem('musicLive', '1');
    schedule();
    timer = setInterval(schedule, 400);
    paint();
    window.dispatchEvent(new CustomEvent('musictrack', { detail: TRACKS[index].name }));
  }
  function stop() {
    playing = false;
    sessionStorage.removeItem('musicLive');
    if (ctx) drop();
    paint();
  }
  function select(i) {
    index = (i + TRACKS.length) % TRACKS.length;
    save('musicTrack', index);
    playing ? play() : paint();
  }
  const start = () => { save('music', 'on'); play(); };

  // ---- tampilan ----
  const title = make('b', { className: 'music-title' });
  const playButton = btn('▶', 'Play', () => { if (audible()) { save('music', 'off'); stop(); } else start(); });
  const slider = make('input', { type: 'range', min: 0, max: 100, value: volume, ariaLabel: 'Volume' });
  const amount = make('small');
  slider.addEventListener('input', () => {
    volume = Number(slider.value);
    save('musicVolume', volume);
    if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.05);
    paint();
  });
  const list = make('ol', {}, ...TRACKS.map((t, i) => make('li', {}, btn(t.name, 'Play ' + t.name, () => { index = i; save('musicTrack', i); start(); }))));
  const panel = make('div', { className: 'music-panel', hidden: true },
    make('header', {}, make('span', { textContent: 'Playlist' }), title),
    make('div', { className: 'music-controls' }, btn('⏮', 'Previous', () => select(index - 1)), playButton, btn('⏭', 'Next', () => select(index + 1))),
    make('label', {}, make('span', { textContent: 'Volume' }), slider, amount),
    list);
  const toggle = btn('♫', 'Music player', () => { panel.hidden = !panel.hidden; });
  toggle.className = 'music-toggle';
  // petunjuk kalau browser masih menahan suara
  const hint = make('span', { className: 'music-hint', textContent: 'Click anywhere for music', hidden: true });
  const box = make('div', { className: 'music-box' }, panel, make('div', { className: 'music-row' }, hint, toggle));

  function paint() {
    const on = audible();
    title.textContent = TRACKS[index].name;
    playButton.textContent = on ? '■' : '▶';
    playButton.title = playButton.ariaLabel = on ? 'Stop' : 'Play';
    amount.textContent = volume + '%';
    toggle.classList.toggle('off', !on);
    if (on) hint.hidden = true;
    [...list.children].forEach((li, i) => li.classList.toggle('on', i === index));
  }

  // mulai atau bangunkan pada sentuhan di luar pemutar, kecuali pengunjung pernah menekan stop
  const wake = e => {
    if (box.contains(e.target) || localStorage.getItem('music') === 'off') return;
    if (!playing) play();
    else if (ctx.state !== 'running' && !document.hidden) ctx.resume();
  };
  document.addEventListener('pointerdown', wake);
  document.addEventListener('keydown', wake);
  document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) panel.hidden = true; });
  // diam saat tab disembunyikan
  document.addEventListener('visibilitychange', () => { if (ctx && playing) document.hidden ? ctx.suspend() : ctx.resume(); });
  paint();
  document.body.appendChild(box);
  // coba langsung putar; kalau browser menahan, musik jalan di klik atau tombol pertama
  if (localStorage.getItem('music') !== 'off') {
    play(parseInt(sessionStorage.getItem('musicBar'), 10) || 0);
    setTimeout(() => { hint.hidden = audible() || localStorage.getItem('music') === 'off'; }, 800);
  }
})();
