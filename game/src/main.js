// Boot and the one loop: input is read every frame, the world advances,
// and the renderer paints what is there. The game moves between three
// screens: title, play and end, with a goal celebration inside play.
//
// ?seed=N fixes the random pattern. ?shot=start|play|goal|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { FIELD } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_BOUNCE,
  EVENT_END,
  EVENT_GOAL,
  EVENT_KICK,
  EVENT_SAVE,
  EVENT_WHISTLE,
  createWorld,
} from './world.js';
import {
  ACTION_CONFIRM,
  ACTION_PASS,
  ACTION_RESTART,
  ACTION_SHOOT,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();
void createRandom(seed);
void FIELD;

function toLogical(deviceX, deviceY) {
  const view = renderer.view;
  return { x: (deviceX - view.x) / view.scale, y: (deviceY - view.y) / view.scale };
}

function playEvent(event) {
  if (event & EVENT_GOAL) audio.goal();
  else if (event & EVENT_END) audio.whistle(3);
  else if (event & EVENT_WHISTLE) audio.whistle(1);
  else if (event & EVENT_SAVE) audio.save();
  else if (event & EVENT_KICK) audio.kick();
  else if (event & EVENT_BOUNCE) audio.bounce();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    // Fixed time, so the shot is deterministic: same seed, same frame.
    renderer.draw(world.state, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, toLogical);
  let screen = SCREEN_TITLE;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    playEvent(world.start());
    screen = SCREEN_PLAY;
    announce('Sepak Bola Senja. Kendalikan pemain berlingkar putih, cetak gol ke gawang kanan.');
  }

  function restart() {
    playEvent(world.start());
    screen = SCREEN_PLAY;
    announce('Pertandingan baru dimulai. Senja FC memegang bola.');
  }

  function handleClick(point) {
    if (screen === SCREEN_TITLE) {
      audio.click();
      startGame();
      return;
    }
    if (screen === SCREEN_END) {
      audio.click();
      restart();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    // A click during play aims a shot at that spot.
    const event = world.shootToward(point.x, point.y);
    if (event) playEvent(event);
  }

  function handleActions() {
    const actions = input.takeActions();
    const move = input.move();
    if (actions & ACTION_RESTART && screen === SCREEN_END) {
      restart();
      return { mx: 0, my: 0 };
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_END) restart();
    }
    const click = input.takeClick();
    if (click) handleClick(click);
    if (screen !== SCREEN_PLAY) return { mx: 0, my: 0 };
    return {
      mx: move.x,
      my: move.y,
      shoot: Boolean(actions & ACTION_SHOOT),
      pass: Boolean(actions & ACTION_PASS),
    };
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const control = handleActions();
    if (screen === SCREEN_PLAY) {
      const event = world.step(dt, control);
      playEvent(event);
      if (world.state.phase === 'end') {
        screen = SCREEN_END;
        announce(`Pertandingan selesai. Skor akhir Senja ${world.state.score.senja}, Bintang ${world.state.score.bintang}.`);
      }
    }
    renderer.draw(world.state, screen, now / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('Sepak Bola Senja. Tekan Enter atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
