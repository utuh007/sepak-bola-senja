// The screenshot scenes behind ?shot=start|play|goal|end. Each one stages
// a real game state (no fake frame, no borrowed image), so the frame is
// what a short game really looks like, and the same seed always gives
// the same frame.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene (start, play, goal or end; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'play') {
    // Mid-match: Senja lead 1-0, 1:07 left, their forward carrying the
    // ball toward Bintang's goal with the keeper set.
    state.phase = 'play';
    state.score = { senja: 1, bintang: 0 };
    state.clock = 67;
    state.message = '';
    state.ball = { x: 880, y: 238, vx: 60, vy: -14 };
    for (const player of state.players) {
      if (player.team === 'senja' && player.role === 'fore2') {
        player.x = 852;
        player.y = 250;
        player.vx = 90;
        player.vy = -10;
      }
      if (player.team === 'senja' && player.role === 'fore1') {
        player.x = 780;
        player.y = 190;
      }
      if (player.team === 'bintang' && player.role === 'keeper') {
        player.x = 1196;
        player.y = 244;
      }
      if (player.team === 'bintang' && player.role === 'back1') {
        player.x = 1000;
        player.y = 196;
      }
      if (player.team === 'bintang' && player.role === 'back2') {
        player.x = 1010;
        player.y = 316;
      }
    }
    state.controlled = state.players.findIndex(
      (player) => player.team === 'senja' && player.role === 'fore2',
    );
    return { screen: SCREEN_PLAY };
  }
  if (name === 'goal') {
    // Just scored: the ball is in Bintang's net, Senja celebrate 2-1,
    // 0:41 left on the clock.
    state.phase = 'goal';
    state.score = { senja: 2, bintang: 1 };
    state.clock = 41;
    state.goalTimer = 1.8;
    state.scorer = 'senja';
    state.message = 'GOOOL! Senja FC mencetak gol!';
    state.ball = { x: 1212, y: 252, vx: 0, vy: 0 };
    for (const player of state.players) {
      player.celebrate = player.team === 'senja';
      if (player.team === 'senja' && player.role === 'fore2') {
        player.x = 1120;
        player.y = 240;
      }
      if (player.team === 'senja' && player.role === 'fore1') {
        player.x = 1060;
        player.y = 300;
      }
      if (player.team === 'bintang' && player.role === 'keeper') {
        player.x = 1190;
        player.y = 290;
      }
    }
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // Full time: Senja win 2-1, the final whistle has gone.
    state.phase = 'end';
    state.score = { senja: 2, bintang: 1 };
    state.clock = 0;
    state.message = '';
    state.result = world.resultText();
    return { screen: SCREEN_END };
  }
  state.phase = 'title';
  return { screen: SCREEN_TITLE };
}
