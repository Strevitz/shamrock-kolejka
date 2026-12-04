/* =============================================================
   SHAMROCK: KOLEJKA
   Top-down gra w stylu GTA 1 osadzona w Shamrock Barber Shop.
   Wszystko rysowane proceduralnie na canvasie — zero assetów.
   ============================================================= */
(() => {
  'use strict';

  // ---------- 1. KONFIGURACJA ----------
  const W = 1520, H = 1060;
  const BUILD = { x: 240, y: 60, w: 960, h: 660 };
  const ROOMS = {
    A:   { x: 256, y: 76, w: 264, h: 628, name: 'STRZYŻENIE A', floor: 'wood' },
    B:   { x: 536, y: 76, w: 288, h: 628, name: 'RECEPCJA', floor: 'check' },
    C:   { x: 840, y: 316, w: 344, h: 388, name: 'STRZYŻENIE B', floor: 'wood' },
    WC:  { x: 840, y: 76, w: 170, h: 224, name: 'TOALETA', floor: 'tile' },
    SOC: { x: 1022, y: 76, w: 162, h: 224, name: 'SOCJAL', floor: 'tile' },
  };
  const DOORS = [
    { x: 520, y: 600, w: 16, h: 70, axis: 'v' },   // A <-> B
    { x: 824, y: 600, w: 16, h: 70, axis: 'v' },   // B <-> C
    { x: 890, y: 300, w: 60, h: 16, axis: 'h' },   // WC
    { x: 1080, y: 300, w: 60, h: 16, axis: 'h' },  // socjal
    { x: 640, y: 704, w: 80, h: 16, axis: 'h', main: true },
  ];

  const WALLS = [
    { x: 240, y: 60, w: 960, h: 16 },
    { x: 240, y: 60, w: 16, h: 660 },
    { x: 1184, y: 60, w: 16, h: 660 },
    { x: 240, y: 704, w: 400, h: 16 },
    { x: 720, y: 704, w: 480, h: 16 },
    { x: 520, y: 76, w: 16, h: 524 },
    { x: 520, y: 670, w: 16, h: 34 },
    { x: 824, y: 76, w: 16, h: 524 },
    { x: 824, y: 670, w: 16, h: 34 },
    { x: 840, y: 300, w: 50, h: 16 },
    { x: 950, y: 300, w: 130, h: 16 },
    { x: 1140, y: 300, w: 44, h: 16 },
    { x: 1010, y: 76, w: 12, h: 224 },
  ];

  // meble: t = typ, solid = blokuje ruch
  const FURN = [
    // ---- sala A (lewa): trzy fotele, lustra, myjnia ----
    { t: 'mirror', x: 256, y: 214, w: 10, h: 400 },
    { t: 'wallamp', x: 512, y: 190, w: 10, h: 14 },
    { t: 'wallamp', x: 512, y: 372, w: 10, h: 14 },
    { t: 'wallamp', x: 512, y: 556, w: 10, h: 14 },
    { t: 'counter', x: 286, y: 90, w: 196, h: 52, solid: true },   // myjnia
    { t: 'sink', x: 306, y: 102, w: 52, h: 28 },
    { t: 'sink', x: 386, y: 102, w: 52, h: 28 },
    { t: 'shelf', x: 262, y: 156, w: 18, h: 44 },
    { t: 'chair', x: 306, y: 266, w: 66, h: 58, solid: true, id: 'A1' },
    { t: 'chair', x: 306, y: 398, w: 66, h: 58, solid: true, id: 'A2' },
    { t: 'chair', x: 306, y: 530, w: 66, h: 58, solid: true, id: 'A3' },
    { t: 'trolley', x: 404, y: 300, w: 26, h: 22 },
    { t: 'trolley', x: 404, y: 432, w: 26, h: 22 },
    { t: 'trolley', x: 404, y: 564, w: 26, h: 22 },
    { t: 'shelf', x: 480, y: 596, w: 20, h: 92 },
    // ---- recepcja (środek) ----
    { t: 'shelf', x: 552, y: 82, w: 254, h: 24, solid: true },
    { t: 'desk', x: 560, y: 176, w: 250, h: 58, solid: true },
    { t: 'monitor', x: 636, y: 190, w: 34, h: 22 },
    { t: 'bench', x: 540, y: 330, w: 46, h: 176, solid: true },
    { t: 'plant', x: 782, y: 92, w: 26, h: 26, solid: true },
    { t: 'rack', x: 786, y: 556, w: 10, h: 92, solid: true },
    { t: 'stairs', x: 618, y: 596, w: 124, h: 108 },
    { t: 'poster', x: 700, y: 82, w: 60, h: 22 },
    // ---- sala C (prawa): fotel, kanapa, zaplecze ----
    { t: 'wallamp', x: 836, y: 372, w: 10, h: 14 },
    { t: 'wallamp', x: 836, y: 560, w: 10, h: 14 },
    { t: 'chair', x: 892, y: 470, w: 66, h: 58, solid: true, id: 'C1' },
    { t: 'trolley', x: 962, y: 548, w: 26, h: 22 },
    { t: 'sofa', x: 1012, y: 470, w: 150, h: 64, solid: true },
    { t: 'plant', x: 862, y: 430, w: 26, h: 26, solid: true },
    { t: 'rug', x: 880, y: 452, w: 120, h: 100 },
    { t: 'poster', x: 1100, y: 330, w: 56, h: 22 },
    // ---- toaleta ----
    { t: 'toilet', x: 866, y: 150, w: 44, h: 56, solid: true },
    { t: 'sink', x: 952, y: 108, w: 46, h: 26 },
    { t: 'shelf', x: 846, y: 82, w: 20, h: 60 },
    // ---- zaplecze / socjal ----
    { t: 'lockers', x: 1036, y: 82, w: 140, h: 24, solid: true },
    { t: 'table', x: 1054, y: 146, w: 112, h: 64, solid: true },
    { t: 'kettle', x: 1090, y: 156, w: 18, h: 16 },
    { t: 'plant', x: 1156, y: 260, w: 22, h: 22 },
    // ---- ulica ----
    { t: 'lamp', x: 556, y: 752, w: 16, h: 16, solid: true },
    { t: 'bin', x: 496, y: 768, w: 26, h: 26, solid: true },
    { t: 'bench', x: 896, y: 760, w: 96, h: 26, solid: true },
    { t: 'car', x: 286, y: 866, w: 196, h: 82, solid: true },
    { t: 'car', x: 1108, y: 866, w: 196, h: 82, solid: true },
    { t: 'hydrant', x: 760, y: 764, w: 16, h: 16, solid: true },
  ];

  // ---------- 2. PALETA ----------
  const C = {
    ink: '#070b12',
    wall: '#16213a',
    wallTop: '#22314e',
    wallEdge: '#0c1524',
    trim: '#d9ad4a',
    wood: '#6a4a30',
    woodDark: '#57391f',
    woodLine: '#7c5738',
    tileA: '#cfc7b6',
    tileB: '#20303f',
    steel: '#a9b6c5',
    leather: '#15161b',
    leatherHi: '#26282f',
    chrome: '#c7d1dc',
    gold: '#d9ad4a',
    green: '#38e08a',
    greenDeep: '#1d7a52',
    cream: '#f1e7d3',
    red: '#c9483b',
    glass: '#7fa7c9',
    skin: ['#e8bd94', '#c99164', '#8d5b3b', '#5e3a25'],
    coat: ['#243b57', '#3a2a44', '#3f5136', '#5a2a2a', '#2c3d3d', '#4a4230'],
  };

  // ---------- 3. STAN ----------
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);

  let viewW = 0, viewH = 0, dpr = 1;
  let cam = { x: 0, y: 0, zoom: 1 };

  const S = {
    phase: 'title',            // title | play | chair | end | pause
    step: 'street',            // street | ticket | wait | called | chair | pay | leave
    patience: 100,
    cash: 60,
    ticket: null,
    stories: 0,
    snips: 0,
    perfect: 0,
    time: 0,
    shake: 0,
    paused: false,
    muted: false,
  };

  const keys = Object.create(null);
  const just = Object.create(null);
  const touch = { x: 0, y: 0, active: false };

  // ---------- 4. NARZĘDZIA ----------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const now = () => performance.now() / 1000;

  function circleRect(cx, cy, r, R) {
    const nx = clamp(cx, R.x, R.x + R.w), ny = clamp(cy, R.y, R.y + R.h);
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  const SOLID = [];
  WALLS.forEach((w) => SOLID.push(w));
  FURN.forEach((f) => { if (f.solid) SOLID.push({ x: f.x, y: f.y, w: f.w, h: f.h }); });

  function blocked(x, y, r) {
    for (const s of SOLID) if (circleRect(x, y, r, s)) return true;
    return false;
  }

  // ---------- 5. POSTACIE ----------
  const player = { x: 680, y: 790, r: 11, vx: 0, vy: 0, face: -Math.PI / 2, walk: 0, name: 'TY' };

  const npcs = [
    {
      id: 'artur', name: 'ARTUR', role: 'recepcja', x: 686, y: 146, r: 11, home: { x: 686, y: 146 },
      skin: 0, coat: '#1b2a44', hair: '#1d1712', beard: true, bubble: null, face: Math.PI / 2, sit: null,
      lines: [
        'Numer siedem. Zaraz ktoś pana zawoła. Może nie zaraz, ale ktoś.',
        'Kawa? Nie ma kawy. Jest woda z kranu i atmosfera.',
        'Proszę nie siadać na ladzie. Lada pamięta.',
      ],
    },
    {
      id: 'jamal', name: 'JAMAL', role: 'barber', x: 392, y: 212, r: 11, home: { x: 392, y: 212 },
      skin: 3, coat: '#111418', hair: '#141210', beard: true, apron: '#171b20', bubble: null, face: Math.PI / 2, sit: null,
      lines: [
        'Boki krótko, góra zostaje. Tak robimy i tak zostanie.',
        'Ja tu robię fade, nie filozofię.',
        'Głowa prosto. Prosto. Prosto.',
      ],
    },
    {
      id: 'andrzej', name: 'ANDRZEJ', role: 'barber', x: 976, y: 500, r: 11, home: { x: 976, y: 500 },
      skin: 0, coat: '#2c3d3d', hair: '#a9a49a', glasses: true, apron: '#e8e4d8', bubble: null, face: Math.PI, sit: null,
      lines: [
        'Klasyka. Nożyczki, brzytwa, gorący ręcznik.',
        'Za moich czasów nie było fade. Było krótko i dobrze.',
        'Siadaj. Nie gadaj. Ja i tak słucham.',
      ],
    },
    {
      id: 'zenek', name: 'ZENEK', role: 'client', x: 566, y: 372, r: 10, home: { x: 566, y: 372 },
      skin: 2, coat: '#4a4230', hair: '#8a8378', bubble: null, face: 0, sit: null,
      lines: [
        'Proszę tak jak zawsze. Tak, wiem, że byłem w zeszłym tygodniu. Zawsze to samo, od 2019. Nikt nie pamięta co, ale działa.',
        'Jak się siada na fotelu, to trzeba od razu powiedzieć: „tak samo jak ostatnio”. Inaczej się nie da.',
        'Kiedyś spałem tu na kanapie. Było lepiej niż w domu, bo tu ktoś gada.',
      ],
    },
    {
      id: 'grazyna', name: 'GRAŻYNA', role: 'client', x: 1050, y: 512, r: 10, home: { x: 1050, y: 512 },
      skin: 0, coat: '#3a2a44', hair: '#c8a26a', bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Słyszałam, że na trzecim znowu remont. A ten nowy z piątego… no wiesz co.',
        'Ta kanapa to moja kanapa. Proszę nie siadać na środku, to miejsce dla mnie.',
        'Syn sąsiadki strzyże się u konkurencji. Ale go nie lubię, więc nie liczę.',
      ],
    },
    {
      id: 'kevin', name: 'KEVIN', role: 'client', x: 640, y: 470, r: 10, home: { x: 640, y: 470 },
      skin: 1, coat: '#243b57', hair: '#2b2119', bubble: null, face: 0, sit: null,
      wander: [{ x: 600, y: 300 }, { x: 780, y: 330 }, { x: 760, y: 620 }, { x: 580, y: 600 }],
      wi: 0, lines: [
        'Tylko końcówki. IMaybe coś z tyłu. I trochę na górze. I może jednak fade. Albo nie.',
        'Przyniosłem zdjęcie z internetu. To ja, tylko z lepszym światłem.',
        'Czy twoje dzieci też mówią, że się nie da? Bo moje mówią, że się nie da.',
      ],
    },
    {
      id: 'wojtek', name: 'WOJTEK', role: 'talker', x: 700, y: 600, r: 10, home: { x: 700, y: 600 },
      skin: 1, coat: '#5a2a2a', hair: '#1b1712', bubble: null, face: 0, sit: null,
      lines: [
        'A w moich czasach barber był chirurgiem. Ja bym cię lepiej ostrzygł.',
        'Wiesz, co ja bym zrobił z tym lokalem? Wiesz? Bo mam koncepcję.',
        'Nie znam się, ale się wypowiem. Bardzo bym skrócił z tyłu.',
      ],
    },
    {
      id: 'dzieciak', name: 'DZIECIAK', role: 'kid', x: 600, y: 300, r: 8, home: { x: 600, y: 300 },
      skin: 0, coat: '#2f6d55', hair: '#3a2a1a', bubble: null, face: 0, sit: null, small: true,
      wander: [{ x: 580, y: 250 }, { x: 790, y: 260 }, { x: 790, y: 640 }, { x: 560, y: 640 }],
      wi: 0, speed: 132, lines: [
        'Mamo, a długo jeszcze? Mamo. Mamo. Mamo.',
        'A mogę się pobawić maszynką? Tylko jedną. Tą najgłośniejszą.',
        'Mam tablet. Mam 4%. Mamo, mam 4%.',
      ],
    },
    {
      id: 'pies', name: 'PIES', role: 'client', x: 706, y: 648, r: 9, home: { x: 706, y: 648 },
      skin: 1, coat: '#4a3a28', hair: '#2a2018', bubble: null, face: 0, sit: null, dog: true,
      lines: [
        'Pies nie gryzie. No dobrze, gryzie, ale tylko jak ktoś się boi.',
        'On czeka na swoją kolej. Ma lepszą cierpliwość niż ja.',
      ],
    },
    {
      id: 'kapelusz', name: 'KAPELUSZ', role: 'client', x: 452, y: 618, r: 10, home: { x: 452, y: 618 },
      skin: 1, coat: '#2a2a33', hair: '#151210', hat: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Przyszedłem tylko zapytać o cenę. Siedzę tu od godziny.',
        'Kapelusz? Nie zdejmuję. To część fryzury.',
      ],
    },
    {
      id: 'przechodzien', name: 'PRZECHODZIEŃ', role: 'walker', x: 1100, y: 790, r: 10, home: { x: 1100, y: 790 },
      skin: 0, coat: '#3f5136', hair: '#2a2018', bubble: null, face: Math.PI, sit: null,
      wander: [{ x: 1300, y: 790 }, { x: 300, y: 786 }], wi: 0, speed: 58, outside: true,
      lines: ['Nie jestem klientem. Ja tu tylko przechodzę. Codziennie. Trzy razy.'],
    },
  ];

  // ---------- 6. HISTORYJKI ----------
  const STORIES = [
    ['ZENEK', 'Proszę tak jak zawsze. Tak, wiem, że byłem w zeszłym tygodniu. Zawsze to samo, od 2019.'],
    ['ARTUR', 'Numer siedem? Numer siedem już był. Ale pan jest nowym numerem siedem.'],
    ['JAMAL', 'Włosy rosną średnio 1,25 cm miesięcznie. Pan przychodzi co 2 tygodnie. Matematyka nie kłamie.'],
    ['KEVIN', 'Chcę tylko podciąć końcówki. IMaybe coś z tyłu. I trochę na górze. I może jednak fade.'],
    ['GRAŻYNA', 'Na trzecim piętrze znowu remont. A ten nowy z piątego… podobno mówi „dzień dobry” tylko w poniedziałki.'],
    ['WOJTEK', 'Wiesz, co ja bym zrobił z tym lokalem? Wiesz? Bo mam koncepcję. Koncepcja jest, gorzej z resztą.'],
    ['DZIECIAK', 'Mamo, a długo jeszcze? Mamo. Mamo. Mamo. MAMO.'],
    ['PIES', 'Pies nie gryzie. No dobrze, gryzie, ale tylko jak ktoś się boi.'],
    ['KAPELUSZ', 'Przyszedłem tylko zapytać o cenę. Siedzę tu od godziny.'],
    ['ANDRZEJ', 'Mhm. Siadaj, będzie dobrze.'],
    ['JAMAL', 'Ostatni raz ktoś chciał grzywkę w 2014. Do dziś o tym mówię na szkoleniach.'],
    ['GRAŻYNA', 'Ta kanapa to moja kanapa. Proszę nie siadać na środku. Środek jest mój.'],
    ['ARTUR', 'Kawa? Nie ma kawy. Jest woda z kranu i atmosfera.'],
    ['ZENEK', 'Kiedyś spałem tu na kanapie. Było lepiej niż w domu, bo tu ktoś gada.'],
    ['KEVIN', 'Przyniosłem zdjęcie z internetu. To ja, tylko z lepszym światłem.'],
    ['JAMAL', 'Klient mówi „tylko trochę”. To znaczy „wszystko”. Zawsze.'],
    ['GRAŻYNA', 'Syn sąsiadki strzyże się u konkurencji. Ale go nie lubię, więc nie liczę.'],
    ['JAMAL', 'Maszyna się grzeje. To nie awaria, to charakter.'],
  ];

  const HAZARD_WORDS = ['KŁĘBEK!', 'PUSZKA!', 'GRZEBIEŃ!', 'DZIECIAK!', 'SUSZARKA!'];

  // ---------- 7. OBIEKTY GRY ----------
  let hazards = [];
  let particles = [];
  let bubbles = [];
  let shake = 0;
  let lastT = 0, acc = 0;
  let hazardTimer = 4.5, storyTimer = 6, callTimer = 0, talkDrain = 0;
  let seatTarget = null;      // { x, y, kind }
  let activeChair = null;
  let minigame = null;

  function resetWorld() {
    hazards = []; particles = []; bubbles = [];
    hazardTimer = 4.5; storyTimer = 6; callTimer = 0;
    seatTarget = null; activeChair = null; minigame = null;
    player.x = 680; player.y = 790; player.face = -Math.PI / 2;
    S.phase = 'play'; S.step = 'street'; S.patience = 100; S.cash = 60;
    S.ticket = null; S.stories = 0; S.snips = 0; S.perfect = 0; S.time = 0; S.paused = false;
    npcs.forEach((n) => { n.x = n.home.x; n.y = n.home.y; n.bubble = null; n.said = 0; });
    updateHUD();
    setMission('Wejdź do Shamrock i zagadaj do recepcji');
  }

  // ---------- 8. WEJŚCIE ----------
  function initInput() {
    addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!keys[e.code]) just[e.code] = true;
      keys[e.code] = true;
    });
    addEventListener('keyup', (e) => { keys[e.code] = false; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

    const stick = $('stick'), knob = $('stickKnob');
    if (stick) {
      let id = null, cx0 = 0, cy0 = 0;
      const start = (e) => {
        const t = e.changedTouches ? e.changedTouches[0] : e;
        id = t.identifier; const r = stick.getBoundingClientRect();
        cx0 = r.left + r.width / 2; cy0 = r.top + r.height / 2;
        touch.active = true; move(e);
      };
      const move = (e) => {
        if (!touch.active) return;
        const list = e.changedTouches ? Array.from(e.changedTouches) : [e];
        const t = list.find((x) => x.identifier === id) || list[0];
        if (!t) return;
        let dx = t.clientX - cx0, dy = t.clientY - cy0;
        const m = Math.hypot(dx, dy), max = 44;
        if (m > max) { dx *= max / m; dy *= max / m; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        touch.x = dx / max; touch.y = dy / max;
      };
      const end = () => { touch.active = false; touch.x = touch.y = 0; knob.style.transform = ''; id = null; };
      stick.addEventListener('touchstart', start, { passive: true });
      stick.addEventListener('touchmove', move, { passive: true });
      stick.addEventListener('touchend', end, { passive: true });
      stick.addEventListener('touchcancel', end, { passive: true });
    }
    const act = $('actBtn');
    if (act) act.addEventListener('touchstart', (e) => { e.preventDefault(); just['KeyE'] = true; }, { passive: false });
    if (COARSE) $('touch').classList.add('on');
  }

  // ---------- 9. AUDIO ----------
  let audio = null;
  function initAudio() {
    if (audio) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    audio = { ac, master, musicGain: null, timer: null };

    // delikatne tło: bas + szum
    const mg = ac.createGain(); mg.gain.value = S.muted ? 0 : 0.055; mg.connect(master);
    audio.musicGain = mg;
    const bass = ac.createOscillator(); bass.type = 'triangle'; bass.frequency.value = 55;
    const bg = ac.createGain(); bg.gain.value = 0.55; bass.connect(bg).connect(mg); bass.start();
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.11;
    const lg = ac.createGain(); lg.gain.value = 12; lfo.connect(lg).connect(bass.frequency); lfo.start();

    const noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
    const noise = ac.createBufferSource(); noise.buffer = noiseBuf; noise.loop = true;
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.7;
    const ng = ac.createGain(); ng.gain.value = 0.05;
    noise.connect(nf).connect(ng).connect(mg); noise.start();
  }

  function sfx(kind) {
    if (!audio || S.muted) return;
    const { ac, master } = audio;
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g).connect(master);
    if (kind === 'snip') { o.type = 'square'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.08); g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.start(t); o.stop(t + 0.1); }
    else if (kind === 'bell') { o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1180, t + 0.09); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.start(t); o.stop(t + 0.5); }
    else if (kind === 'hit') { o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.2); g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.start(t); o.stop(t + 0.26); }
    else if (kind === 'good') { o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.setValueAtTime(940, t + 0.08); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.start(t); o.stop(t + 0.32); }
    else { o.type = 'square'; o.frequency.setValueAtTime(420, t); g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.start(t); o.stop(t + 0.08); }
  }

  // ---------- 10. UI ----------
  function setMission(t) { $('mission').textContent = t; }
  let toastTimer = 0;
  function toast(text, kind = '') {
    const el = $('toast');
    el.textContent = text;
    el.className = 'toast show ' + kind;
    toastTimer = 1.6;
  }
  let tickerTimer = 0;
  function ticker(text) {
    const box = $('ticker'), t = $('tickerText');
    t.innerHTML = text;
    box.classList.add('show');
    tickerTimer = 5.5;
  }
  function updateHUD() {
    const p = clamp(S.patience, 0, 100);
    const fill = $('patienceFill');
    fill.style.transform = `scaleX(${p / 100})`;
    fill.classList.toggle('low', p < 35);
    $('patienceNum').textContent = Math.round(p);
    $('cashNum').textContent = S.cash + ' zł';
    $('ticketNum').textContent = S.ticket ? String(S.ticket) : '—';
    const stars = $('stars');
    const n = clamp(Math.ceil(p / 20), 0, 5);
    if (stars.children.length !== 5) stars.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    [...stars.children].forEach((el, i) => {
      el.className = i < n ? 'on' : (p < 35 ? 'lost' : '');
    });
  }
  function losePatience(amount, word) {
    S.patience = clamp(S.patience - amount, 0, 100);
    shake = Math.min(14, shake + 9);
    sfx('hit');
    if (word) toast(word, '');
    updateHUD();
    if (S.patience <= 0) endGame('out');
  }

  // ---------- 11. ŚWIAT: RUCH I INTERAKCJE ----------
  function moveEntity(e, dx, dy) {
    if (!blocked(e.x + dx, e.y, e.r)) e.x += dx; else if (dx) e.vx = 0;
    if (!blocked(e.x, e.y + dy, e.r)) e.y += dy; else if (dy) e.vy = 0;
  }

  function interactZone() {
    // zwraca najbliższy obiekt do interakcji
    const p = player;
    const cands = [];
    // recepcja
    if (dist(p.x, p.y, 686, 250) < 62) cands.push({ kind: 'desk', x: 686, y: 250, label: 'ODBIERZ NUMEREK' });
    // kanapa / ławka
    if (dist(p.x, p.y, 596, 418) < 54) cands.push({ kind: 'bench', x: 596, y: 418, label: 'USIĄDŹ' });
    if (dist(p.x, p.y, 1050, 540) < 56) cands.push({ kind: 'sofa', x: 1050, y: 540, label: 'USIĄDŹ' });
    // fotele
    for (const f of FURN) if (f.t === 'chair') {
      const sx = f.x + f.w + 22, sy = f.y + f.h / 2 + 14;
      if (dist(p.x, p.y, sx, sy) < 48) cands.push({ kind: 'chair', chair: f, x: sx, y: sy, label: 'SIADAJ NA FOTEL' });
    }
    // drzwi wyjściowe
    if (dist(p.x, p.y, 680, 712) < 56) cands.push({ kind: 'door', x: 680, y: 712, label: 'WYJDŹ' });
    // NPC
    for (const n of npcs) {
      if (n.role === 'walker') continue;
      if (dist(p.x, p.y, n.x, n.y) < 44) cands.push({ kind: 'npc', npc: n, x: n.x, y: n.y, label: 'ZAGADAJ' });
    }
    if (!cands.length) return null;
    cands.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
    return cands[0];
  }

  function doInteract(zone) {
    if (!zone) return;
    if (zone.kind === 'desk') {
      if (S.step === 'street' || S.step === 'ticket') {
        S.ticket = 7;
        S.step = 'wait';
        sfx('bell');
        toast('NUMEREK 7', 'gold');
        say('artur', pick(npcs[0].lines));
        setMission('Przeczekaj na kanapie — barber zawoła „siódemka”');
        ticker('<b>ARTUR:</b> Proszę czekać. Ale nie za długo, bo pan się zestarzeje.');
        updateHUD();
      } else if (S.step === 'pay') {
        S.cash -= 60;
        S.step = 'leave';
        sfx('good');
        toast('ZAPŁACONE', 'good');
        say('artur', 'Dziękuję. I proszę nie mówić, że było „tylko trochę”.');
        setMission('Wyjdź z lokalu — drzwi na dole recepcji');
        updateHUD();
      } else if (S.step === 'wait' || S.step === 'called') {
        say('artur', pick(npcs[0].lines));
      } else if (S.step === 'chair') {
        say('artur', 'Pan siedzi na fotelu. Ja tu tylko pracuję.');
      } else if (S.step === 'leave') {
        say('artur', 'Do widzenia. Proszę wracać za dwa tygodnie, matematyka nie kłamie.');
      }
      return;
    }
    if (zone.kind === 'bench' || zone.kind === 'sofa') {
      if (S.step === 'wait' || S.step === 'called') {
        if (S.seated) { S.seated = false; toast('WSTAŁEŚ'); }
        else { S.seated = true; toast('SIEDZISZ', 'good'); sfx('bell'); }
      } else if (S.step === 'street') {
        toast('NAJPIERW NUMEREK');
        say('artur', 'Numer, proszę pana. Kanapa bez numerka to tylko mebel.');
      } else {
        toast('NIE TERAZ');
      }
      return;
    }
    if (zone.kind === 'chair') {
      if (S.step === 'called' && activeChair === zone.chair.id) {
        S.playerSeat = zone.chair;
        S.seatedChair = true;
        startMinigame(zone.chair);
      } else if (S.step === 'called') {
        toast('TO NIE TWOJE KRZESŁO');
        say('jamal', 'Siódemka! Ten fotel jest zajęty przez klienta, który ma numer.');
      } else if (S.step === 'wait') {
        toast('NAJPIERW ZAWOŁAJĄ');
        say('jamal', 'Spokojnie. Najpierw numer, potem fotel. Taka kolejność.');
      } else if (S.step === 'chair') {
        toast('JUŻ SIEDZISZ');
      } else {
        say('andrzej', 'Mhm. Siadaj, będzie dobrze.');
      }
      return;
    }
    if (zone.kind === 'door') {
      if (S.step === 'leave') { endGame('win'); }
      else if (S.step === 'street') { say('artur', 'Proszę wejść. Numerki są w środku.'); }
      else {
        toast('JESZCZE NIE');
        ticker('<b>ARTUR:</b> Wychodzić bez fryzury? To byłoby odważne.');
      }
      return;
    }
    if (zone.kind === 'npc') {
      const n = zone.npc;
      if (n.role === 'talker') {
        S.patience = clamp(S.patience - 4, 0, 100);
        updateHUD();
        if (S.patience <= 0) return endGame('out');
      }
      const line = n.lines[n.said % n.lines.length];
      n.said = (n.said || 0) + 1;
      say(n.id, line, n.name);
      S.stories++;
      sfx('ui');
    }
  }

  function say(id, text, name) {
    const n = npcs.find((x) => x.id === id);
    if (!n) return;
    n.bubble = { text, t: 4.2 };
    ticker(`<b>${name || n.name}:</b> ${text}`);
  }

  function startMinigame(chair) {
    S.step = 'chair';
    S.seated = false;
    player.x = chair.x + chair.w / 2;
    player.y = chair.y + chair.h / 2 + 4;
    player.vx = player.vy = 0;
    const barber = chair.id === 'C1' ? 'andrzej' : 'jamal';
    const lines = chair.id === 'C1'
      ? ['Boki krótko. Góra zostaje.', 'Bez gadania. Nożyczki słyszą wszystko.', 'Mhm.']
      : ['Boki na zero, góra na palcach. Tak?', 'Spokojnie, ja to robię od 12 lat.', 'Głowa prosto. Prosto. Prosto.'];
    minigame = {
      barber, round: 0, total: 3, pos: 0, dir: 1, speed: 0.85,
      zone: 0.5, half: 0.11, results: [], line: pick(lines), done: false, wait: 0,
    };
    placeZone();
    $('minigame').hidden = false;
    $('mgName').textContent = npcs.find((n) => n.id === barber).name;
    $('mgLine').textContent = minigame.line;
    renderPips();
    setMission('Nie ruszaj głową — traf w zielone pole (E / spacja)');
    sfx('bell');
  }

  function placeZone() {
    const half = [0.13, 0.10, 0.08][minigame.round] || 0.08;
    minigame.half = half;
    minigame.zone = rnd(half + 0.08, 0.92 - half);
    minigame.speed = 0.78 + minigame.round * 0.22;
    $('mgZone').style.left = ((minigame.zone - half) * 100) + '%';
    $('mgZone').style.width = (half * 2 * 100) + '%';
  }

  function renderPips() {
    const box = $('mgPips');
    box.innerHTML = Array.from({ length: minigame.total }, (_, i) => {
      const r = minigame.results[i];
      return `<i class="${r === 'ok' ? 'ok' : r === 'bad' ? 'bad' : ''}"></i>`;
    }).join('');
  }

  function snip() {
    if (!minigame || minigame.done) return;
    const d = Math.abs(minigame.pos - minigame.zone);
    const ok = d <= minigame.half;
    const perfect = ok && d < minigame.half * 0.35;
    minigame.results.push(ok ? 'ok' : 'bad');
    renderPips();
    if (ok) {
      S.snips++;
      if (perfect) S.perfect++;
      sfx('snip');
      toast(perfect ? 'IDEALNIE' : 'DOBRZE', 'good');
      minigame.line = perfect ? 'No. To było dobre.' : 'Ujdzie.';
    } else {
      losePatience(11, 'AUĆ!');
      minigame.line = pick(['Uszy są częścią głowy, nie fryzury.', 'Ruch. Zawsze ruch.', 'Ja tu widzę wszystko.']);
    }
    $('mgLine').textContent = minigame.line;
    minigame.round++;
    if (minigame.round >= minigame.total) finishCut();
    else { minigame.pos = 0; minigame.dir = 1; placeZone(); }
  }

  function finishCut() {
    minigame.done = true;
    $('minigame').hidden = true;
    const barber = npcs.find((n) => n.id === minigame.barber);
    const good = minigame.results.filter((r) => r === 'ok').length;
    S.step = 'pay';
    setMission('Zapłać 60 zł w recepcji');
    if (good === 3) {
      toast('FRYZURA GOTOWA', 'gold');
      say(barber.id, 'Gotowe. 60 zł. I niech pan powie, że było „tylko trochę”.');
    } else {
      toast('NO… GOTOWE', '');
      say(barber.id, 'No. Jest fryzura. Nie każda musi być dziełem sztuki.');
      S.patience = clamp(S.patience - 6, 0, 100);
      updateHUD();
    }
    sfx('good');
  }

  // ---------- 12. HAZARDY I HISTORIE ----------
  function spawnHazard() {
    const kinds = ['hair', 'can', 'comb'];
    const t = pick(kinds);
    let x, y, vx, vy, speed = t === 'can' ? 210 : t === 'comb' ? 170 : 105;
    const side = (Math.random() * 4) | 0;
    if (side === 0) { x = rnd(280, 1180); y = 90; vx = rnd(-1, 1); vy = 1; }
    else if (side === 1) { x = rnd(280, 1180); y = 690; vx = rnd(-1, 1); vy = -1; }
    else if (side === 2) { x = 270; y = rnd(120, 660); vx = 1; vy = rnd(-1, 1); }
    else { x = 1170; y = rnd(120, 660); vx = -1; vy = rnd(-1, 1); }
    const m = Math.hypot(vx, vy) || 1;
    hazards.push({ t, x, y, vx: vx / m * speed, vy: vy / m * speed, r: t === 'can' ? 9 : 8, life: 9, spin: 0 });
  }

  function ambientStory() {
    const [name, text] = pick(STORIES);
    const who = npcs.find((n) => n.name === name);
    if (who && !who.outside) {
      who.bubble = { text, t: 4.6 };
      const d = dist(player.x, player.y, who.x, who.y);
      if (d < 300) { S.stories++; ticker(`<b>${name}:</b> ${text}`); }
    } else {
      ticker(`<b>PLOTKA:</b> ${text}`);
    }
  }

  // ---------- 13. UPDATE ----------
  function update(dt) {
    if (S.phase !== 'play' && S.phase !== 'chair') return;
    S.time += dt;

    // ruch gracza
    let ix = 0, iy = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
    if (touch.active) { ix += touch.x; iy += touch.y; }
    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    if (S.seated) {
      // siedzenie na kanapie: regeneracja
      S.patience = clamp(S.patience + 3.4 * dt, 0, 100);
      updateHUD();
      if (mag > 0.25) { S.seated = false; }
    }

    const speed = S.step === 'chair' ? 0 : 168;
    if (speed) {
      if (ix || iy) {
        player.face = Math.atan2(iy, ix);
        player.walk += dt * 11;
      }
      moveEntity(player, ix * speed * dt, iy * speed * dt);
    }

    // NPC: włóczykije i dzieciak
    for (const n of npcs) {
      if (n.bubble) { n.bubble.t -= dt; if (n.bubble.t <= 0) n.bubble = null; }
      if (n.wander && !n.outside) {
        const tgt = n.wander[n.wi % n.wander.length];
        const dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy);
        if (d < 8) n.wi++;
        else {
          const sp = (n.speed || 52) * dt;
          n.x += dx / d * sp; n.y += dy / d * sp;
          n.face = Math.atan2(dy, dx);
        }
      }
      if (n.outside) {
        const tgt = n.wander[n.wi % n.wander.length];
        const dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy);
        if (d < 10) n.wi++;
        else { n.x += dx / d * (n.speed || 55) * dt; n.y += dy / d * (n.speed || 55) * dt; n.face = Math.atan2(dy, dx); }
      }
    }

    // Wojtek (gaduła) idzie za graczem
    const w = npcs.find((n) => n.id === 'wojtek');
    if (w && S.step !== 'chair') {
      const d = dist(w.x, w.y, player.x, player.y);
      if (d > 44 && d < 340 && player.y < 720) {
        const sp = 58 * dt;
        w.x += (player.x - w.x) / d * sp;
        w.y += (player.y - w.y) / d * sp;
        w.face = Math.atan2(player.y - w.y, player.x - w.x);
      }
      if (d < 52) {
        talkDrain += dt;
        if (talkDrain > 1.1) {
          talkDrain = 0;
          S.patience = clamp(S.patience - 5, 0, 100);
          updateHUD();
          ticker(`<b>WOJTEK:</b> ${pick(w.lines)}`);
          if (S.patience <= 0) return endGame('out');
        }
      }
    }

    // hazardy
    if (S.step === 'wait' || S.step === 'called' || S.step === 'street') {
      hazardTimer -= dt;
      if (hazardTimer <= 0) { hazardTimer = rnd(2.6, 5.2); spawnHazard(); }
    }
    for (const h of hazards) {
      h.life -= dt; h.spin += dt * 6;
      const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
      if (blocked(nx, h.y, h.r)) h.vx *= -1; else h.x = nx;
      if (blocked(h.x, ny, h.r)) h.vy *= -1; else h.y = ny;
      if (dist(h.x, h.y, player.x, player.y) < h.r + player.r + 2) {
        h.life = 0;
        losePatience(13, pick(HAZARD_WORDS));
        burst(h.x, h.y, '#c9b38a');
      }
    }
    hazards = hazards.filter((h) => h.life > 0);

    // historie w tle
    storyTimer -= dt;
    if (storyTimer <= 0) { storyTimer = rnd(7, 12); ambientStory(); }

    // kolejka: wołanie po czasie
    if (S.step === 'wait') {
      S.patience = clamp(S.patience - dt * 0.55, 0, 100);
      updateHUD();
      callTimer += dt;
      const limit = 17;
      if (callTimer > limit) {
        S.step = 'called';
        activeChair = Math.random() < 0.5 ? 'A1' : 'C1';
        const barber = activeChair === 'C1' ? 'andrzej' : 'jamal';
        sfx('bell');
        toast('SIÓDEMKA!', 'gold');
        say(barber, activeChair === 'C1' ? 'Siódemka. Fotel po prawej.' : 'Siódemka! Fotel przy oknie.');
        setMission(`Idź do fotela ${activeChair === 'C1' ? 'w sali B (prawej)' : 'w sali A (lewej)'}`);
        if (S.patience <= 0) endGame('out');
      } else if (callTimer > limit - 4) {
        if (!S.warned) { S.warned = true; ticker('<b>JAMAL:</b> Siódemka, przygotuj się.'); }
      }
    }

    // minigra
    if (S.step === 'chair' && minigame && !minigame.done) {
      minigame.pos += minigame.dir * minigame.speed * dt;
      if (minigame.pos > 1) { minigame.pos = 1; minigame.dir = -1; }
      if (minigame.pos < 0) { minigame.pos = 0; minigame.dir = 1; }
      $('mgMarker').style.left = (minigame.pos * 100) + '%';
    }

    // wyjście na ulicę
    if (player.y > 748) {
      if (S.step === 'leave') endGame('win');
      else if (S.step !== 'street') endGame('left');
    }

    // cząstki
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);

    if (shake > 0) shake = Math.max(0, shake - dt * 40);
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').classList.remove('show'); }
    if (tickerTimer > 0) { tickerTimer -= dt; if (tickerTimer <= 0) $('ticker').classList.remove('show'); }

    // akcje
    if (just['KeyE'] || just['Space']) {
      if (S.step === 'chair' && minigame && !minigame.done) snip();
      else {
        const z = interactZone();
        if (z) { sfx('ui'); doInteract(z); }
      }
    }
    for (const k in just) delete just[k];
  }

  function burst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(40, 160);
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(0.3, 0.7), color });
    }
  }

  // ---------- 14. RYSOWANIE ----------
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = r.width; viewH = r.height;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  function camTarget() {
    const zoom = clamp(Math.min(viewW / 820, viewH / 660), 0.62, 1.55);
    return { zoom };
  }

  function updateCamera(dt) {
    if (cam.forced) return;
    const { zoom } = camTarget();
    cam.zoom = lerp(cam.zoom, zoom, 1 - Math.pow(0.001, dt));
    const halfW = viewW / (2 * cam.zoom), halfH = viewH / (2 * cam.zoom);
    let tx = player.x, ty = player.y - 20;
    tx = clamp(tx, halfW, W - halfW);
    ty = clamp(ty, halfH, H - halfH);
    if (W < viewW / cam.zoom) tx = W / 2;
    if (H < viewH / cam.zoom) ty = H / 2;
    cam.x = lerp(cam.x, tx, 1 - Math.pow(0.0015, dt));
    cam.y = lerp(cam.y, ty, 1 - Math.pow(0.0015, dt));
  }

  function worldToScreen(x, y) {
    return { x: (x - cam.x) * cam.zoom + viewW / 2, y: (y - cam.y) * cam.zoom + viewH / 2 };
  }

  function floorPattern(room) {
    const { x, y, w, h, floor } = room;
    if (floor === 'check') {
      const t = 38;
      for (let ry = 0; ry * t < h; ry++) {
        for (let rx = 0; rx * t < w; rx++) {
          ctx.fillStyle = (rx + ry) % 2 ? '#efe6d0' : '#1a2231';
          ctx.fillRect(x + rx * t, y + ry * t, t, t);
        }
      }
      ctx.fillStyle = 'rgba(10,14,22,0.34)'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(x, y, w, h);
      return;
    }
    if (floor === 'wood') {
      ctx.fillStyle = C.wood; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = C.woodLine; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.5;
      for (let i = -h; i < w; i += 22) {
        ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i + h, y + h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + i + h, y); ctx.lineTo(x + i, y + h); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y, w, h);
    } else {
      ctx.fillStyle = '#1b2a3c'; ctx.fillRect(x, y, w, h);
      const t = 34;
      for (let ry = 0; ry * t < h; ry++) {
        for (let rx = 0; rx * t < w; rx++) {
          ctx.fillStyle = (rx + ry) % 2 ? '#c9c3b4' : '#1d2c3f';
          ctx.fillRect(x + rx * t, y + ry * t, t, t);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y, w, h);
    }
  }

  const IMG = {};
  for (const [k, src] of [['green', 'assets/logo-green.png'], ['white', 'assets/logo-white.png'], ['mark', 'assets/mark.png']]) {
    const im = new Image();
    im.src = src;
    IMG[k] = im;
  }
  function drawImg(key, x, y, w, h) {
    const im = IMG[key];
    if (!im || !im.complete || !im.naturalWidth) return false;
    ctx.drawImage(im, x, y, w, h);
    return true;
  }

  function drawWall(w) {
    ctx.fillStyle = C.wall; ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.save();
    ctx.beginPath(); ctx.rect(w.x, w.y, w.w, w.h); ctx.clip();
    const bh = 8, bw = 22;
    const rows = Math.ceil(w.h / bh) + 1, cols = Math.ceil(w.w / bw) + 1;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = ((r * 7 + c * 3) % 5 === 0) ? '#233450' : '#1a2740';
        ctx.fillRect(w.x + c * bw + off + 1, w.y + r * bh + 1, bw - 2, bh - 2);
      }
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(217,173,74,0.22)'; ctx.fillRect(w.x, w.y, w.w, 2);
    ctx.fillStyle = C.wallEdge; ctx.fillRect(w.x, w.y + w.h - 2, w.w, 2);
  }

  function drawWorld() {
    // ulica
    ctx.fillStyle = '#2a2f38'; ctx.fillRect(0, 720, W, H - 720);
    ctx.fillStyle = '#3c414b'; ctx.fillRect(0, 720, W, 108);          // chodnik
    ctx.fillStyle = '#2b303a'; ctx.fillRect(0, 828, W, 148);          // jezdnia
    ctx.fillStyle = '#454b56'; ctx.fillRect(0, 976, W, H - 976);      // chodnik naprzeciw
    // krawężnik
    ctx.fillStyle = '#545a66'; ctx.fillRect(0, 826, W, 5); ctx.fillRect(0, 974, W, 5);
    // pasy
    ctx.fillStyle = 'rgba(240,230,200,0.7)';
    for (let x = 40; x < W; x += 90) ctx.fillRect(x, 900, 46, 5);
    // przejście
    for (let i = 0; i < 6; i++) ctx.fillRect(770 + i * 26, 830, 16, 140);
    // chodnik: płyty
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x, 828); ctx.stroke(); }
    for (let x = 0; x < W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 976); ctx.lineTo(x, H); ctx.stroke(); }
    // elewacja naprzeciw
    ctx.fillStyle = '#1a1f29'; ctx.fillRect(0, 1000, W, 60);
    for (let x = 30; x < W; x += 120) {
      ctx.fillStyle = 'rgba(240,200,120,0.18)'; ctx.fillRect(x, 1012, 54, 34);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x + 6, 1016, 42, 26);
    }

    // budynek: fundament + podłogi
    ctx.fillStyle = '#0a0f18'; ctx.fillRect(BUILD.x - 6, BUILD.y - 6, BUILD.w + 12, BUILD.h + 12);
    Object.values(ROOMS).forEach(floorPattern);

    // cienie ścian
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(BUILD.x, BUILD.y + BUILD.h, BUILD.w, 14);

    // znak wodny logo na posadzce recepcji
    ctx.save(); ctx.globalAlpha = 0.11;
    drawImg('mark', 646, 462, 120, 119);
    ctx.restore();

    // ściany
    for (const w of WALLS) drawWall(w);
    // drzwi (podłoga w przejściach + framugi)
    for (const d of DOORS) {
      ctx.fillStyle = C.woodDark; ctx.fillRect(d.x, d.y, d.w, d.h);
      if (d.main) {
        ctx.fillStyle = 'rgba(217,173,74,0.5)';
        ctx.fillRect(d.x, d.y, d.w, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(d.x + 4, d.y + 4, d.w - 8, d.h - 8);
      }
    }

    // witryny w elewacji
    for (const [wx, wy, ww, wh] of [[286, 704, 190, 16], [800, 704, 200, 16]]) {
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, 'rgba(150,200,230,0.5)'); g.addColorStop(0.5, 'rgba(90,140,175,0.32)'); g.addColorStop(1, 'rgba(28,46,66,0.6)');
      ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = 'rgba(217,173,74,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.moveTo(wx + 12, wy + wh); ctx.lineTo(wx + 44, wy); ctx.lineTo(wx + 66, wy); ctx.lineTo(wx + 34, wy + wh); ctx.fill();
    }

    // meble
    for (const f of FURN) drawFurn(f);

    // szyld przed wejściem
    ctx.save();
    ctx.fillStyle = 'rgba(240,220,160,0.10)';
    ctx.beginPath(); ctx.ellipse(434, 748, 168, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b111b'; roundRect(300, 730, 268, 34, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(217,173,74,0.8)'; ctx.lineWidth = 2; roundRect(300, 730, 268, 34, 2); ctx.stroke();
    if (!drawImg('mark', 308, 735, 24, 24)) { ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(320, 747, 9, 0, 7); ctx.fill(); }
    ctx.fillStyle = C.trim; ctx.font = '700 13px Archivo, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('SHAMROCK BARBER SHOP', 340, 748);
    ctx.restore();
  }

  function drawFurn(f) {
    const { x, y, w, h } = f;
    switch (f.t) {
      case 'mirror': {
        ctx.fillStyle = '#0e1826'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#c9d6e4'); g.addColorStop(0.4, '#8ea6bd'); g.addColorStop(0.72, '#d3e2f0'); g.addColorStop(1, '#7d93a8');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        for (let i = 10; i < h - 10; i += 62) {
          ctx.fillStyle = 'rgba(255,226,160,0.9)'; ctx.fillRect(x + 2, y + i, w - 4, 4);
          ctx.fillStyle = 'rgba(255,226,160,0.14)'; ctx.fillRect(x - 1, y + i - 5, w + 2, 14);
        }
        break;
      }
      case 'counter': {
        const t = 13;
        for (let ry = 0; ry * t < h; ry++) {
          for (let rx = 0; rx * t < w; rx++) {
            ctx.fillStyle = (rx + ry) % 2 ? '#8fc9b6' : '#a6d8c6';
            ctx.fillRect(x + rx * t + 1, y + ry * t + 1, t - 2, t - 2);
          }
        }
        ctx.strokeStyle = '#0d1520'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, w, 3);
        break;
      }
      case 'sink':
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 1, y + h / 2 + 2, w / 2, h / 2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#eef4fa'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#93a7bb'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 5, h / 2 - 4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = C.chrome; ctx.fillRect(x + w / 2 - 2, y - 3, 4, 8);
        break;
      case 'chair': {
        // fotel barberski: chromowana podstawa, skórzane siedzisko, oparcie od strony barbera
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(x + w / 2 + 2, y + h / 2 + 5, w * 0.52, h * 0.46, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#23262c'; roundRect(x + 6, y + 8, w - 18, h - 18, 10); ctx.fill();
        ctx.fillStyle = C.chrome; ctx.beginPath(); ctx.arc(x + 26, y + h - 6, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#0e1014'; ctx.beginPath(); ctx.arc(x + 26, y + h - 6, 2.2, 0, 7); ctx.fill();
        ctx.fillStyle = C.leather; roundRect(x + 6, y + 4, w - 22, h - 16, 9); ctx.fill();
        ctx.fillStyle = C.leatherHi; roundRect(x + 11, y + 9, w - 32, h - 26, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(217,173,74,0.3)'; ctx.lineWidth = 1;
        roundRect(x + 14, y + 12, w - 38, h - 32, 6); ctx.stroke();
        ctx.fillStyle = '#31353d'; roundRect(x + w - 16, y + 4, 14, h - 16, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x + w - 14, y + 7, 4, h - 22);
        break;
      }
      case 'trolley':
        ctx.fillStyle = '#2f3a47'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = C.chrome; ctx.fillRect(x + 2, y + 2, w - 4, 3);
        ctx.fillStyle = '#c9483b'; ctx.fillRect(x + 4, y + 7, 5, 8);
        ctx.fillStyle = '#dfe6ee'; ctx.fillRect(x + 11, y + 7, 4, 8);
        break;
      case 'shelf':
        ctx.fillStyle = '#243044'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#0d1520'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
        for (let i = 6; i < w - 8; i += 14) {
          ctx.fillStyle = ['#2f6d55', '#8a4a3a', '#cbb27a'][(i / 14 | 0) % 3];
          ctx.fillRect(x + i, y + 5, 8, h - 10);
        }
        break;
      case 'desk': {
        ctx.fillStyle = '#221a13'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#33271c'; ctx.fillRect(x, y, w, 12);
        ctx.strokeStyle = '#0d0906'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = 'rgba(217,173,74,0.45)'; ctx.fillRect(x + 8, y + h - 6, w - 16, 3);
        // panel z logo na froncie lady
        ctx.fillStyle = '#0c141d'; ctx.fillRect(x + 74, y + 22, 102, 28);
        if (!drawImg('mark', x + 78, y + 25, 22, 22)) {
          ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 89, y + 36, 8, 0, 7); ctx.fill();
        }
        ctx.fillStyle = C.trim; ctx.font = '700 11px Archivo, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('SHAMROCK', x + 104, y + 37);
        break;
      }
      case 'monitor':
        ctx.fillStyle = '#101820'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2f6d55'; ctx.fillRect(x + 3, y + 3, w - 6, h - 10);
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 5, y + 5, w - 10, 3);
        break;
      case 'bench':
      case 'sofa': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; roundRect(x + 3, y + 6, w, h, 8); ctx.fill();
        ctx.fillStyle = f.t === 'sofa' ? '#141519' : '#3a2f22'; roundRect(x, y, w, h, 8); ctx.fill();
        ctx.fillStyle = f.t === 'sofa' ? '#22242b' : '#4b3d2d';
        if (f.t === 'sofa') { roundRect(x + 6, y + 6, w / 2 - 9, h - 12, 6); ctx.fill(); roundRect(x + w / 2 + 3, y + 6, w / 2 - 9, h - 12, 6); ctx.fill(); }
        else { roundRect(x + 6, y + 6, w - 12, h - 12, 6); ctx.fill(); }
        ctx.strokeStyle = 'rgba(217,173,74,0.35)'; ctx.lineWidth = 1.5; roundRect(x + 1, y + 1, w - 2, h - 2, 8); ctx.stroke();
        break;
      }
      case 'plant':
        ctx.fillStyle = '#2a2f38'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#2f6d55'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2 - 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#46997a'; ctx.beginPath(); ctx.arc(x + w / 2 - 3, y + h / 2 - 3, w / 5, 0, 7); ctx.fill();
        break;
      case 'mat':
        ctx.fillStyle = 'rgba(20,28,42,0.9)'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
        break;
      case 'poster':
        ctx.fillStyle = '#101722'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = 'rgba(56,224,138,0.5)'; ctx.fillRect(x + 5, y + h - 8, w - 10, 3);
        break;
      case 'rug':
        ctx.fillStyle = 'rgba(90,42,42,0.55)'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.3)'; ctx.lineWidth = 2; ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
        break;
      case 'toilet':
        ctx.fillStyle = '#dfe6ee'; roundRect(x + 6, y + 4, w - 12, h - 8, 10); ctx.fill();
        ctx.fillStyle = '#b9c6d4'; roundRect(x + 10, y + 12, w - 20, h - 20, 8); ctx.fill();
        break;
      case 'lockers':
        ctx.fillStyle = '#2b3646'; ctx.fillRect(x, y, w, h);
        for (let i = 4; i < w - 8; i += 20) {
          ctx.strokeStyle = '#131c28'; ctx.lineWidth = 1.5; ctx.strokeRect(x + i, y + 3, 17, h - 6);
          ctx.fillStyle = C.trim; ctx.fillRect(x + i + 12, y + h / 2 - 1, 2, 2);
        }
        break;
      case 'table':
        ctx.fillStyle = '#3a2f22'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#4b3d2d'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
        break;
      case 'kettle':
        ctx.fillStyle = '#c7d1dc'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2b303a'; ctx.fillRect(x + w - 5, y + 4, 4, 3);
        break;
      case 'lamp':
        ctx.fillStyle = 'rgba(240,220,160,0.14)'; ctx.beginPath(); ctx.arc(x + 8, y + 8, 90, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b303a'; ctx.fillRect(x + 6, y + 4, 4, 12);
        ctx.fillStyle = '#f0dca0'; ctx.beginPath(); ctx.arc(x + 8, y + 4, 5, 0, 7); ctx.fill();
        break;
      case 'bin':
        ctx.fillStyle = '#2f3a47'; ctx.beginPath(); ctx.arc(x + 13, y + 13, 12, 0, 7); ctx.fill();
        ctx.fillStyle = '#1b232e'; ctx.beginPath(); ctx.arc(x + 13, y + 13, 8, 0, 7); ctx.fill();
        break;
      case 'hydrant':
        ctx.fillStyle = '#b23a2c'; ctx.fillRect(x + 2, y + 2, 12, 12);
        ctx.fillStyle = '#d9584a'; ctx.fillRect(x + 5, y - 1, 6, 4);
        break;
      case 'car': {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(x + 4, y + 6, w, h, 14); ctx.fill();
        ctx.fillStyle = '#2b4a63'; roundRect(x, y, w, h, 16); ctx.fill();
        ctx.fillStyle = '#1c3142'; roundRect(x + 22, y + 8, w - 44, h - 16, 12); ctx.fill();
        ctx.fillStyle = 'rgba(160,200,240,0.35)'; roundRect(x + 30, y + 12, w - 60, h - 24, 9); ctx.fill();
        ctx.fillStyle = 'rgba(240,230,200,0.85)'; ctx.fillRect(x + 6, y + 12, 8, 12); ctx.fillRect(x + 6, y + h - 24, 8, 12);
        break;
      }
      case 'stairs': {
        ctx.fillStyle = '#121a26'; ctx.fillRect(x - 5, y - 2, 6, h + 4); ctx.fillRect(x + w - 1, y - 2, 6, h + 4);
        const steps = 7, sh = h / steps;
        for (let i = 0; i < steps; i++) {
          const sy = y + i * sh;
          ctx.fillStyle = i % 2 ? '#28323f' : '#313d4d';
          ctx.fillRect(x, sy, w, sh - 2);
          ctx.fillStyle = 'rgba(217,173,74,0.32)'; ctx.fillRect(x, sy, w, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, sy + sh - 3, w, 2);
        }
        ctx.strokeStyle = 'rgba(217,173,74,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
        // poręcze
        ctx.fillStyle = 'rgba(217,173,74,0.5)';
        ctx.fillRect(x - 5, y - 2, 6, 4); ctx.fillRect(x + w - 1, y - 2, 6, 4);
        break;
      }
      case 'rack': {
        ctx.fillStyle = '#232a35'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = C.chrome; ctx.fillRect(x + 2, y, 3, h);
        for (let i = 10; i < h - 8; i += 24) {
          ctx.fillStyle = 'rgba(205,215,230,0.55)';
          ctx.beginPath(); ctx.arc(x + 8, y + i, 4, Math.PI * 0.15, Math.PI * 1.05); ctx.stroke();
          ctx.fillStyle = ['#2b3a57', '#3a2a34', '#33402f'][(i / 24 | 0) % 3];
          ctx.fillRect(x + 5, y + i + 1, 9, 13);
        }
        break;
      }
      case 'wallamp': {
        const g = ctx.createRadialGradient(x + 5, y + 7, 2, x + 5, y + 7, 48);
        g.addColorStop(0, 'rgba(255,214,140,0.22)'); g.addColorStop(1, 'rgba(255,214,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + 5, y + 7, 48, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a2f38'; ctx.fillRect(x, y, 10, 14);
        ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(x + 5, y + 7, 3.2, 0, 7); ctx.fill();
        break;
      }
      case 'hydrant2': break;
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCharacter(e, opts = {}) {
    const s = opts.scale || 1;
    const bob = Math.sin(e.walk || 0) * 1.2;
    ctx.save();
    ctx.translate(e.x, e.y + bob);
    // cień
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 8 * s, 9 * s, 4.5 * s, 0, 0, 7); ctx.fill();
    // nogi
    ctx.fillStyle = '#1b2029';
    ctx.fillRect(-5 * s, 2 * s, 4 * s, 7 * s);
    ctx.fillRect(1 * s, 2 * s, 4 * s, 7 * s);
    // tors
    ctx.fillStyle = e.coat || '#2b3646';
    roundRect(-7 * s, -6 * s, 14 * s, 12 * s, 4 * s); ctx.fill();
    // fartuch barbera
    if (e.role === 'barber') {
      ctx.fillStyle = e.apron || 'rgba(240,240,235,0.85)';
      roundRect(-5 * s, -5 * s, 10 * s, 11 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-1 * s, -5 * s, 2 * s, 11 * s);
      ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.fillRect(-2.5 * s, -3.5 * s, 5 * s, 1.6 * s);
    }
    if (e.role === 'recepcja') {
      ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.fillRect(-2.4 * s, -3.4 * s, 4.8 * s, 1.6 * s);
    }
    // ramiona
    ctx.fillStyle = e.coat || '#2b3646';
    ctx.beginPath(); ctx.arc(-7 * s, 0, 2.6 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(7 * s, 0, 2.6 * s, 0, 7); ctx.fill();
    // głowa
    const skin = C.skin[e.skin || 0];
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -11 * s, 5.4 * s, 0, 7); ctx.fill();
    // włosy / czapka
    ctx.fillStyle = e.hat ? '#1d1a17' : (e.hair || '#241c15');
    ctx.beginPath(); ctx.arc(0, -13 * s, 5.2 * s, Math.PI, 0); ctx.fill();
    if (e.hat) { ctx.fillRect(-7 * s, -16 * s, 14 * s, 2.4 * s); }
    if (e.beard) {
      ctx.fillStyle = e.hair || '#241c15';
      ctx.beginPath(); ctx.arc(0, -9.2 * s, 4.5 * s, 0.2, Math.PI - 0.2); ctx.fill();
    }
    if (e.glasses) {
      ctx.strokeStyle = 'rgba(226,236,246,0.9)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-4.4 * s, -11.6 * s); ctx.lineTo(4.4 * s, -11.6 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(226,236,246,0.85)';
      ctx.fillRect(-3.6 * s, -12.4 * s, 2.2 * s, 1.6 * s); ctx.fillRect(1.4 * s, -12.4 * s, 2.2 * s, 1.6 * s);
    }
    if (e.role === 'barber') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(0, -13.5 * s, 2 * s, 0, 7); ctx.fill();
    }
    if (e.dog) {
      ctx.fillStyle = '#6b5a3c';
      ctx.beginPath(); ctx.ellipse(13 * s, 2 * s, 7 * s, 5 * s, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(19 * s, -3 * s, 4 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#221a12'; ctx.fillRect(18 * s, -3 * s, 2 * s, 2 * s);
    }
    if (opts.player) {
      // podświetlenie gracza
      ctx.strokeStyle = 'rgba(56,224,138,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 8 * s, 11 * s, 5.6 * s, 0, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHazard(h) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.spin);
    if (h.t === 'can') {
      ctx.fillStyle = '#b23a2c'; ctx.fillRect(-7, -5, 14, 10);
      ctx.fillStyle = '#dfe6ee'; ctx.fillRect(-2, -5, 3, 10);
    } else if (h.t === 'comb') {
      ctx.fillStyle = '#1b2029'; ctx.fillRect(-8, -3, 16, 6);
      ctx.fillStyle = '#2b303a'; for (let i = -8; i < 8; i += 3) ctx.fillRect(i, 3, 2, 4);
    } else {
      ctx.fillStyle = '#8a7a5c';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i) * 4, Math.sin(i * 2) * 3, 3.4, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }

  function drawBubble(e) {
    if (!e.bubble) return;
    const p = worldToScreen(e.x, e.y - 34);
    ctx.save();
    ctx.font = '600 12.5px Archivo, sans-serif';
    const words = e.bubble.text.split(' ');
    const lines = []; let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > 190) { if (line) lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 18;
    const bh = lines.length * 15 + 14;
    let bx = p.x - bw / 2, by = p.y - bh - 8;
    bx = clamp(bx, 8, viewW - bw - 8);
    by = Math.max(8, by);
    ctx.globalAlpha = clamp(e.bubble.t / 0.6, 0, 1);
    ctx.fillStyle = 'rgba(241,231,211,0.96)';
    roundRect(bx, by, bw, bh, 5); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x - 6, by + bh); ctx.lineTo(p.x, by + bh + 8); ctx.lineTo(p.x + 6, by + bh);
    ctx.fill();
    ctx.fillStyle = '#121820';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, bx + 9, by + 7 + i * 15));
    ctx.restore();
  }

  const COARSE = matchMedia('(pointer: coarse)').matches;
  function drawRadar() {
    const r = COARSE ? 58 : 76, pad = COARSE ? 10 : 14;
    const x = COARSE ? viewW - r * 2 - pad : pad;
    const y = COARSE ? 78 : viewH - r * 2 - pad;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = 'rgba(6,10,17,0.8)';
    roundRect(x, y, r * 2, r * 2, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(217,173,74,0.5)'; ctx.lineWidth = 2; roundRect(x, y, r * 2, r * 2, 10); ctx.stroke();
    const sx = (r * 2 - 12) / W, sy = (r * 2 - 12) / H;
    const ox = x + 6, oy = y + 6;
    ctx.fillStyle = 'rgba(217,173,74,0.18)';
    ctx.fillRect(ox + BUILD.x * sx, oy + BUILD.y * sy, BUILD.w * sx, BUILD.h * sy);
    ctx.strokeStyle = 'rgba(217,173,74,0.5)'; ctx.lineWidth = 1;
    ctx.strokeRect(ox + BUILD.x * sx, oy + BUILD.y * sy, BUILD.w * sx, BUILD.h * sy);
    for (const n of npcs) {
      ctx.fillStyle = n.role === 'barber' ? '#d9ad4a' : 'rgba(200,210,225,0.75)';
      ctx.fillRect(ox + n.x * sx - 1.5, oy + n.y * sy - 1.5, 3, 3);
    }
    ctx.fillStyle = C.green;
    ctx.fillRect(ox + player.x * sx - 2.5, oy + player.y * sy - 2.5, 5, 5);
    ctx.restore();
  }

  function drawPrompt() {
    if (S.phase !== 'play') return;
    const z = interactZone();
    if (!z) return;
    const p = worldToScreen(z.x, z.y);
    ctx.save();
    ctx.font = '700 11px Archivo, sans-serif';
    const label = z.label;
    const w = ctx.measureText(label).width + 34;
    ctx.fillStyle = 'rgba(6,10,17,0.9)';
    roundRect(p.x - w / 2, p.y - 46, w, 22, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(56,224,138,0.8)'; ctx.lineWidth = 1.5;
    roundRect(p.x - w / 2, p.y - 46, w, 22, 3); ctx.stroke();
    ctx.fillStyle = C.green; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('[E]', p.x - w / 2 + 8, p.y - 35);
    ctx.fillStyle = '#eae3d2';
    ctx.fillText(label, p.x - w / 2 + 30, p.y - 35);
    ctx.restore();
  }

  function render(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#05080d'; ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    const sh = shake > 0 ? shake : 0;
    ctx.translate(viewW / 2 + (Math.random() - 0.5) * sh, viewH / 2 + (Math.random() - 0.5) * sh);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    drawWorld();

    // sortowanie po y
    const ents = [{ e: player, player: true }, ...npcs.map((n) => ({ e: n })), ...hazards.map((h) => ({ h }))];
    ents.sort((a, b) => (a.e ? a.e.y : a.h.y) - (b.e ? b.e.y : b.h.y));
    for (const it of ents) {
      if (it.h) drawHazard(it.h);
      else drawCharacter(it.e, { player: it.player, scale: it.e.small ? 0.82 : 1 });
    }

    // cząstki
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    ctx.globalAlpha = 1;

    // nazwy nad postaciami
    ctx.font = '700 9px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    for (const n of npcs) {
      if (n.outside) continue;
      const d = dist(player.x, player.y, n.x, n.y);
      if (d > 210) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(n.name, n.x + 1, n.y - 21);
      ctx.fillStyle = n.role === 'barber' ? C.trim : 'rgba(220,226,238,0.85)';
      ctx.fillText(n.name, n.x, n.y - 22);
    }
    ctx.restore();

    // nakładki ekranowe
    for (const n of npcs) if (!n.outside) drawBubble(n);
    if (S.phase === 'play') { drawPrompt(); drawRadar(); }

    // winieta
    const g = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.35, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  }

  // ---------- 15. KONIEC GRY ----------
  function endGame(kind) {
    if (S.phase === 'end') return;
    S.phase = 'end';
    $('minigame').hidden = true;
    sfx(kind === 'win' ? 'good' : 'hit');
    const el = $('endScreen');
    const stats = $('endStats');
    const secs = Math.round(S.time);
    let title = '', kicker = '', sub = '';
    if (kind === 'win') {
      kicker = 'WIZYTA ZAKOŃCZONA';
      title = 'WYSZEDŁEŚ Z FRYZURĄ';
      sub = S.perfect >= 2
        ? 'Barber mówi, że to jego najlepsza praca od lat. Barber tak mówi każdemu.'
        : 'Fryzura jest. Nie każda musi być dziełem sztuki.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>${Math.round(S.patience)}/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>CIĘCIA</span><b>${S.snips}/3</b></div>`;
    } else if (kind === 'out') {
      kicker = 'KONIEC WIZYTY';
      title = 'NERWY PUŚCIŁY';
      sub = 'Wyszedłeś bez fryzury, ale z poczuciem, że masz rację. Numer siedem przepadł.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>0/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>FRYZURA</span><b>brak</b></div>`;
    } else {
      kicker = 'KONIEC WIZYTY';
      title = 'WYSZEDŁEŚ ZA WCZEŚNIE';
      sub = 'Barber nawet nie zdążył powiedzieć „tylko trochę”. Numer siedem zostaje w systemie na zawsze.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>${Math.round(S.patience)}/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>FRYZURA</span><b>brak</b></div>`;
    }
    $('endKicker').textContent = kicker;
    $('endTitle').textContent = title;
    $('endSub').textContent = sub;
    el.hidden = false;
  }

  // ---------- 16. START ----------
  function startGame() {
    $('titleScreen').hidden = true;
    $('endScreen').hidden = true;
    $('pauseOverlay').hidden = true;
    initAudio();
    if (audio && audio.ac.state === 'suspended') audio.ac.resume();
    resetWorld();
    lastT = 0; acc = 0;
  }

  function togglePause(force) {
    if (S.phase !== 'play' && S.phase !== 'chair') return;
    S.paused = force !== undefined ? force : !S.paused;
    $('pauseOverlay').hidden = !S.paused;
  }

  function bindUI() {
    $('startBtn').addEventListener('click', startGame);
    $('againBtn').addEventListener('click', () => { $('endScreen').hidden = true; startGame(); });
    $('resumeBtn').addEventListener('click', () => togglePause(false));
    $('pauseBtn').addEventListener('click', () => togglePause());
    $('muteBtn').addEventListener('click', () => {
      S.muted = !S.muted;
      $('muteBtn').classList.toggle('off', S.muted);
      $('muteBtn').textContent = S.muted ? '×' : '♪';
      if (audio) audio.musicGain.gain.value = S.muted ? 0 : 0.055;
    });
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
    });
  }

  // ---------- 17. PĘTLA ----------
  function frame(t) {
    requestAnimationFrame(frame);
    if (!lastT) lastT = t;
    let dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.1) dt = 0.1;
    if (!S.paused) {
      if (S.phase === 'play' || S.step === 'chair') update(dt);
      updateCamera(dt);
    }
    render(dt);
  }

  function init() {
    resize();
    addEventListener('resize', resize);
    initInput();
    bindUI();
    cam.x = player.x; cam.y = player.y;
    $('stars').innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    updateHUD();
    requestAnimationFrame(frame);

    // hooki do testów
    window.__shamrock = {
      S, player, npcs, hazards: () => hazards,
      start: startGame,
      teleport: (x, y) => { player.x = x; player.y = y; },
      press: (code) => { just[code] = true; },
      state: () => ({ phase: S.phase, step: S.step, patience: S.patience, ticket: S.ticket, stories: S.stories, x: Math.round(player.x), y: Math.round(player.y) }),
      interact: () => { const z = interactZone(); if (z) doInteract(z); return z && z.kind; },
      forceCall: () => { callTimer = 99; },
      activeChair: () => activeChair,
      chairPoint: (id) => { const f = FURN.find((f) => f.t === 'chair' && f.id === id); return f ? { x: f.x + f.w + 22, y: f.y + f.h / 2 + 14 } : null; },
      forceEnd: endGame,
      view: (zoom, x, y) => { cam.forced = true; cam.zoom = zoom; cam.x = x; cam.y = y; },
      follow: () => { cam.forced = false; },
    };
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
  init();
})();
