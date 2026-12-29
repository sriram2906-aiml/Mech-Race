const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

const player = {
  x: canvas.width / 2 - 16,
  y: canvas.height / 2 - 16,
  size: 32,
  speed: 220,
};

const pressedKeys = new Set();
const movementKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "w",
  "a",
  "s",
  "d",
]);

window.addEventListener("keydown", (event) => {
  if (!canvas.matches(":focus")) {
    return;
  }

  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (movementKeys.has(key)) {
    event.preventDefault();
    pressedKeys.add(key);
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  pressedKeys.delete(key);
});

canvas.addEventListener("blur", () => pressedKeys.clear());

function update(deltaSeconds) {
  const horizontal =
    Number(pressedKeys.has("ArrowRight") || pressedKeys.has("d")) -
    Number(pressedKeys.has("ArrowLeft") || pressedKeys.has("a"));
  const vertical =
    Number(pressedKeys.has("ArrowDown") || pressedKeys.has("s")) -
    Number(pressedKeys.has("ArrowUp") || pressedKeys.has("w"));
  const movementLength = Math.hypot(horizontal, vertical) || 1;
  const distance = (player.speed * deltaSeconds) / movementLength;

  player.x += horizontal * distance;
  player.y += vertical * distance;
  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#38bdf8";
  context.fillRect(player.x, player.y, player.size, player.size);
}

let previousFrameTime = 0;
function gameLoop(timestamp) {
  const deltaSeconds = Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;

  update(deltaSeconds);
  draw();
  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
