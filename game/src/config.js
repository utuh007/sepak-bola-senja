// Sepak Bola Senja — every tuning number and colour in one place.
// The playfield is a fixed 1280x480 logical area; the renderer scales it
// to fit the window, so no game rule depends on the screen size.

export const FIELD = { width: 1280, height: 480 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** The pitch rectangle, in logical coordinates. */
export const PITCH = { x: 56, y: 76, width: 1168, height: 352 };

/** The goal mouth, centred on the pitch's middle line. */
export const GOAL = { half: 52, depth: 24 };

/** How long a match lasts, in seconds. */
export const MATCH_SECONDS = 120;

/** Seconds the goal celebration lasts before the next kick-off. */
export const GOAL_PAUSE = 2.6;

export const BALL_RADIUS = 7;
export const PLAYER_RADIUS = 13;

/** Speeds, in logical pixels per second. */
export const SPEED = {
  player: 178,
  ai: 152,
  keeper: 168,
  shot: 560,
  pass: 330,
  dribble: 240,
};

/** Ball slowdown per second while it rolls. */
export const BALL_FRICTION = 1.5;

export const PALETTE = {
  skyTop: '#241536',
  skyMid: '#6e2f63',
  skyLow: '#e2703a',
  sun: '#ffd166',
  sunGlow: '#ff9e5e',
  ground: '#3a2417',
  dirt: '#4a2f1d',
  grassA: '#4f9e4a',
  grassB: '#478f42',
  grassWorn: '#7a9a4e',
  line: '#f5f0e1',
  net: 'rgba(245, 240, 225, 0.55)',
  post: '#f8f6ef',
  senja: '#ff8c42',
  senjaDark: '#c95f1e',
  bintang: '#2a9d8f',
  bintangDark: '#1d6f66',
  skin: '#f2c89b',
  skinDark: '#c98f5f',
  hair: '#2b1d16',
  shorts: '#2b2b3a',
  ball: '#f8f6ef',
  ballMark: '#22222e',
  text: '#fff3e0',
  muted: '#e8c9a8',
  gold: '#f2c94c',
  panel: 'rgba(20, 10, 26, 0.82)',
  panelEdge: '#f2c94c',
  banner: '#ffd166',
  crowdA: '#ff8c42',
  crowdB: '#2a9d8f',
  crowdC: '#f2c94c',
  crowdD: '#e76f51',
  crowdE: '#8ecae6',
  stall: '#8a4a2b',
  stallRoof: '#e76f51',
  lantern: '#ffb703',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The two teams. Senja defends the left goal and attacks right. */
export const TEAMS = {
  senja: {
    id: 'senja',
    name: 'SENJA',
    full: 'Senja FC',
    shirt: PALETTE.senja,
    dark: PALETTE.senjaDark,
    attackX: 1,
  },
  bintang: {
    id: 'bintang',
    name: 'BINTANG',
    full: 'Bintang FC',
    shirt: PALETTE.bintang,
    dark: PALETTE.bintangDark,
    attackX: -1,
  },
};

/** Home spots for each role, in pitch coordinates (x from the left edge). */
export const FORMATION = {
  keeper: { x: 116, y: 252 },
  back1: { x: 310, y: 158 },
  back2: { x: 310, y: 346 },
  fore1: { x: 530, y: 178 },
  fore2: { x: 530, y: 326 },
};

export const PLAYER_NAMES = {
  senja: ['Raka', 'Dimas', 'Bagas', 'Fajar', 'Agus'],
  bintang: ['Budi', 'Eko', 'Joko', 'Rian', 'Tono'],
};

export const TEXT = {
  title: 'SEPAK BOLA SENJA',
  subtitle: 'Sepak bola jalanan Indonesia saat senja — 5 lawan 5, 2 menit, siapa paling banyak gol menang.',
  start: 'TEKAN ENTER ATAU KLIK UNTUK MULAI',
  controls: 'WASD / panah: gerak   ·   Spasi: tendang ke gawang   ·   Shift: oper   ·   Klik: tendang ke arah klik   ·   R: main lagi',
  goalSenja: 'GOOOL! Senja FC mencetak gol!',
  goalBintang: 'Gol! Bintang FC membalas!',
  endTitle: 'PELUIT PANJANG',
  endSubtitle: 'PERTANDINGAN SELESAI',
  again: 'Tekan R atau klik untuk main lagi',
  kickoff: 'Kick-off! Senja FC memegang bola.',
};
