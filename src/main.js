import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let game = null;
let lastTime = 0;

/**
 * Resize the canvas to match the viewport and device pixel ratio.
 */
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (game) {
    game.resize(width, height);
  }
}

/**
 * Main animation loop.
 * @param {number} timestamp
 */
function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  game.update(dt);
  game.render(ctx);

  requestAnimationFrame(loop);
}

function init() {
  game = new Game(window.innerWidth, window.innerHeight);
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  lastTime = performance.now();
  requestAnimationFrame(loop);
}

init();
