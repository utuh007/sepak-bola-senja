// Sepak Bola Senja — the match itself: players, the ball, goals, the
// clock and the other team's brain. No drawing here; render.js paints
// whatever this state holds, so a screenshot scene is just a state.

import {
  BALL_FRICTION,
  BALL_RADIUS,
  FIELD,
  FORMATION,
  GOAL,
  GOAL_PAUSE,
  MATCH_SECONDS,
  PITCH,
  PLAYER_NAMES,
  PLAYER_RADIUS,
  SPEED,
  TEXT,
} from './config.js';

export const EVENT_KICK = 1;
export const EVENT_GOAL = 2;
export const EVENT_WHISTLE = 4;
export const EVENT_CLICK = 8;
export const EVENT_END = 16;
export const EVENT_SAVE = 32;
export const EVENT_BOUNCE = 64;

const GOAL_Y = PITCH.y + PITCH.height / 2;
const MOUTH_TOP = GOAL_Y - GOAL.half;
const MOUTH_BOTTOM = GOAL_Y + GOAL.half;
const LEFT_LINE = PITCH.x;
const RIGHT_LINE = PITCH.x + PITCH.width;
const TOP_LINE = PITCH.y;
const BOTTOM_LINE = PITCH.y + PITCH.height;

function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

/** The x of the goal a team attacks. */
function attackX(team) {
  return team === 'senja' ? RIGHT_LINE : LEFT_LINE;
}

function makePlayers() {
  const players = [];
  const roles = ['keeper', 'back1', 'back2', 'fore1', 'fore2'];
  for (const team of ['senja', 'bintang']) {
    for (let i = 0; i < roles.length; i += 1) {
      const role = roles[i];
      const home = FORMATION[role];
      const homeX = team === 'senja' ? home.x : FIELD.width - home.x;
      players.push({
        team,
        role,
        number: i + 1,
        name: PLAYER_NAMES[team][i],
        x: homeX,
        y: home.y,
        vx: 0,
        vy: 0,
        homeX,
        homeY: home.y,
        cool: 0,
        celebrate: false,
        facing: team === 'senja' ? 1 : -1,
      });
    }
  }
  return players;
}

export function createWorld() {
  const state = {
    phase: 'title',
    score: { senja: 0, bintang: 0 },
    clock: MATCH_SECONDS,
    players: makePlayers(),
    ball: { x: FIELD.width / 2, y: GOAL_Y, vx: 0, vy: 0 },
    controlled: 3,
    message: '',
    result: '',
    goalTimer: 0,
    scorer: null,
    lastTouch: 'senja',
  };

  function resetPositions(kickoffTeam) {
    state.players = makePlayers();
    state.ball = { x: FIELD.width / 2, y: GOAL_Y, vx: 0, vy: 0 };
    if (kickoffTeam) {
      // The team that conceded kicks off: its forwards crowd the ball.
      for (const player of state.players) {
        if (player.team === kickoffTeam && player.role === 'fore1') {
          player.x = FIELD.width / 2 - 42;
          player.y = GOAL_Y - 16;
        }
        if (player.team === kickoffTeam && player.role === 'fore2') {
          player.x = FIELD.width / 2 - 42;
          player.y = GOAL_Y + 16;
        }
        if (player.team !== kickoffTeam && player.role === 'fore1') {
          player.x = FIELD.width / 2 + 52;
          player.y = GOAL_Y - 26;
        }
        if (player.team !== kickoffTeam && player.role === 'fore2') {
          player.x = FIELD.width / 2 + 52;
          player.y = GOAL_Y + 26;
        }
      }
    }
    state.controlled = state.players.findIndex(
      (player) => player.team === 'senja' && player.role === 'fore1',
    );
  }

  function reset() {
    state.phase = 'title';
    state.score = { senja: 0, bintang: 0 };
    state.clock = MATCH_SECONDS;
    state.message = '';
    state.result = '';
    state.goalTimer = 0;
    state.scorer = null;
    state.lastTouch = 'senja';
    resetPositions(null);
  }

  function start() {
    reset();
    state.phase = 'play';
    state.message = TEXT.kickoff;
    resetPositions('senja');
    return EVENT_WHISTLE;
  }

  function kickoff(concededTeam) {
    state.phase = 'play';
    state.goalTimer = 0;
    state.scorer = null;
    state.message = '';
    for (const player of state.players) player.celebrate = false;
    resetPositions(concededTeam);
  }

  function nearestPlayer(team, x, y, exclude) {
    let best = null;
    let bestDistance = Infinity;
    for (const player of state.players) {
      if (team && player.team !== team) continue;
      if (exclude && player === exclude) continue;
      const d = distance(player.x, player.y, x, y);
      if (d < bestDistance) {
        bestDistance = d;
        best = player;
      }
    }
    return { player: best, distance: bestDistance };
  }

  function shootBall(fromX, fromY, targetX, targetY, speed) {
    const dx = targetX - fromX;
    const dy = targetY - fromY;
    const length = Math.hypot(dx, dy) || 1;
    state.ball.vx = (dx / length) * speed;
    state.ball.vy = (dy / length) * speed;
    state.ball.x += (dx / length) * 4;
    state.ball.y += (dy / length) * 4;
  }

  function controlledPlayer() {
    return state.players[state.controlled];
  }

  function ballControlledBy(player) {
    return distance(player.x, player.y, state.ball.x, state.ball.y) < PLAYER_RADIUS + BALL_RADIUS + 12;
  }

  function shootToward(targetX, targetY) {
    const player = controlledPlayer();
    if (!player || !ballControlledBy(player)) return 0;
    shootBall(state.ball.x, state.ball.y, targetX, targetY, SPEED.shot);
    player.cool = 0.3;
    state.lastTouch = 'senja';
    return EVENT_KICK;
  }

  function shootAtGoal(aimY) {
    const player = controlledPlayer();
    if (!player || !ballControlledBy(player)) return 0;
    const targetY = clamp(GOAL_Y + aimY, MOUTH_TOP + 8, MOUTH_BOTTOM - 8);
    shootBall(state.ball.x, state.ball.y, RIGHT_LINE + 40, targetY, SPEED.shot);
    player.cool = 0.3;
    state.lastTouch = 'senja';
    return EVENT_KICK;
  }

  function pass(dirX, dirY) {
    const player = controlledPlayer();
    if (!player || !ballControlledBy(player)) return 0;
    let dx = dirX;
    let dy = dirY;
    if (dx === 0 && dy === 0) {
      dx = 1;
      dy = 0;
    }
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    let best = null;
    let bestScore = -Infinity;
    for (const mate of state.players) {
      if (mate.team !== 'senja' || mate === player) continue;
      const mx = mate.x - state.ball.x;
      const my = mate.y - state.ball.y;
      const dist = Math.hypot(mx, my) || 1;
      const alignment = (mx / dist) * dx + (my / dist) * dy;
      const score = alignment * 2 - dist / 600;
      if (score > bestScore) {
        bestScore = score;
        best = mate;
      }
    }
    if (!best) return 0;
    const leadX = best.x + best.vx * 0.25;
    const leadY = best.y + best.vy * 0.25;
    shootBall(state.ball.x, state.ball.y, leadX, leadY, SPEED.pass);
    player.cool = 0.25;
    state.lastTouch = 'senja';
    return EVENT_KICK;
  }

  function movePlayer(player, targetX, targetY, speed, dt) {
    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const dist = Math.hypot(dx, dy);
    let wantX = 0;
    let wantY = 0;
    if (dist > 4) {
      wantX = (dx / dist) * speed;
      wantY = (dy / dist) * speed;
    }
    const blend = Math.min(1, dt * 8);
    player.vx += (wantX - player.vx) * blend;
    player.vy += (wantY - player.vy) * blend;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    if (Math.abs(player.vx) > 12) player.facing = player.vx > 0 ? 1 : -1;
    player.x = clamp(player.x, LEFT_LINE - 2, RIGHT_LINE + 2);
    player.y = clamp(player.y, TOP_LINE + PLAYER_RADIUS, BOTTOM_LINE - PLAYER_RADIUS);
  }

  function aiTarget(player, dt) {
    const ball = state.ball;
    const myGoalX = player.team === 'senja' ? LEFT_LINE : RIGHT_LINE;
    const theirGoalX = attackX(player.team);
    const nearestMine = nearestPlayer(player.team, ball.x, ball.y, null);
    const iAmNearest = nearestMine.player === player;

    if (player.role === 'keeper') {
      const guardX = myGoalX + (player.team === 'senja' ? 22 : -22);
      const guardY = clamp(ball.y, MOUTH_TOP + 12, MOUTH_BOTTOM - 12);
      const ballClose = distance(player.x, player.y, ball.x, ball.y) < 55;
      const ballSlow = Math.hypot(ball.vx, ball.vy) < 200;
      if (ballClose && ballSlow) return { x: ball.x, y: ball.y, speed: SPEED.keeper };
      return { x: guardX, y: guardY, speed: SPEED.keeper };
    }

    if (player.team === 'bintang') {
      if (iAmNearest) {
        if (ballControlledBy(player)) {
          // Dribble at Senja's goal, shoot when in range.
          const goalDist = distance(ball.x, ball.y, LEFT_LINE, GOAL_Y);
          if (goalDist < 280 && player.cool <= 0) {
            const aimY = GOAL_Y + (Math.random() - 0.5) * 70;
            shootBall(ball.x, ball.y, LEFT_LINE - 40, aimY, SPEED.shot * 0.94);
            player.cool = 0.9;
            state.lastTouch = 'bintang';
            return { x: ball.x, y: ball.y, speed: 0, kicked: true };
          }
          return { x: LEFT_LINE, y: GOAL_Y, speed: SPEED.ai };
        }
        return { x: ball.x, y: ball.y, speed: SPEED.ai };
      }
      const nearSecond = nearestPlayer('bintang', ball.x, ball.y, nearestMine.player);
      if (nearSecond.player === player) {
        // Cut the lane between the ball and our goal.
        return {
          x: (ball.x + LEFT_LINE) / 2,
          y: (ball.y + GOAL_Y) / 2,
          speed: SPEED.ai,
        };
      }
      return {
        x: player.homeX + (ball.x - player.homeX) * 0.25,
        y: player.homeY + (ball.y - player.homeY) * 0.3,
        speed: SPEED.ai,
      };
    }

    // Senja teammates: support the player you control.
    const controlled = controlledPlayer();
    const controlledHasBall = controlled && ballControlledBy(controlled);
    if (controlledHasBall) {
      return {
        x: clamp(player.homeX + 130, LEFT_LINE + 30, RIGHT_LINE - 30),
        y: player.homeY + (ball.y - player.homeY) * 0.2,
        speed: SPEED.ai,
      };
    }
    if (iAmNearest && distance(player.x, player.y, ball.x, ball.y) > 200) {
      return { x: ball.x, y: ball.y, speed: SPEED.ai };
    }
    return {
      x: player.homeX + (ball.x - player.homeX) * 0.2,
      y: player.homeY + (ball.y - player.homeY) * 0.25,
      speed: SPEED.ai,
    };
  }

  function stepBall(dt) {
    const ball = state.ball;
    let events = 0;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    const slow = Math.max(0, 1 - BALL_FRICTION * dt);
    ball.vx *= slow;
    ball.vy *= slow;
    if (Math.hypot(ball.vx, ball.vy) > 640) {
      const scale = 640 / Math.hypot(ball.vx, ball.vy);
      ball.vx *= scale;
      ball.vy *= scale;
    }

    // Top and bottom of the pitch: the ball bounces back, street rules.
    if (ball.y - BALL_RADIUS < TOP_LINE) {
      ball.y = TOP_LINE + BALL_RADIUS;
      if (Math.abs(ball.vy) > 150) events |= EVENT_BOUNCE;
      ball.vy = Math.abs(ball.vy) * 0.55;
    }
    if (ball.y + BALL_RADIUS > BOTTOM_LINE) {
      ball.y = BOTTOM_LINE - BALL_RADIUS;
      if (Math.abs(ball.vy) > 150) events |= EVENT_BOUNCE;
      ball.vy = -Math.abs(ball.vy) * 0.55;
    }

    // The goal lines are walls except for the mouth.
    const inMouth = ball.y > MOUTH_TOP && ball.y < MOUTH_BOTTOM;
    if (!inMouth) {
      if (ball.x - BALL_RADIUS < LEFT_LINE) {
        ball.x = LEFT_LINE + BALL_RADIUS;
        if (Math.abs(ball.vx) > 150) events |= EVENT_BOUNCE;
        ball.vx = Math.abs(ball.vx) * 0.55;
      }
      if (ball.x + BALL_RADIUS > RIGHT_LINE) {
        ball.x = RIGHT_LINE - BALL_RADIUS;
        if (Math.abs(ball.vx) > 150) events |= EVENT_BOUNCE;
        ball.vx = -Math.abs(ball.vx) * 0.55;
      }
    }

    // The posts bounce the ball.
    for (const postX of [LEFT_LINE, RIGHT_LINE]) {
      for (const postY of [MOUTH_TOP, MOUTH_BOTTOM]) {
        const dx = ball.x - postX;
        const dy = ball.y - postY;
        const d = Math.hypot(dx, dy);
        if (d < BALL_RADIUS + 5 && d > 0.01) {
          const nx = dx / d;
          const ny = dy / d;
          const dot = ball.vx * nx + ball.vy * ny;
          if (dot < 0) {
            ball.vx -= 2 * dot * nx;
            ball.vy -= 2 * dot * ny;
            ball.vx *= 0.7;
            ball.vy *= 0.7;
            events |= EVENT_BOUNCE;
          }
          ball.x = postX + nx * (BALL_RADIUS + 5);
          ball.y = postY + ny * (BALL_RADIUS + 5);
        }
      }
    }

    // A goal: the ball crossed a line inside the mouth.
    if (ball.x < LEFT_LINE - 4 && inMouth) return { events, goal: 'bintang' };
    if (ball.x > RIGHT_LINE + 4 && inMouth) return { events, goal: 'senja' };
    return { events, goal: null };
  }

  function stepContacts() {
    let events = 0;
    for (const player of state.players) {
      if (player.cool > 0) continue;
      const dx = state.ball.x - player.x;
      const dy = state.ball.y - player.y;
      const d = Math.hypot(dx, dy);
      const touch = PLAYER_RADIUS + BALL_RADIUS;
      if (d >= touch) continue;
      const nx = d > 0.01 ? dx / d : 1;
      const ny = d > 0.01 ? dy / d : 0;
      const myGoalX = player.team === 'senja' ? LEFT_LINE : RIGHT_LINE;
      const ballSpeed = Math.hypot(state.ball.vx, state.ball.vy);
      const ballComingIn =
        (player.team === 'senja' && state.ball.vx < -120) ||
        (player.team === 'bintang' && state.ball.vx > 120);
      if (player.role === 'keeper' && ballComingIn && ballSpeed > 260) {
        // The keeper parries a hard shot away from goal.
        const awayX = myGoalX < FIELD.width / 2 ? 1 : -1;
        state.ball.vx = awayX * 300 + nx * 120;
        state.ball.vy = ny * 260 + (Math.random() - 0.5) * 120;
        player.cool = 0.5;
        state.lastTouch = player.team;
        events |= EVENT_SAVE;
        continue;
      }
      // Dribble: the ball rides with the player and rolls on.
      const overlap = touch - d;
      state.ball.x += nx * overlap;
      state.ball.y += ny * overlap;
      const playerSpeed = Math.hypot(player.vx, player.vy);
      if (playerSpeed > 12) {
        state.ball.vx = player.vx * 1.05 + nx * 50;
        state.ball.vy = player.vy * 1.05 + ny * 50;
      } else {
        state.ball.vx = nx * 70;
        state.ball.vy = ny * 70;
      }
      player.cool = 0.18;
      state.lastTouch = player.team;
    }
    return events;
  }

  function step(dt, control) {
    let events = 0;
    if (state.phase === 'goal') {
      state.goalTimer -= dt;
      if (state.goalTimer <= 0) {
        kickoff(state.scorer === 'senja' ? 'bintang' : 'senja');
      }
      return events;
    }
    if (state.phase !== 'play') return events;

    state.clock -= dt;
    if (state.clock <= 0) {
      state.clock = 0;
      state.phase = 'end';
      state.message = '';
      state.result = resultText();
      return EVENT_END;
    }

    for (const player of state.players) {
      if (player.cool > 0) player.cool -= dt;
    }

    // Who you control: the Senja player nearest the ball.
    const current = controlledPlayer();
    const currentDist = current
      ? distance(current.x, current.y, state.ball.x, state.ball.y)
      : Infinity;
    const nearest = nearestPlayer('senja', state.ball.x, state.ball.y, null);
    if (nearest.player && nearest.player !== current && (nearest.distance < currentDist - 30 || currentDist > 170)) {
      state.controlled = state.players.indexOf(nearest.player);
    }

    // Your player moves where you point.
    const me = controlledPlayer();
    if (me) {
      const speed = SPEED.player;
      const blend = Math.min(1, dt * 10);
      me.vx += (control.mx * speed - me.vx) * blend;
      me.vy += (control.my * speed - me.vy) * blend;
      me.x += me.vx * dt;
      me.y += me.vy * dt;
      if (Math.abs(me.vx) > 12) me.facing = me.vx > 0 ? 1 : -1;
      me.x = clamp(me.x, LEFT_LINE - 2, RIGHT_LINE + 2);
      me.y = clamp(me.y, TOP_LINE + PLAYER_RADIUS, BOTTOM_LINE - PLAYER_RADIUS);
    }

    // Everyone else follows their own plan.
    for (const player of state.players) {
      if (player === me) continue;
      const target = aiTarget(player, dt);
      if (target.kicked) {
        events |= EVENT_KICK;
        continue;
      }
      movePlayer(player, target.x, target.y, target.speed, dt);
    }

    // Your one-shot actions, only when you are on the ball.
    if (control.shoot) {
      if (control.shootX !== undefined) events |= shootToward(control.shootX, control.shootY);
      else events |= shootAtGoal(control.my * 34);
    }
    if (control.pass) events |= pass(control.mx, control.my);

    const ballStep = stepBall(dt);
    events |= ballStep.events;
    if (ballStep.goal) {
      const scorer = ballStep.goal;
      state.score[scorer] += 1;
      state.phase = 'goal';
      state.goalTimer = GOAL_PAUSE;
      state.scorer = scorer;
      state.message = scorer === 'senja' ? TEXT.goalSenja : TEXT.goalBintang;
      for (const player of state.players) {
        player.celebrate = player.team === scorer;
      }
      return events | EVENT_GOAL;
    }
    events |= stepContacts();
    return events;
  }

  function resultText() {
    if (state.score.senja > state.score.bintang) return 'Senja FC menang! Matahari terbenam, kemenangan di tangan.';
    if (state.score.senja < state.score.bintang) return 'Bintang FC menang. Ayo balas di pertandingan berikutnya!';
    return 'Seri! Sama kuat di bawah langit senja.';
  }

  return {
    state,
    reset,
    start,
    step,
    shootToward,
    shootAtGoal,
    pass,
    resultText,
  };
}
