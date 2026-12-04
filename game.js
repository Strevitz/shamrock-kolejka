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
    A:   { x: 256, y: 76, w: 264, h: 628, name: 'SALA STRZYŻEŃ', floor: 'wood' },
    B:   { x: 536, y: 76, w: 288, h: 628, name: 'RECEPCJA', floor: 'check' },
    C:   { x: 840, y: 316, w: 344, h: 388, name: 'SALA PRAWA', floor: 'grey' },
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

  // stanowiska barberów: fotel -> kto na nim pracuje
  const STATIONS = {
    A1: { barber: 'jamal', label: 'JAMAL' },
    A2: { barber: 'tom',   label: 'TOM HORN' },
    A3: { barber: 'artur', label: 'ARTUR' },
    C1: { barber: null,    label: 'FOTEL GOŚCINNY' },
  };

  // meble: t = typ, solid = blokuje ruch
  const FURN = [
    // ---- sala A (lewa): trzy stanowiska pod lustrami, myjnia na końcu ----
    { t: 'mirror', x: 258, y: 228, w: 12, h: 88 },
    { t: 'mirror', x: 258, y: 370, w: 12, h: 88 },
    { t: 'mirror', x: 258, y: 512, w: 12, h: 88 },
    { t: 'washbar', x: 284, y: 86, w: 188, h: 58, solid: true },
    { t: 'basin', x: 306, y: 98, w: 52, h: 30 },
    { t: 'basin', x: 386, y: 98, w: 52, h: 30 },
    { t: 'shelf', x: 286, y: 156, w: 20, h: 58 },
    { t: 'chair', x: 300, y: 246, w: 80, h: 66, solid: true, id: 'A1' },
    { t: 'chair', x: 300, y: 388, w: 80, h: 66, solid: true, id: 'A2' },
    { t: 'chair', x: 300, y: 530, w: 80, h: 66, solid: true, id: 'A3' },
    { t: 'trolley', x: 436, y: 254, w: 24, h: 24 },
    { t: 'trolley', x: 436, y: 396, w: 24, h: 24 },
    { t: 'trolley', x: 436, y: 538, w: 24, h: 24 },
    { t: 'shelf', x: 486, y: 596, w: 22, h: 94 },
    { t: 'hook', x: 508, y: 300, w: 10, h: 26 },
    { t: 'wallamp', x: 508, y: 214, w: 10, h: 14 },
    { t: 'wallamp', x: 508, y: 356, w: 10, h: 14 },
    { t: 'wallamp', x: 508, y: 498, w: 10, h: 14 },
    { t: 'mat', x: 286, y: 616, w: 120, h: 44 },
    // ---- recepcja (środek): szachownica, lada z logo, schody ----
    { t: 'desk', x: 556, y: 168, w: 258, h: 64, solid: true },
    { t: 'monitor', x: 612, y: 176, w: 38, h: 24 },
    { t: 'pos', x: 706, y: 182, w: 26, h: 30 },
    { t: 'bell', x: 760, y: 186, w: 16, h: 14 },
    { t: 'neon', x: 618, y: 82, w: 140, h: 30 },
    { t: 'poster', x: 560, y: 84, w: 44, h: 26 },
    { t: 'bench', x: 542, y: 330, w: 52, h: 180, solid: true },
    { t: 'plant', x: 782, y: 90, w: 26, h: 26, solid: true },
    { t: 'rack', x: 800, y: 548, w: 14, h: 100, solid: true },
    { t: 'stairs', x: 618, y: 596, w: 124, h: 108 },
    // ---- sala C (prawa): fotel gościnny, kanapa, tv ----
    { t: 'mirror', x: 828, y: 412, w: 12, h: 96 },
    { t: 'chair', x: 864, y: 430, w: 80, h: 66, solid: true, id: 'C1' },
    { t: 'rug', x: 848, y: 404, w: 146, h: 112 },
    { t: 'trolley', x: 958, y: 530, w: 24, h: 24 },
    { t: 'sofa', x: 996, y: 618, w: 172, h: 72, solid: true },
    { t: 'tv', x: 986, y: 302, w: 84, h: 14 },
    { t: 'plant', x: 1148, y: 350, w: 26, h: 26, solid: true },
    { t: 'wallamp', x: 836, y: 366, w: 10, h: 14 },
    { t: 'wallamp', x: 836, y: 556, w: 10, h: 14 },
    // ---- toaleta ----
    { t: 'toilet', x: 856, y: 96, w: 46, h: 60, solid: true },
    { t: 'sink', x: 946, y: 84, w: 46, h: 26 },
    { t: 'hook', x: 1000, y: 150, w: 10, h: 24 },
    // ---- zaplecze / socjal: tu urzęduje wściekły Andrzej ----
    { t: 'lockers', x: 1032, y: 80, w: 76, h: 28, solid: true },
    { t: 'fridge', x: 1140, y: 80, w: 40, h: 58, solid: true },
    { t: 'table', x: 1046, y: 168, w: 90, h: 60, solid: true },
    { t: 'kettle', x: 1074, y: 176, w: 20, h: 18 },
    { t: 'table', x: 1040, y: 240, w: 26, h: 26 },
    { t: 'table', x: 1118, y: 240, w: 26, h: 26 },
    { t: 'poster', x: 1160, y: 170, w: 20, h: 30 },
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
      id: 'artur', name: 'ARTUR', role: 'barber', x: 404, y: 606, r: 11, home: { x: 404, y: 606 },
      skin: 0, coat: '#1b2a44', apron: '#22262d', hair: '#1d1712', beard: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Siadaj, siadaj. Krzesło się nie obrazi.',
        'Boki krótko, góra na palcach. Standard w tym lokalu.',
        'Nie gadaj do lustra. Lustro nie odpowiada.',
      ],
      cut: ['Boki krótko, góra zostaje. Tak?', 'Spokojnie, ja to robię od lat.', 'Głowa prosto. Prosto.'],
    },
    {
      id: 'tom', name: 'TOM HORN', role: 'barber', x: 404, y: 464, r: 11, home: { x: 404, y: 464 },
      skin: 2, coat: '#243028', apron: '#1a2320', hair: '#7c756a', beard: true, glasses: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Klasyka. Nożyczki, brzytwa, gorący ręcznik.',
        'Ja tu nie robię fryzur. Ja tu robię porządek na głowie.',
        'Za moich czasów nie było fade. Było krótko i dobrze.',
      ],
      cut: ['Klasyka. Nożyczki i brzytwa.', 'U mnie nie ma pośpiechu. Jest precyzja.', 'Głowa nieruchomo, ja się ruszam.'],
    },
    {
      id: 'jamal', name: 'JAMAL', role: 'barber', x: 404, y: 322, r: 11, home: { x: 404, y: 322 },
      skin: 3, coat: '#111418', apron: '#171b20', hair: '#141210', beard: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Boki krótko, góra zostaje. Tak robimy i tak zostanie.',
        'Ja tu robię fade, nie filozofię.',
        'Głowa prosto. Prosto. Prosto.',
      ],
      cut: ['Fade na zero, góra na palcach.', 'Ja tu robię fade, nie filozofię.', 'Głowa prosto. Prosto. Prosto.'],
    },
    {
      id: 'andrzej', name: 'ANDRZEJ', role: 'angry', x: 1098, y: 266, r: 11, home: { x: 1098, y: 266 },
      skin: 0, coat: '#2f3a38', hair: '#a9a49a', glasses: true, apron: '#e8e4d8', bubble: null, face: Math.PI / 2, sit: null,
      wander: [{ x: 1074, y: 264 }, { x: 1150, y: 264 }, { x: 1150, y: 288 }, { x: 1074, y: 288 }],
      wi: 0, speed: 26,
      lines: [
        'Kto tu wchodzi bez pytania? Zaplecze to nie wybieg.',
        'Ja tu mam przerwę. Przerwa trwa od 2019 roku.',
        'Zamknij te drzwi. Nie, nie te. Wszystkie.',
        'Jak jeszcze raz ktoś wejdzie, to sam się ostrzygę na zero.',
      ],
    },
    {
      id: 'zenek', name: 'ZENEK', role: 'client', x: 614, y: 360, r: 10, home: { x: 614, y: 360 },
      skin: 2, coat: '#4a4230', hair: '#8a8378', bubble: null, face: 0, sit: null,
      lines: [
        'Proszę tak jak zawsze. Tak, wiem, że byłem w zeszłym tygodniu. Zawsze to samo, od 2019. Nikt nie pamięta co, ale działa.',
        'Jak się siada na fotelu, to trzeba od razu powiedzieć: „tak samo jak ostatnio”. Inaczej się nie da.',
        'Kiedyś spałem tu na kanapie. Było lepiej niż w domu, bo tu ktoś gada.',
      ],
    },
    {
      id: 'grazyna', name: 'GRAŻYNA', role: 'client', x: 1078, y: 582, r: 10, home: { x: 1078, y: 582 },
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
      wander: [{ x: 600, y: 330 }, { x: 780, y: 350 }, { x: 780, y: 620 }, { x: 590, y: 600 }],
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
      wander: [{ x: 580, y: 260 }, { x: 790, y: 280 }, { x: 780, y: 630 }, { x: 580, y: 630 }],
      wi: 0, speed: 132, lines: [
        'Mamo, a długo jeszcze? Mamo. Mamo. Mamo.',
        'A mogę się pobawić maszynką? Tylko jedną. Tą najgłośniejszą.',
        'Mam tablet. Mam 4%. Mamo, mam 4%.',
      ],
    },
    {
      id: 'pies', name: 'PIES', role: 'client', x: 784, y: 648, r: 9, home: { x: 784, y: 648 },
      skin: 1, coat: '#4a3a28', hair: '#2a2018', bubble: null, face: 0, sit: null, dog: true,
      lines: [
        'Pies nie gryzie. No dobrze, gryzie, ale tylko jak ktoś się boi.',
        'On czeka na swoją kolej. Ma lepszą cierpliwość niż ja.',
      ],
    },
    {
      id: 'kapelusz', name: 'KAPELUSZ', role: 'client', x: 452, y: 648, r: 10, home: { x: 452, y: 648 },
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
  let angryDrain = 0;
  let hudBarH = 72;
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
    // lada recepcyjna z terminalem
    if (dist(p.x, p.y, 686, 268) < 64) cands.push({ kind: 'desk', x: 686, y: 268, label: S.step === 'pay' ? 'ZAPŁAĆ 60 ZŁ' : S.step === 'street' ? 'ODBIERZ NUMEREK' : 'TERMINAL' });
    // siedziska
    if (dist(p.x, p.y, 572, 420) < 56) cands.push({ kind: 'bench', x: 572, y: 420, label: 'USIĄDŹ' });
    if (dist(p.x, p.y, 1080, 600) < 58) cands.push({ kind: 'sofa', x: 1080, y: 600, label: 'USIĄDŹ' });
    // fotele
    for (const f of FURN) if (f.t === 'chair') {
      const sx = f.x + f.w + 22, sy = f.y + f.h / 2 + 14;
      if (dist(p.x, p.y, sx, sy) < 48) cands.push({ kind: 'chair', chair: f, x: sx, y: sy, label: 'SIADAJ NA FOTEL' });
    }
    // drzwi wyjściowe
    if (dist(p.x, p.y, 680, 712) < 56) cands.push({ kind: 'door', x: 680, y: 712, label: 'WYJDŹ' });
    // klienci i przechodnie (barberzy nie są celem rozmowy)
    for (const n of npcs) {
      if (n.role === 'walker' || n.role === 'barber') continue;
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
        setMission('Przeczekaj na kanapie — barber zawoła „siódemka”');
        ticker('<b>NUMEREK 7:</b> Terminal wypruł bilecik. Proszę czekać, ale nie za długo.');
        updateHUD();
      } else if (S.step === 'pay') {
        S.cash -= 60;
        S.step = 'leave';
        sfx('good');
        toast('ZAPŁACONE', 'good');
        ticker('<b>KASA:</b> 60 zł przyjęte. Bez paragonu, ale z klasą.');
        setMission('Wyjdź z lokalu — drzwi na dole recepcji');
        updateHUD();
      } else if (S.step === 'wait' || S.step === 'called') {
        toast('NUMEREK 7');
        ticker('<b>NUMEREK 7:</b> Bilet już pan ma. Terminal nie ma nic więcej do dodania.');
      } else if (S.step === 'chair') {
        toast('JUŻ SIEDZISZ');
      } else if (S.step === 'leave') {
        ticker('<b>KASA:</b> Do widzenia. Proszę wracać za dwa tygodnie, matematyka nie kłamie.');
      }
      return;
    }
    if (zone.kind === 'bench' || zone.kind === 'sofa') {
      if (S.step === 'wait' || S.step === 'called') {
        if (S.seated) { S.seated = false; toast('WSTAŁEŚ'); }
        else { S.seated = true; toast('SIEDZISZ', 'good'); sfx('bell'); }
      } else if (S.step === 'street') {
        toast('NAJPIERW NUMEREK');
        ticker('<b>NUMEREK 7:</b> Kanapa bez numerka to tylko mebel. Terminal jest na ladzie.');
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
        say('artur', 'Ten fotel jest zajęty. Numer był siódemka, a pan stoi przy innym.');
      } else if (S.step === 'wait') {
        toast('NAJPIERW ZAWOŁAJĄ');
        say('artur', 'Spokojnie. Najpierw numer, potem fotel. Taka kolejność.');
      } else if (S.step === 'chair') {
        toast('JUŻ SIEDZISZ');
      } else {
        ticker('<b>ANDRZEJ:</b> Ten fotel jest gościnny. Gość się pyta, nie siada.');
      }
      return;
    }
    if (zone.kind === 'door') {
      if (S.step === 'leave') { endGame('win'); }
      else if (S.step === 'street') { ticker('<b>NUMEREK 7:</b> Proszę wejść. Numerki są w środku, na ladzie.'); }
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
    const st = STATIONS[chair.id] || {};
    const barber = st.barber || 'jamal';
    const bn = npcs.find((n) => n.id === barber);
    // barber podchodzi do fotela i staje z boku
    if (bn) {
      bn.x = chair.x + chair.w + 22;
      bn.y = chair.y + chair.h / 2 + 40;
      bn.face = -Math.PI / 2;
    }
    minigame = {
      barber, round: 0, total: 3, pos: 0, dir: 1, speed: 0.85,
      zone: 0.5, half: 0.11, results: [], line: pick((bn && bn.cut) || ['Boki krótko.']), done: false, wait: 0,
    };
    placeZone();
    $('minigame').hidden = false;
    $('mgName').textContent = bn ? bn.name : 'BARBER';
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

    // kadr i granice świata
    const halfH2 = viewH / (2 * cam.zoom), halfW2 = viewW / (2 * cam.zoom);
    const maxX = Math.min(W - 24, cam.x + halfW2 - 18);
    const maxY = Math.min(H - 24, cam.y + halfH2 - 18);
    player.x = clamp(player.x, Math.max(24, cam.x - halfW2 + 18), Math.max(24, maxX));
    player.y = clamp(player.y, Math.max(24, cam.y - halfH2 + 18), Math.max(24, maxY));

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

    // Andrzej na zapleczu: nie lubi gości
    const andrzej = npcs.find((n) => n.id === 'andrzej');
    if (andrzej && S.step !== 'chair') {
      const inSoc = player.x > 1022 && player.x < 1184 && player.y > 76 && player.y < 300;
      if (inSoc) {
        angryDrain += dt;
        if (angryDrain > 1.0) {
          angryDrain = 0;
          S.patience = clamp(S.patience - 6, 0, 100);
          updateHUD();
          shake = Math.min(10, shake + 5);
          andrzej.bubble = { text: pick(andrzej.lines), t: 3 };
          ticker(`<b>ANDRZEJ:</b> ${pick(andrzej.lines)}`);
          if (S.patience <= 0) return endGame('out');
        }
      } else angryDrain = 0;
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
        activeChair = pick(['A1', 'A2', 'A3']);
        const st = STATIONS[activeChair];
        const barber = st.barber;
        const gdzie = activeChair === 'A1' ? 'przy myjni' : activeChair === 'A2' ? 'środkowy' : 'przy drzwiach';
        sfx('bell');
        toast('SIÓDEMKA!', 'gold');
        say(barber, `Siódemka! Do mnie, fotel ${gdzie}.`);
        setMission(`Idź do fotela ${activeChair} (${gdzie}) — lewa sala`);
        if (S.patience <= 0) endGame('out');
      } else if (callTimer > limit - 4) {
        if (!S.warned) { S.warned = true; ticker('<b>ARTUR:</b> Siódemka, przygotuj się. Zaraz ktoś krzyknie.'); }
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
    const hb = document.querySelector('.hud-bar');
    hudBarH = hb ? Math.max(54, viewH - hb.getBoundingClientRect().top) : 72;
  }

  function camTarget() {
    const pad = 24;
    const bar = hudBarH + 8;
    const fit = Math.min((viewW - pad * 2) / BUILD.w, (viewH - bar - pad) / BUILD.h);
    const wide = fit >= 0.5;
    const zoom = wide
      ? clamp(fit, 0.5, 1.7)
      : clamp(Math.min(viewW / 620, viewH / 660), 0.55, 1.25);
    return { zoom, wide, bar };
  }

  function updateCamera(dt) {
    if (cam.forced) return;
    const { zoom, wide, bar } = camTarget();
    cam.zoom = lerp(cam.zoom, zoom, 1 - Math.pow(0.001, dt));
    const halfW = viewW / (2 * cam.zoom), halfH = viewH / (2 * cam.zoom);
    let tx, ty;
    if (wide) {
      // cały lokal w kadrze, wyśrodkowany nad paskiem HUD
      tx = BUILD.x + BUILD.w / 2;
      ty = BUILD.y + BUILD.h / 2 + (bar / 2) / cam.zoom;
    } else {
      tx = clamp(player.x, halfW, W - halfW);
      ty = clamp(player.y - 20, halfH, H - halfH);
    }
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
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (floor === 'check') {
      // czarno-kremowa szachownica recepcji
      const t = 46;
      ctx.fillStyle = '#12151a'; ctx.fillRect(x, y, w, h);
      for (let ry = 0; ry * t < h; ry++) {
        for (let rx = 0; rx * t < w; rx++) {
          const light = (rx + ry) % 2;
          ctx.fillStyle = light ? '#e6dcc6' : '#191d24';
          ctx.fillRect(x + rx * t, y + ry * t, t, t);
          ctx.fillStyle = light ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.05)';
          ctx.fillRect(x + rx * t + 2, y + ry * t + 2, t - 4, 3);
          ctx.fillStyle = 'rgba(0,0,0,0.12)';
          ctx.fillRect(x + rx * t + 2, y + ry * t + t - 4, t - 4, 2);
        }
      }
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(8,12,18,0.5)');
      g.addColorStop(0.3, 'rgba(8,12,18,0.10)');
      g.addColorStop(1, 'rgba(8,12,18,0.4)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (floor === 'wood') {
      // ciemny dąb, deski biegnące wzdłuż sali
      ctx.fillStyle = '#3a291b'; ctx.fillRect(x, y, w, h);
      let row = 0;
      for (let py = y; py < y + h; py += 26, row++) {
        for (let px = x - (row % 3) * 42; px < x + w; px += 152) {
          const tone = ['#4a3724', '#3f2d1d', '#55402a', '#452f1f'][(row + Math.abs(px / 152 | 0)) % 4];
          ctx.fillStyle = tone; ctx.fillRect(px, py, 150, 24);
          ctx.strokeStyle = 'rgba(10,7,4,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(px + 0.5, py + 0.5, 150, 24);
          ctx.fillStyle = 'rgba(255,214,160,0.075)'; ctx.fillRect(px + 3, py + 3, 144, 2);
          ctx.fillStyle = 'rgba(255,214,160,0.02)'; ctx.fillRect(px + 8, py + 12, 120, 1);
        }
      }
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(0.5, 'rgba(0,0,0,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (floor === 'grey') {
      // szary mikrocement z fugami co 58 px
      ctx.fillStyle = '#4a4d52'; ctx.fillRect(x, y, w, h);
      for (let py = y; py < y + h; py += 58) {
        for (let px = x; px < x + w; px += 58) {
          ctx.fillStyle = (((px / 58) | 0) + ((py / 58) | 0)) % 2 ? '#4f5257' : '#474a4f';
          ctx.fillRect(px + 1, py + 1, 56, 56);
        }
      }
      ctx.strokeStyle = 'rgba(18,20,23,0.55)'; ctx.lineWidth = 1;
      for (let py = y; py < y + h; py += 58) { ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke(); }
      for (let px = x; px < x + w; px += 58) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke(); }
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(0.55, 'rgba(0,0,0,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.24)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else {
      // jasne płytki w toalecie i socjalu
      ctx.fillStyle = '#6a6d70'; ctx.fillRect(x, y, w, h);
      const t = 26;
      for (let py = y; py < y + h; py += t) {
        for (let px = x; px < x + w; px += t) {
          ctx.fillStyle = (((px / t) | 0) + ((py / t) | 0)) % 2 ? '#787c80' : '#6f7377';
          ctx.fillRect(px + 1, py + 1, t - 2, t - 2);
        }
      }
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0.12)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  function lightPool(x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(255,214,150,${a})`);
    g.addColorStop(0.55, `rgba(255,200,130,${a * 0.35})`);
    g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  function roomShadow(r) {
    const d = 30;
    let g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + d);
    g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, d);
    g = ctx.createLinearGradient(r.x, r.y, r.x + d, r.y);
    g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, d, r.h);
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
    ctx.save();
    ctx.beginPath(); ctx.rect(w.x, w.y, w.w, w.h); ctx.clip();
    // czarna cegła z jasną fugą
    const bh = 7, bw = 20;
    ctx.fillStyle = 'rgba(198,190,174,0.20)';
    ctx.fillRect(w.x, w.y, w.w, w.h);
    for (let r = 0; r * bh < w.h + bh; r++) {
      const off = (r % 2) * (bw / 2);
      for (let c = -1; c * bw < w.w + bw; c++) {
        const t = (r * 13 + c * 7) % 7;
        ctx.fillStyle = t === 0 ? '#1b1d21' : t < 3 ? '#131518' : '#0c0e11';
        ctx.fillRect(w.x + c * bw + off + 1, w.y + r * bh + 1, bw - 2, bh - 2);
        ctx.fillStyle = 'rgba(255,255,255,0.035)';
        ctx.fillRect(w.x + c * bw + off + 1, w.y + r * bh + 1, bw - 2, 1);
      }
    }
    // cień w głąb ściany
    if (w.w > w.h) {
      const g = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      g.addColorStop(0, 'rgba(0,0,0,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    } else {
      const g = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y);
      g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    ctx.restore();
    // mosiężny profil
    ctx.fillStyle = 'rgba(217,173,74,0.5)';
    if (w.w > w.h) ctx.fillRect(w.x, w.y + w.h - 2, w.w, 2);
    else ctx.fillRect(w.x + w.w - 2, w.y, 2, w.h);
  }

  function drawWorld() {
    // ---------- ulica ----------
    ctx.fillStyle = '#23262c'; ctx.fillRect(0, 712, W, H - 712);
    // chodnik przed lokalem
    ctx.fillStyle = '#3c4046'; ctx.fillRect(0, 716, W, 112);
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 716); ctx.lineTo(x, 828); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, 772); ctx.lineTo(W, 772); ctx.stroke();
    // jezdnia
    ctx.fillStyle = '#2b2e34'; ctx.fillRect(0, 828, W, 148);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.018)';
      ctx.fillRect((i * 97) % W, 830 + ((i * 53) % 142), 3, 3);
    }
    ctx.fillStyle = '#666b74'; ctx.fillRect(0, 824, W, 5); ctx.fillRect(0, 974, W, 5);
    ctx.fillStyle = 'rgba(232,222,196,0.6)';
    for (let x = 30; x < W; x += 96) ctx.fillRect(x, 900, 48, 5);
    for (let i = 0; i < 6; i++) ctx.fillRect(772 + i * 26, 832, 15, 138);
    // chodnik naprzeciw i kamienice
    ctx.fillStyle = '#41454c'; ctx.fillRect(0, 978, W, H - 978);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 978); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.fillStyle = '#191d24'; ctx.fillRect(0, 1010, W, 50);
    for (let x = 26; x < W; x += 118) {
      ctx.fillStyle = 'rgba(240,200,120,0.16)'; ctx.fillRect(x, 1018, 56, 32);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x + 6, 1022, 44, 24);
    }

    // ---------- budynek ----------
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(BUILD.x - 8, BUILD.y - 6, BUILD.w + 16, BUILD.h + 30);
    Object.values(ROOMS).forEach(floorPattern);

    // znak wodny logo na posadzce recepcji
    ctx.save(); ctx.globalAlpha = 0.10; drawImg('mark', 646, 452, 118, 117); ctx.restore();

    // ciepłe światło punktowe nad stanowiskami
    for (const [lx, ly] of [[340, 285], [340, 427], [340, 569], [404, 120], [676, 206], [900, 466], [1080, 640], [960, 200], [1100, 190]]) {
      lightPool(lx, ly, 96, 0.10);
    }
    for (const r of Object.values(ROOMS)) roomShadow(r);

    for (const w of WALLS) drawWall(w);

    // przejścia i drzwi
    for (const d of DOORS) {
      ctx.fillStyle = 'rgba(24,20,16,0.95)'; ctx.fillRect(d.x, d.y, d.w, d.h);
      if (d.main) {
        ctx.fillStyle = 'rgba(150,190,215,0.22)'; ctx.fillRect(d.x + 4, d.y + 3, d.w - 8, d.h - 6);
        ctx.fillStyle = 'rgba(217,173,74,0.9)'; ctx.fillRect(d.x + d.w / 2 - 1, d.y + 4, 3, d.h - 8);
      } else {
        ctx.fillStyle = 'rgba(217,173,74,0.18)'; ctx.fillRect(d.x, d.y, d.w, d.h);
      }
    }

    drawShopfront();
    for (const f of FURN) drawFurn(f);
    drawSign();
  }

  function drawShopfront() {
    // witryny w elewacji z mosiężnymi ramami i odbiciem
    for (const [wx, wy, ww, wh] of [[286, 704, 190, 16], [800, 704, 200, 16]]) {
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, 'rgba(170,215,240,0.55)');
      g.addColorStop(0.45, 'rgba(96,146,180,0.34)');
      g.addColorStop(1, 'rgba(24,40,58,0.75)');
      ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
      // ciepłe światło z wnętrza
      ctx.fillStyle = 'rgba(255,206,140,0.20)';
      ctx.fillRect(wx + 6, wy + wh - 5, ww - 12, 4);
      ctx.strokeStyle = 'rgba(217,173,74,0.65)'; ctx.lineWidth = 2;
      ctx.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.moveTo(wx + 12, wy + wh); ctx.lineTo(wx + 44, wy); ctx.lineTo(wx + 66, wy); ctx.lineTo(wx + 34, wy + wh); ctx.fill();
      // słupek
      ctx.fillStyle = 'rgba(10,14,20,0.9)';
      ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    }
  }

  function drawSign() {
    // daszek nad wejściem z logo lokalu
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    roundRect(594, 722, 172, 32, 3); ctx.fill();
    const g = ctx.createLinearGradient(0, 718, 0, 750);
    g.addColorStop(0, '#1c4032'); g.addColorStop(0.55, '#12291f'); g.addColorStop(1, '#0a1811');
    ctx.fillStyle = g; roundRect(596, 718, 168, 30, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(217,173,74,0.85)'; ctx.lineWidth = 1.6;
    roundRect(597.5, 719.5, 165, 27, 2); ctx.stroke();
    if (!drawImg('mark', 604, 722, 22, 22)) {
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(615, 733, 8, 0, 7); ctx.fill();
    }
    ctx.fillStyle = C.trim; ctx.font = '700 11px Archivo, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('SHAMROCK BARBER SHOP', 632, 734);
    ctx.fillStyle = 'rgba(255,214,150,0.10)';
    ctx.fillRect(600, 746, 160, 4);
    ctx.restore();
  }

  function drawFurn(f) {
    const { x, y, w, h } = f;
    const cx = x + w / 2, cy = y + h / 2;
    switch (f.t) {
      case 'mirror': {
        // mosiężna rama, tafla z odbiciem i rząd żarówek
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 4, y - 4, w + 10, h + 8);
        ctx.fillStyle = '#0a0b0d'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        ctx.strokeStyle = 'rgba(217,173,74,0.6)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
        const g = ctx.createLinearGradient(x, y, x + w + 6, y + h);
        g.addColorStop(0, '#adc0d2'); g.addColorStop(0.35, '#7d94a9');
        g.addColorStop(0.62, '#cbdeec'); g.addColorStop(1, '#5f768c');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,238,198,0.22)';
        ctx.beginPath(); ctx.moveTo(x, y + h * 0.18); ctx.lineTo(x + w, y + h * 0.04); ctx.lineTo(x + w, y + h * 0.28); ctx.fill();
        // żarówki
        for (let i = 10; i < h - 6; i += 20) {
          ctx.fillStyle = 'rgba(255,226,160,0.14)';
          ctx.beginPath(); ctx.arc(x + w + 6, y + i, 8, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,236,190,0.95)';
          ctx.beginPath(); ctx.arc(x + w + 6, y + i, 2, 0, 7); ctx.fill();
        }
        // półka pod lustrem
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + w, y + h - 20, 20, 6);
        ctx.fillStyle = '#2a1f16'; ctx.fillRect(x + w, y + h - 22, 20, 5);
        ctx.fillStyle = 'rgba(217,173,74,0.5)'; ctx.fillRect(x + w, y + h - 17, 20, 1);
        break;
      }
      case 'washbar': {
        // miętowa szafa z umywalkami, blat z konglomeratu
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 3, y - 3, w + 8, h + 8);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#b6e0cf'); g.addColorStop(0.5, '#8cc7b2'); g.addColorStop(1, '#5c9884');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        for (let i = 0; i < 4; i++) {
          const dx = x + 8 + i * ((w - 16) / 4);
          ctx.strokeStyle = 'rgba(20,44,38,0.5)'; ctx.lineWidth = 1.5;
          ctx.strokeRect(dx, y + 18, (w - 16) / 4 - 10, h - 26);
          ctx.fillStyle = 'rgba(217,173,74,0.85)'; ctx.fillRect(dx + 4, y + 24, 14, 2);
        }
        ctx.fillStyle = '#e3e9e3'; ctx.fillRect(x, y, w, 13);
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x, y, w, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + 11, w, 2);
        break;
      }
      case 'basin': {
        // ceramiczna umywalka w blacie
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(x, y, w, h, 9); ctx.fill();
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#fbfdfb'); g.addColorStop(1, '#c8d3cd');
        ctx.fillStyle = g; roundRect(x + 2, y + 2, w - 4, h - 4, 8); ctx.fill();
        ctx.fillStyle = 'rgba(120,150,140,0.35)'; roundRect(x + 9, y + 7, w - 18, h - 14, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; roundRect(x + 11, y + 9, w - 22, 3, 2); ctx.fill();
        // bateria
        ctx.fillStyle = '#b9c4cf'; ctx.beginPath(); ctx.arc(cx, y + 4, 3.2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx - 1, y + 3, 1.2, 0, 7); ctx.fill();
        break;
      }
      case 'chair': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.beginPath(); ctx.ellipse(cx + 3, cy + 9, w * 0.52, h * 0.44, 0, 0, 7); ctx.fill();
        // gwiazda podstawy
        ctx.strokeStyle = '#8f9aa6'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.45;
          ctx.beginPath(); ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * w * 0.4, cy + Math.sin(a) * h * 0.4); ctx.stroke();
        }
        // siedzisko i oparcie
        ctx.fillStyle = '#0d0f13'; roundRect(x + 6, y + 12, w - 16, h - 26, 13); ctx.fill();
        ctx.fillStyle = '#1e222a'; roundRect(x + 11, y + 16, w - 26, h - 34, 11); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; roundRect(x + 14, y + 19, w - 32, 8, 5); ctx.fill();
        ctx.fillStyle = '#0b0d10'; roundRect(x + w - 25, y + 3, 23, h - 14, 9); ctx.fill();
        ctx.fillStyle = '#282c34'; roundRect(x + w - 22, y + 7, 17, h - 22, 7); ctx.fill();
        // chromowane ramiona
        ctx.fillStyle = '#c7d1dc';
        ctx.fillRect(x + 6, y + 7, w - 30, 3);
        ctx.fillRect(x + 6, y + h - 9, w - 30, 3);
        // zagłówek
        ctx.fillStyle = '#12151a'; roundRect(cx - 10, y - 3, 20, 13, 5); ctx.fill();
        // biała peleryna na oparciu
        ctx.fillStyle = 'rgba(238,236,228,0.13)'; roundRect(x + w - 27, y + 12, 24, h - 28, 6); ctx.fill();
        break;
      }
      case 'trolley': {
        // metalowy wózek z narzędziami
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 1, y + 2, w + 1, h + 1);
        ctx.fillStyle = '#2b3038'; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.fillStyle = '#414852'; roundRect(x + 2, y + 2, w - 4, h - 10, 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, w - 6, 2);
        ctx.fillStyle = C.gold;
        ctx.fillRect(x + 4, y + 5, 4, 8);
        ctx.fillStyle = '#d8dee6';
        ctx.fillRect(x + 11, y + 4, 3, 11);
        ctx.fillRect(x + 17, y + 7, 4, 8);
        break;
      }
      case 'shelf': {
        // ciemne drewno, mosiężne narożniki, butelki
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 1, y - 1, w + 3, h + 3);
        ctx.fillStyle = '#221a13'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(217,173,74,0.35)'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
        const bottles = ['#d9ad4a', '#8cc7b2', '#e6e1d5', '#b5563f', '#5f7f9c'];
        for (let i = 0; i < Math.floor(h / 20); i++) {
          ctx.fillStyle = bottles[i % bottles.length];
          ctx.fillRect(x + 5, y + 7 + i * 20, w - 10, 9);
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.fillRect(x + 6, y + 7 + i * 20, w - 12, 2);
        }
        break;
      }
      case 'hook': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = C.gold; ctx.fillRect(x + 2, y, w - 4, 3);
        ctx.fillStyle = 'rgba(230,236,244,0.55)';
        ctx.beginPath(); ctx.arc(x + w / 2, y + 9, 6, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(230,236,244,0.3)';
        ctx.fillRect(x + 2, y + 12, w - 4, h - 14);
        break;
      }
      case 'wallamp': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,214,150,0.18)';
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,232,180,0.95)';
        ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(217,173,74,0.8)';
        ctx.fillRect(x, y - 1, w, 2);
        break;
      }
      case 'mat': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#1b1f24'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.4)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
        ctx.save(); ctx.globalAlpha = 0.16; drawImg('mark', cx - 18, cy - 18, 36, 36); ctx.restore();
        break;
      }
      case 'desk': {
        // orzechowa lada z mosiężną krawędzią i logo
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 3, y + 4, w + 8, h + 4);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#4a3322'); g.addColorStop(0.5, '#3a2718'); g.addColorStop(1, '#241810');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,214,160,0.06)';
        for (let i = 0; i < w; i += 22) ctx.fillRect(x + i, y, 1, h);
        ctx.fillStyle = 'rgba(217,173,74,0.55)'; ctx.fillRect(x, y, w, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y + h - 6, w, 6);
        ctx.save(); ctx.globalAlpha = 0.5; drawImg('white', x + w / 2 - 46, y + h - 20, 92, 18); ctx.restore();
        break;
      }
      case 'monitor': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y + 2, w, h + 2);
        ctx.fillStyle = '#0a0d12'; roundRect(x, y, w, h - 4, 3); ctx.fill();
        ctx.fillStyle = 'rgba(56,224,138,0.5)'; ctx.fillRect(x + 3, y + 3, w - 6, h - 10);
        ctx.fillStyle = 'rgba(10,16,14,0.7)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 6, y + 6 + i * 5, w - 12 - i * 6, 2);
        ctx.fillStyle = '#2b3038'; ctx.fillRect(cx - 5, y + h - 4, 10, 4);
        break;
      }
      case 'pos': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y + 2, w, h + 2);
        ctx.fillStyle = '#1b2027'; roundRect(x, y, w, h, 4); ctx.fill();
        ctx.fillStyle = 'rgba(140,199,178,0.55)'; ctx.fillRect(x + 3, y + 3, w - 6, h - 14);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 5, y + 5 + i * 4, w - 10, 2);
        ctx.fillStyle = '#2b3038'; ctx.fillRect(x + 4, y + h - 6, w - 8, 5);
        break;
      }
      case 'bell': {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(cx, cy + 3, 7, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 9);
        g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#b3822a');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, 6, Math.PI, 0); ctx.fill();
        ctx.fillRect(x + 2, cy, w - 4, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx - 2, cy - 3, 1.6, 0, 7); ctx.fill();
        break;
      }
      case 'neon': {
        // podświetlany szyld z logo
        ctx.fillStyle = 'rgba(56,224,138,0.12)'; roundRect(x - 8, y - 6, w + 16, h + 12, 4); ctx.fill();
        ctx.fillStyle = '#0a1410'; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.strokeStyle = 'rgba(56,224,138,0.75)'; ctx.lineWidth = 1.5; roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 3); ctx.stroke();
        if (!drawImg('green', x + 6, y + 4, h * 1.05, h - 8)) {
          ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 16, cy, 6, 0, 7); ctx.fill();
        }
        ctx.fillStyle = 'rgba(170,255,214,0.95)'; ctx.font = '700 11px Archivo, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('SHAMROCK', x + h * 1.15 + 2, cy + 1);
        break;
      }
      case 'poster': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#12161c'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        ctx.save(); ctx.globalAlpha = 0.5;
        if (w > h) drawImg('green', x + 4, y + h / 2 - (w - 8) * 0.26, w - 8, (w - 8) * 0.52);
        else drawImg('mark', cx - 7, y + 4, 14, 14);
        ctx.restore();
        ctx.fillStyle = 'rgba(240,231,211,0.4)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + 4, y + h - 8 - i * 4, w - 8 - i * 3, 1);
        break;
      }
      case 'bench': {
        const horizontal = w > h;
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 1, y + 2, w + 2, h + 2);
        ctx.fillStyle = '#0e1014'; roundRect(x, y, w, h, 5); ctx.fill();
        ctx.fillStyle = '#1c1f26'; roundRect(x + 3, y + 3, w - 6, h - 6, 4); ctx.fill();
        // przeszycia kapitonowe
        ctx.strokeStyle = 'rgba(217,173,74,0.35)'; ctx.lineWidth = 1;
        if (horizontal) {
          for (let i = 10; i < w - 6; i += 22) { ctx.beginPath(); ctx.moveTo(x + i, y + 4); ctx.lineTo(x + i, y + h - 4); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(x + 3, cy); ctx.lineTo(x + w - 3, cy); ctx.stroke();
        } else {
          for (let i = 10; i < h - 6; i += 22) { ctx.beginPath(); ctx.moveTo(x + 4, y + i); ctx.lineTo(x + w - 4, y + i); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx, y + 3); ctx.lineTo(cx, y + h - 3); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; roundRect(x + 5, y + 5, w - 10, 5, 3); ctx.fill();
        break;
      }
      case 'sofa': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 1, y + 4, w + 2, h + 2);
        ctx.fillStyle = '#0d0f13'; roundRect(x, y, w, h, 9); ctx.fill();
        // oparcie przy ścianie (góra)
        ctx.fillStyle = '#191c22'; roundRect(x + 2, y + 2, w - 4, 20, 7); ctx.fill();
        // siedziska
        for (let i = 0; i < 3; i++) {
          const sw = (w - 10) / 3;
          ctx.fillStyle = i % 2 ? '#1d2027' : '#22262e';
          roundRect(x + 4 + i * sw, y + 22, sw - 2, h - 28, 6); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.05)'; roundRect(x + 8 + i * sw, y + 26, sw - 12, 7, 4); ctx.fill();
        }
        // podłokietniki
        ctx.fillStyle = '#101318';
        roundRect(x - 1, y + 14, 8, h - 18, 4); ctx.fill();
        roundRect(x + w - 7, y + 14, 8, h - 18, 4); ctx.fill();
        // złota lamówka
        ctx.strokeStyle = 'rgba(217,173,74,0.4)'; ctx.lineWidth = 1.5;
        roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 9); ctx.stroke();
        // poduszka
        ctx.fillStyle = 'rgba(56,120,92,0.55)'; roundRect(x + w - 40, y + 26, 30, 22, 5); ctx.fill();
        break;
      }
      case 'rug': {
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2b2f36'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(217,173,74,0.45)'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
        ctx.strokeStyle = 'rgba(217,173,74,0.18)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
        break;
      }
      case 'tv': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#0a0c10'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(90,150,190,0.45)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.beginPath(); ctx.moveTo(x + 6, y + h - 3); ctx.lineTo(x + 24, y + 2); ctx.lineTo(x + 34, y + 2); ctx.lineTo(x + 16, y + h - 3); ctx.fill();
        break;
      }
      case 'plant': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 4, w * 0.45, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b2f36'; ctx.beginPath(); ctx.arc(cx, cy, w * 0.34, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(217,173,74,0.4)'; ctx.beginPath(); ctx.arc(cx, cy, w * 0.34, 0, 7); ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + 0.7, r = w * (0.3 + (i % 3) * 0.12);
          ctx.fillStyle = i % 2 ? '#2f7a55' : '#3d9b6b';
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, 5, 3.2, a, 0, 7); ctx.fill();
        }
        break;
      }
      case 'rack': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2a1f16'; ctx.fillRect(x + 2, y, w - 4, h);
        ctx.fillStyle = 'rgba(217,173,74,0.5)'; ctx.fillRect(x + 2, y, w - 4, 2);
        const coats = ['#243b57', '#3a2a44', '#3f5136'];
        for (let i = 0; i < Math.floor(h / 30); i++) {
          ctx.fillStyle = coats[i % coats.length];
          roundRect(x - 1, y + 8 + i * 30, w + 2, 22, 3); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y + 12 + i * 30, w - 2, 3);
        }
        break;
      }
      case 'stairs': {
        // schody na piętro: czarne stopnie z mosiężną krawędzią
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
        const steps = 6;
        for (let i = 0; i < steps; i++) {
          const sy = y + (i * h) / steps, sh = h / steps;
          ctx.fillStyle = i % 2 ? '#1a1e24' : '#15181d';
          ctx.fillRect(x, sy, w, sh);
          ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, sy, w, 1);
          ctx.fillStyle = 'rgba(217,173,74,0.65)'; ctx.fillRect(x, sy + sh - 1.5, w, 1.5);
        }
        // balustrada szklana
        ctx.fillStyle = 'rgba(170,205,230,0.12)'; ctx.fillRect(x + w - 5, y, 5, h);
        ctx.fillStyle = 'rgba(217,173,74,0.85)'; ctx.fillRect(x + w - 2, y, 2, h);
        // strzałka
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.beginPath(); ctx.moveTo(cx, y + 12); ctx.lineTo(cx - 12, y + 34); ctx.lineTo(cx + 12, y + 34); ctx.fill();
        break;
      }
      case 'toilet': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        // spłuczka przy ścianie
        ctx.fillStyle = '#dfe6e6'; roundRect(x + 2, y, w - 4, 18, 3); ctx.fill();
        ctx.fillStyle = '#b9c4c4'; ctx.fillRect(x + 8, y + 4, w - 16, 3);
        // miska
        const g = ctx.createLinearGradient(x, y + 18, x, y + h);
        g.addColorStop(0, '#f6faf9'); g.addColorStop(1, '#c3cecd');
        ctx.fillStyle = g; roundRect(x + 6, y + 18, w - 12, h - 20, 10); ctx.fill();
        ctx.fillStyle = 'rgba(140,165,165,0.5)'; roundRect(x + 11, y + 26, w - 22, h - 34, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; roundRect(x + 8, y + 20, w - 16, 3, 2); ctx.fill();
        break;
      }
      case 'sink': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#f2f7f6'; roundRect(x, y + 4, w, h - 4, 6); ctx.fill();
        ctx.fillStyle = 'rgba(140,165,165,0.45)'; roundRect(x + 6, y + 9, w - 12, h - 14, 4); ctx.fill();
        ctx.fillStyle = '#b9c4cf'; ctx.fillRect(cx - 2, y, 4, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(cx - 8, y + 2, 16, 2);
        break;
      }
      case 'lockers': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w, h + 2);
        const n = 3;
        for (let i = 0; i < n; i++) {
          const lw = w / n;
          ctx.fillStyle = i % 2 ? '#3a4048' : '#434a53';
          ctx.fillRect(x + i * lw, y, lw - 2, h);
          ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + i * lw, y, lw - 2, 2);
          ctx.fillStyle = 'rgba(20,24,28,0.6)';
          for (let v = 0; v < 3; v++) ctx.fillRect(x + i * lw + 5, y + 6 + v * 5, lw - 12, 2);
          ctx.fillStyle = C.gold; ctx.fillRect(x + i * lw + lw - 9, y + h / 2 - 3, 3, 7);
        }
        break;
      }
      case 'fridge': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w + 2, h + 2);
        const g = ctx.createLinearGradient(x, y, x + w, y);
        g.addColorStop(0, '#cfd6da'); g.addColorStop(0.5, '#eef2f4'); g.addColorStop(1, '#b9c2c8');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + h * 0.42, w, 2);
        ctx.fillStyle = '#8e979e'; ctx.fillRect(x + w - 8, y + 6, 3, 12);
        ctx.fillStyle = '#8e979e'; ctx.fillRect(x + w - 8, y + h * 0.42 + 6, 3, 12);
        break;
      }
      case 'table': {
        if (w <= 30) {
          // stołek
          ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx, cy + 2, w / 2, 0, 7); ctx.fill();
          ctx.fillStyle = '#2a1f16'; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(217,173,74,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 7); ctx.stroke();
          break;
        }
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 4, w, h);
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#4a3322'); g.addColorStop(0.5, '#3b2819'); g.addColorStop(1, '#2a1c11');
        ctx.fillStyle = g; roundRect(x, y, w, h, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.06)';
        for (let i = 10; i < w - 8; i += 20) ctx.fillRect(x + i, y + 4, 1, h - 8);
        ctx.strokeStyle = 'rgba(217,173,74,0.35)'; ctx.lineWidth = 1; roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 4); ctx.stroke();
        // kubki
        ctx.fillStyle = 'rgba(240,238,232,0.75)';
        ctx.beginPath(); ctx.arc(x + 20, y + 18, 5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(90,70,50,0.8)';
        ctx.beginPath(); ctx.arc(x + 20, y + 18, 3.4, 0, 7); ctx.fill();
        break;
      }
      case 'kettle': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx, cy + 2, w / 2, 0, 7); ctx.fill();
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, '#dfe6ea'); g.addColorStop(0.5, '#9aa6ae'); g.addColorStop(1, '#c9d4da');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(30,36,42,0.7)'; ctx.fillRect(cx - 5, cy - 2, 10, 4);
        ctx.fillStyle = 'rgba(56,224,138,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, 7); ctx.fill();
        break;
      }
      case 'lamp': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 4, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,150,0.16)';
        ctx.beginPath(); ctx.arc(cx, cy, 40, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b3038'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,190,0.95)'; ctx.beginPath(); ctx.arc(cx, cy, w / 3, 0, 7); ctx.fill();
        break;
      }
      case 'bin': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 3, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#2b3038'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(10,12,16,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, w / 4, 0, 7); ctx.fill();
        break;
      }
      case 'hydrant': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(cx + 2, cy + 3, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#b53b30'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(cx - 2, cy - 2, w / 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#8f2c24'; ctx.fillRect(cx - 2, y - 2, 4, h + 4);
        break;
      }
      case 'car': {
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(x + 2, y + 6, w, h, 14); ctx.fill();
        const body = ['#8f2c24', '#2c4a6e', '#2f4a3a', '#4a3f52'][(Math.abs(x) / 2 | 0) % 4];
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, body); g.addColorStop(0.5, body); g.addColorStop(1, 'rgba(0,0,0,0.35)');
        ctx.fillStyle = g; roundRect(x, y, w, h - 4, 14); ctx.fill();
        // dach i szyby
        ctx.fillStyle = 'rgba(150,190,215,0.45)'; roundRect(x + w * 0.28, y + 8, w * 0.44, h - 20, 7); ctx.fill();
        ctx.fillStyle = 'rgba(20,28,36,0.9)';
        ctx.fillRect(x + w * 0.5 - 1.5, y + 8, 3, h - 20);
        // światła
        ctx.fillStyle = 'rgba(255,235,180,0.9)';
        roundRect(x + 2, y + 6, 12, 8, 3); ctx.fill();
        roundRect(x + w - 14, y + 6, 12, 8, 3); ctx.fill();
        ctx.fillStyle = 'rgba(220,80,60,0.9)';
        roundRect(x + 2, y + h - 18, 12, 8, 3); ctx.fill();
        roundRect(x + w - 14, y + h - 18, 12, 8, 3); ctx.fill();
        // koła
        ctx.fillStyle = '#0d1014';
        roundRect(x + w * 0.18, y - 3, 26, 7, 3); ctx.fill();
        roundRect(x + w * 0.68, y - 3, 26, 7, 3); ctx.fill();
        roundRect(x + w * 0.18, y + h - 8, 26, 7, 3); ctx.fill();
        roundRect(x + w * 0.68, y + h - 8, 26, 7, 3); ctx.fill();
        break;
      }
      default:
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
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
      roundRect(-5.4 * s, -5 * s, 10.8 * s, 11.4 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      roundRect(-4.6 * s, -4.4 * s, 9.2 * s, 4 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(-0.9 * s, -5 * s, 1.8 * s, 11.4 * s);
      // szelki
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(-3.4 * s, -6.4 * s, 1.2 * s, 2.2 * s);
      ctx.fillRect(2.2 * s, -6.4 * s, 1.2 * s, 2.2 * s);
      // przypinka z logo
      ctx.fillStyle = 'rgba(217,173,74,0.95)';
      ctx.beginPath(); ctx.arc(3.6 * s, -3.2 * s, 1.2 * s, 0, 7); ctx.fill();
    }
    if (e.role === 'angry') {
      // biały fartuch i zaciśnięte ręce
      ctx.fillStyle = 'rgba(232,228,216,0.92)';
      roundRect(-5 * s, -5 * s, 10 * s, 10.4 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-0.8 * s, -5 * s, 1.6 * s, 10.4 * s);
      ctx.fillStyle = 'rgba(201,72,59,0.85)';
      ctx.fillRect(-2.6 * s, -3.4 * s, 5.2 * s, 2.2 * s);
    }
    // rękawy i dłonie
    ctx.fillStyle = e.coat || '#2b3646';
    roundRect(-9.4 * s, -5.2 * s, 2.9 * s, 9.2 * s, 1.2 * s); ctx.fill();
    roundRect(6.5 * s, -5.2 * s, 2.9 * s, 9.2 * s, 1.2 * s); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(-9.4 * s, -2.6 * s, 2.9 * s, 0.9 * s);
    ctx.fillRect(6.5 * s, -2.6 * s, 2.9 * s, 0.9 * s);
    ctx.fillStyle = C.skin[e.skin || 0];
    ctx.beginPath(); ctx.arc(-8 * s, 4.6 * s, 2.1 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(8 * s, 4.6 * s, 2.1 * s, 0, 7); ctx.fill();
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
      // nożyczki w dłoni
      ctx.strokeStyle = 'rgba(226,236,246,0.85)'; ctx.lineWidth = 1.1 * s;
      ctx.beginPath(); ctx.moveTo(9.2 * s, 2 * s); ctx.lineTo(14.6 * s, 6.4 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9.2 * s, 6.4 * s); ctx.lineTo(14.6 * s, 2 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(217,173,74,0.9)';
      ctx.beginPath(); ctx.arc(9 * s, 2 * s, 1.2 * s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(9 * s, 6.4 * s, 1.2 * s, 0, 7); ctx.fill();
      // kołnierz koszuli
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.moveTo(-3.4 * s, -6.6 * s); ctx.lineTo(0, -4.6 * s); ctx.lineTo(3.4 * s, -6.6 * s); ctx.closePath(); ctx.fill();
    }
    if (e.role === 'angry') {
      // brwi i para nad głową
      ctx.strokeStyle = '#c9483b'; ctx.lineWidth = 1.3 * s;
      ctx.beginPath(); ctx.moveTo(-4.2 * s, -13.2 * s); ctx.lineTo(-1.4 * s, -11.9 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4.2 * s, -13.2 * s); ctx.lineTo(1.4 * s, -11.9 * s); ctx.stroke();
      ctx.strokeStyle = 'rgba(201,72,59,0.6)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ax = (-4 + i * 4) * s + Math.sin((S.time || 0) * 7 + i) * 1.3 * s;
        ctx.beginPath();
        ctx.moveTo(ax, -18 * s);
        ctx.quadraticCurveTo(ax + 2 * s, -21.4 * s, ax + 4 * s, -18.6 * s);
        ctx.stroke();
      }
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
      ctx.fillStyle = n.role === 'barber' ? C.trim : n.role === 'angry' ? '#e0836f' : 'rgba(220,226,238,0.85)';
      ctx.fillText(n.name, n.x, n.y - 22);
    }
    ctx.restore();

    // nakładki ekranowe
    for (const n of npcs) if (!n.outside) drawBubble(n);
    if (S.phase === 'play') drawPrompt();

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
      cam: () => ({ x: cam.x, y: cam.y, zoom: cam.zoom }),
      layout: () => ({ BUILD, ROOMS, WALLS, DOORS, STATIONS, FURN }),
      npc: (id) => { const n = npcs.find((q) => q.id === id); return n ? { x: n.x, y: n.y, role: n.role } : null; },
      chairPoint: (id) => { const f = FURN.find((f) => f.t === 'chair' && f.id === id); return f ? { x: f.x + f.w + 22, y: f.y + f.h / 2 + 14 } : null; },
      forceEnd: endGame,
      view: (zoom, x, y) => { cam.forced = true; cam.zoom = zoom; cam.x = x; cam.y = y; },
      follow: () => { cam.forced = false; },
    };
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
  init();
})();
