// Sepak Bola Senja — everything the eye sees: a dusk sky over a street
// pitch, two goals, two teams, the ball, the scoreboard and the clock.
// The renderer only paints the world's state; it never changes it.

import { createRandom } from './random.js';
import {
  BALL_RADIUS,
  FIELD,
  FONT,
  FONT_SANS,
  GOAL,
  PALETTE,
  PITCH,
  PLAYER_RADIUS,
  TEXT,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

const GOAL_Y = PITCH.y + PITCH.height / 2;
const MOUTH_TOP = GOAL_Y - GOAL.half;
const MOUTH_BOTTOM = GOAL_Y + GOAL.half;
const LEFT_LINE = PITCH.x;
const RIGHT_LINE = PITCH.x + PITCH.width;
const TOP_LINE = PITCH.y;
const BOTTOM_LINE = PITCH.y + PITCH.height;

const CROWD_COLOURS = [
  PALETTE.crowdA,
  PALETTE.crowdB,
  PALETTE.crowdC,
  PALETTE.crowdD,
  PALETTE.crowdE,
];

/** A few houses in silhouette along the top of the scene. */
const HOUSES = [
  { x: 66, y: 34, w: 96, h: 42, roof: 14 },
  { x: 178, y: 46, w: 72, h: 30, roof: 10 },
  { x: 266, y: 28, w: 116, h: 48, roof: 16 },
  { x: 896, y: 40, w: 92, h: 36, roof: 12 },
  { x: 1004, y: 30, w: 82, h: 46, roof: 14 },
  { x: 1102, y: 44, w: 96, h: 32, roof: 10 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { x: 0, y: 0, scale: 1 };
  const rng = createRandom(20261208);

  // The crowd, fixed by seed so every run paints the same people.
  const crowd = [];
  for (let i = 0; i < 90; i += 1) {
    crowd.push({
      x: 70 + rng() * 1140,
      y: 56 + rng() * 14,
      r: 3 + rng() * 2.5,
      colour: CROWD_COLOURS[Math.floor(rng() * CROWD_COLOURS.length)],
    });
  }
  for (let i = 0; i < 90; i += 1) {
    crowd.push({
      x: 70 + rng() * 1140,
      y: 436 + rng() * 30,
      r: 3 + rng() * 2.5,
      colour: CROWD_COLOURS[Math.floor(rng() * CROWD_COLOURS.length)],
    });
  }
  for (let i = 0; i < 26; i += 1) {
    crowd.push({
      x: 8 + rng() * 36,
      y: 100 + rng() * 300,
      r: 3 + rng() * 2.5,
      colour: CROWD_COLOURS[Math.floor(rng() * CROWD_COLOURS.length)],
    });
    crowd.push({
      x: 1236 + rng() * 36,
      y: 100 + rng() * 300,
      r: 3 + rng() * 2.5,
      colour: CROWD_COLOURS[Math.floor(rng() * CROWD_COLOURS.length)],
    });
  }
  const flags = [];
  for (let i = 0; i < 9; i += 1) {
    flags.push({
      x: 110 + i * 132 + rng() * 30,
      y: 52 + rng() * 8,
      colour: CROWD_COLOURS[Math.floor(rng() * CROWD_COLOURS.length)],
      phase: rng() * 6.28,
    });
  }
  const bulbs = [];
  for (let i = 0; i < 22; i += 1) {
    bulbs.push({
      x: 40 + i * 58,
      y: 12 + Math.sin((i / 21) * Math.PI) * 14,
      colour: i % 3 === 0 ? PALETTE.lantern : i % 3 === 1 ? PALETTE.sun : '#ff7b7b',
    });
  }
  const dirtPatches = [];
  for (let i = 0; i < 7; i += 1) {
    dirtPatches.push({
      x: 140 + rng() * 1000,
      y: 120 + rng() * 260,
      rx: 26 + rng() * 46,
      ry: 10 + rng() * 16,
    });
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || FIELD.width;
    const height = canvas.clientHeight || FIELD.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.scale = scale;
    view.x = (width - FIELD.width * scale) / 2;
    view.y = (height - FIELD.height * scale) / 2;
    view.dpr = dpr;
    view.width = width;
    view.height = height;
  }

  window.addEventListener('resize', resize);
  resize();

  function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, TOP_LINE + 40);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // The low sun, half-hidden at the right edge of the pitch.
    const glow = ctx.createRadialGradient(1230, 62, 4, 1230, 62, 86);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.85)');
    glow.addColorStop(0.4, 'rgba(255, 158, 94, 0.35)');
    glow.addColorStop(1, 'rgba(255, 158, 94, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1120, -30, 220, 200);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1230, 62, 26, 0, Math.PI * 2);
    ctx.fill();
    // Birds crossing the dusk sky.
    ctx.strokeStyle = 'rgba(30, 16, 36, 0.8)';
    ctx.lineWidth = 2;
    const birds = [
      [300, 34],
      [340, 26],
      [520, 44],
    ];
    for (const [bx, by] of birds) {
      ctx.beginPath();
      ctx.moveTo(bx - 8, by);
      ctx.quadraticCurveTo(bx - 3, by - 6, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 6, bx + 8, by);
      ctx.stroke();
    }
    // Houses in silhouette.
    for (const house of HOUSES) {
      ctx.fillStyle = '#241428';
      ctx.fillRect(house.x, house.y, house.w, house.h);
      ctx.beginPath();
      ctx.moveTo(house.x - 6, house.y);
      ctx.lineTo(house.x + house.w / 2, house.y - house.roof);
      ctx.lineTo(house.x + house.w + 6, house.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.fillRect(house.x + 12, house.y + 12, 10, 12);
      ctx.fillRect(house.x + house.w - 26, house.y + 12, 10, 12);
    }
    // String lights across the top.
    ctx.strokeStyle = 'rgba(20, 10, 26, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, 8);
    ctx.quadraticCurveTo(640, 34, 1260, 8);
    ctx.stroke();
    for (const bulb of bulbs) {
      ctx.fillStyle = bulb.colour;
      ctx.beginPath();
      ctx.arc(bulb.x, bulb.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 220, 130, 0.25)';
      ctx.beginPath();
      ctx.arc(bulb.x, bulb.y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // The ground beyond the pitch.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, BOTTOM_LINE, FIELD.width, FIELD.height - BOTTOM_LINE);
    ctx.fillStyle = PALETTE.dirt;
    ctx.fillRect(0, TOP_LINE - 4, FIELD.width, 4);
  }

  function drawCrowd(t) {
    for (const person of crowd) {
      ctx.fillStyle = person.colour;
      ctx.beginPath();
      ctx.arc(person.x, person.y, person.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const flag of flags) {
      const wave = Math.sin(t * 3 + flag.phase) * 4;
      ctx.strokeStyle = 'rgba(245, 240, 225, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(flag.x, flag.y);
      ctx.lineTo(flag.x, flag.y - 16);
      ctx.stroke();
      ctx.fillStyle = flag.colour;
      ctx.beginPath();
      ctx.moveTo(flag.x, flag.y - 16);
      ctx.lineTo(flag.x + 14 + wave, flag.y - 12);
      ctx.lineTo(flag.x, flag.y - 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawStall() {
    // A little warung stall with a lantern, bottom-left of the ground.
    const x = 14;
    const y = 436;
    ctx.fillStyle = PALETTE.stall;
    ctx.fillRect(x, y + 16, 96, 28);
    ctx.fillStyle = PALETTE.stallRoof;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 16);
    ctx.lineTo(x + 48, y - 2);
    ctx.lineTo(x + 102, y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 209, 102, 0.9)';
    ctx.fillRect(x + 12, y + 24, 12, 8);
    ctx.fillRect(x + 44, y + 24, 12, 8);
    ctx.fillRect(x + 72, y + 24, 12, 8);
    ctx.strokeStyle = 'rgba(20, 10, 26, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 108, y + 2);
    ctx.lineTo(x + 108, y + 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lantern;
    ctx.beginPath();
    ctx.arc(x + 108, y + 17, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 183, 3, 0.25)';
    ctx.beginPath();
    ctx.arc(x + 108, y + 17, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPitch() {
    // Mowing stripes.
    const stripes = 8;
    const stripeWidth = PITCH.width / stripes;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? PALETTE.grassA : PALETTE.grassB;
      ctx.fillRect(PITCH.x + i * stripeWidth, TOP_LINE, stripeWidth + 1, PITCH.height);
    }
    // Worn dirt patches, street-pitch style.
    ctx.fillStyle = 'rgba(122, 154, 78, 0.5)';
    for (const patch of dirtPatches) {
      ctx.beginPath();
      ctx.ellipse(patch.x, patch.y, patch.rx, patch.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Chalk lines.
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(PITCH.x, TOP_LINE, PITCH.width, PITCH.height);
    ctx.beginPath();
    ctx.moveTo(FIELD.width / 2, TOP_LINE);
    ctx.lineTo(FIELD.width / 2, BOTTOM_LINE);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, GOAL_Y, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.line;
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, GOAL_Y, 3, 0, Math.PI * 2);
    ctx.fill();
    // Penalty boxes and goal areas.
    ctx.strokeRect(LEFT_LINE, GOAL_Y - 120, 150, 240);
    ctx.strokeRect(RIGHT_LINE - 150, GOAL_Y - 120, 150, 240);
    ctx.strokeRect(LEFT_LINE, GOAL_Y - 60, 62, 120);
    ctx.strokeRect(RIGHT_LINE - 62, GOAL_Y - 60, 62, 120);
    ctx.beginPath();
    ctx.arc(LEFT_LINE + 108, GOAL_Y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(RIGHT_LINE - 108, GOAL_Y, 3, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    for (const [cx, cy, start] of [
      [LEFT_LINE, TOP_LINE, 0],
      [RIGHT_LINE, TOP_LINE, Math.PI / 2],
      [RIGHT_LINE, BOTTOM_LINE, Math.PI],
      [LEFT_LINE, BOTTOM_LINE, -Math.PI / 2],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 18, start, start + Math.PI / 2);
      ctx.stroke();
    }
  }

  function drawGoals() {
    for (const side of ['left', 'right']) {
      const goalX = side === 'left' ? LEFT_LINE : RIGHT_LINE;
      const netX = side === 'left' ? goalX - GOAL.depth : goalX;
      // The net, behind the line.
      ctx.fillStyle = 'rgba(245, 240, 225, 0.12)';
      ctx.fillRect(netX, MOUTH_TOP, GOAL.depth, GOAL.half * 2);
      ctx.strokeStyle = PALETTE.net;
      ctx.lineWidth = 1;
      for (let y = MOUTH_TOP; y <= MOUTH_BOTTOM; y += 12) {
        ctx.beginPath();
        ctx.moveTo(netX, y);
        ctx.lineTo(netX + GOAL.depth, y);
        ctx.stroke();
      }
      for (let x = netX; x <= netX + GOAL.depth; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, MOUTH_TOP);
        ctx.lineTo(x, MOUTH_BOTTOM);
        ctx.stroke();
      }
      // The posts.
      ctx.fillStyle = PALETTE.post;
      ctx.fillRect(goalX - 3, MOUTH_TOP - 3, 6, 8);
      ctx.fillRect(goalX - 3, MOUTH_BOTTOM - 5, 6, 8);
      ctx.fillRect(goalX - 3, MOUTH_TOP, 6, 2);
      ctx.fillRect(goalX - 3, MOUTH_BOTTOM - 2, 6, 2);
    }
  }

  function drawBall(ball, t) {
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 200) {
      ctx.strokeStyle = 'rgba(248, 246, 239, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ball.x - (ball.vx / speed) * 26, ball.y - (ball.vy / speed) * 26);
      ctx.lineTo(ball.x, ball.y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(20, 10, 26, 0.3)';
    ctx.beginPath();
    ctx.ellipse(ball.x, ball.y + 6, BALL_RADIUS + 1, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ballMark;
    ctx.beginPath();
    ctx.arc(ball.x - 1.5, ball.y - 1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ball.x + 3.5, ball.y + 2.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ball.x + 2, ball.y - 3.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
    void t;
  }

  function drawPlayer(player, controlled, t) {
    let y = player.y;
    if (player.celebrate) y -= Math.abs(Math.sin(t * 9 + player.number)) * 5;
    ctx.fillStyle = 'rgba(20, 10, 26, 0.3)';
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 12, PLAYER_RADIUS, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const shirt = player.team === 'senja' ? PALETTE.senja : PALETTE.bintang;
    const dark = player.team === 'senja' ? PALETTE.senjaDark : PALETTE.bintangDark;
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.arc(player.x, y, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x, y, PLAYER_RADIUS - 1, 0, Math.PI * 2);
    ctx.stroke();
    // Head and hair, top-down.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(player.x, y - 3, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(player.x, y - 5, 6, Math.PI, 0);
    ctx.fill();
    // Shirt number.
    ctx.fillStyle = '#fff8ea';
    ctx.font = `bold 11px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(player.number), player.x, y + 7);
    if (controlled) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(player.x, y, PLAYER_RADIUS + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(player.x, y - PLAYER_RADIUS - 14);
      ctx.lineTo(player.x - 6, y - PLAYER_RADIUS - 22);
      ctx.lineTo(player.x + 6, y - PLAYER_RADIUS - 22);
      ctx.closePath();
      ctx.fill();
    }
  }

  function formatClock(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
  }

  function drawHud(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 48);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 15px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEPAK BOLA SENJA', 18, 25);
    // The scoreboard, centred.
    const panelX = FIELD.width / 2 - 190;
    ctx.fillStyle = 'rgba(255, 243, 224, 0.08)';
    roundRect(ctx, panelX, 6, 380, 36, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    roundRect(ctx, panelX, 6, 380, 36, 8);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = `bold 17px ${FONT_SANS}`;
    ctx.fillStyle = PALETTE.senja;
    ctx.fillText('SENJA', FIELD.width / 2 - 118, 25);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 22px ${FONT_SANS}`;
    ctx.fillText(`${state.score.senja}  :  ${state.score.bintang}`, FIELD.width / 2, 25);
    ctx.fillStyle = PALETTE.bintang;
    ctx.font = `bold 17px ${FONT_SANS}`;
    ctx.fillText('BINTANG', FIELD.width / 2 + 118, 25);
    // The clock, right.
    ctx.fillStyle = 'rgba(255, 243, 224, 0.08)';
    roundRect(ctx, FIELD.width - 148, 6, 130, 36, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    roundRect(ctx, FIELD.width - 148, 6, 130, 36, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 20px ${FONT_SANS}`;
    ctx.fillText(formatClock(state.clock), FIELD.width - 83, 25);
  }

  function drawHint() {
    ctx.fillStyle = 'rgba(255, 243, 224, 0.75)';
    ctx.font = `12px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(TEXT.controls, FIELD.width / 2, 470);
  }

  function dim(alpha) {
    ctx.fillStyle = `rgba(16, 8, 24, ${alpha})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawTitle(state, t) {
    dim(0.55);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 62px ${FONT}`;
    ctx.fillText(TEXT.title, FIELD.width / 2, 128);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT_SANS}`;
    ctx.fillText(TEXT.subtitle, FIELD.width / 2, 172);
    // The two teams.
    const chipY = 208;
    ctx.fillStyle = PALETTE.senja;
    roundRect(ctx, FIELD.width / 2 - 250, chipY, 210, 52, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.bintang;
    roundRect(ctx, FIELD.width / 2 + 40, chipY, 210, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.font = `bold 24px ${FONT_SANS}`;
    ctx.fillText('SENJA FC', FIELD.width / 2 - 145, chipY + 27);
    ctx.fillText('BINTANG FC', FIELD.width / 2 + 145, chipY + 27);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT_SANS}`;
    ctx.fillText('5 lawan 5  ·  2 menit  ·  gol terbanyak menang', FIELD.width / 2, chipY + 76);
    // Controls.
    ctx.fillStyle = 'rgba(20, 10, 26, 0.7)';
    roundRect(ctx, FIELD.width / 2 - 330, 306, 660, 44, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    roundRect(ctx, FIELD.width / 2 - 330, 306, 660, 44, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `14px ${FONT_SANS}`;
    ctx.fillText(TEXT.controls, FIELD.width / 2, 329);
    // Blinking start prompt.
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4);
    ctx.fillStyle = PALETTE.banner;
    ctx.font = `bold 22px ${FONT_SANS}`;
    ctx.fillText(TEXT.start, FIELD.width / 2, 396);
    ctx.globalAlpha = 1;
    void state;
  }

  function drawGoalBanner(state) {
    dim(0.25);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.banner;
    ctx.font = `bold 74px ${FONT}`;
    ctx.fillText('GOOOL!', FIELD.width / 2, 168);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 24px ${FONT_SANS}`;
    ctx.fillText(state.message, FIELD.width / 2, 224);
    ctx.font = `bold 40px ${FONT_SANS}`;
    ctx.fillText(
      `${state.score.senja}  :  ${state.score.bintang}`,
      FIELD.width / 2,
      276,
    );
  }

  function drawEnd(state) {
    dim(0.6);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, FIELD.width / 2 - 300, 96, 600, 288, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, FIELD.width / 2 - 300, 96, 600, 288, 14);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 20px ${FONT_SANS}`;
    ctx.fillText(TEXT.endTitle, FIELD.width / 2, 132);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText(TEXT.endSubtitle, FIELD.width / 2, 168);
    ctx.font = `bold 54px ${FONT_SANS}`;
    ctx.fillStyle = PALETTE.senja;
    ctx.fillText(String(state.score.senja), FIELD.width / 2 - 70, 232);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(':', FIELD.width / 2, 232);
    ctx.fillStyle = PALETTE.bintang;
    ctx.fillText(String(state.score.bintang), FIELD.width / 2 + 70, 232);
    ctx.font = `bold 17px ${FONT_SANS}`;
    ctx.fillStyle = PALETTE.senja;
    ctx.fillText('SENJA', FIELD.width / 2 - 70, 272);
    ctx.fillStyle = PALETTE.bintang;
    ctx.fillText('BINTANG', FIELD.width / 2 + 70, 272);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `16px ${FONT_SANS}`;
    ctx.fillText(state.result || '', FIELD.width / 2, 312);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT_SANS}`;
    ctx.fillText(TEXT.again, FIELD.width / 2, 352);
  }

  function draw(state, screen, t) {
    const dpr = view.dpr || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#160a1c';
    ctx.fillRect(0, 0, view.width, view.height);
    ctx.translate(view.x, view.y);
    ctx.scale(view.scale, view.scale);

    drawSky();
    drawPitch();
    drawGoals();
    drawCrowd(t);
    drawStall();
    // Players behind the ball, then the ball, then the controlled ring.
    const sorted = [...state.players].sort((a, b) => a.y - b.y);
    for (const player of sorted) {
      drawPlayer(player, state.phase === 'play' && state.players[state.controlled] === player, t);
    }
    drawBall(state.ball, t);
    drawHud(state);
    if (screen === SCREEN_PLAY) {
      if (state.phase === 'goal') drawGoalBanner(state);
      else drawHint();
    } else if (screen === SCREEN_TITLE) {
      drawTitle(state, t);
    } else if (screen === SCREEN_END) {
      drawEnd(state);
    }
  }

  return { view, draw };
}
