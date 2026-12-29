const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

const player = {
  x: canvas.width / 2 - 15,
  y: canvas.height - 101,
  size: 30,
  speed: 220,
  angle: -Math.PI / 2,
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

  if (horizontal || vertical) {
    player.angle = Math.atan2(vertical, horizontal);
  }
  player.x += horizontal * distance;
  player.y += vertical * distance;
  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
}

function drawTree(x, y, scale = 1) {
  context.fillStyle = "rgb(0 0 0 / 24%)";
  context.beginPath();
  context.ellipse(x + 2 * scale, y + 7 * scale, 10 * scale, 5 * scale, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#31523a";
  context.beginPath();
  context.arc(x, y, 9 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#47784b";
  context.beginPath();
  context.arc(x - 3 * scale, y - 3 * scale, 5 * scale, 0, Math.PI * 2);
  context.fill();
}

function drawStand(x, y, width, height) {
  context.fillStyle = "#182b27";
  context.fillRect(x, y, width, height);
  context.fillStyle = "#a9b5a4";
  context.fillRect(x, y, width, 3);
  for (let row = 0; row < 2; row += 1) {
    for (let seat = 0; seat < 12; seat += 1) {
      context.fillStyle = (seat + row) % 3 === 0 ? "#ee6e60" : "#c5d1bd";
      context.fillRect(x + 6 + seat * 8, y + 6 + row * 6, 4, 3);
    }
  }
}

function drawCircuit() {
  context.fillStyle = "#183a29";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.save();
  context.globalAlpha = 0.16;
  context.strokeStyle = "#90bd7e";
  context.lineWidth = 1;
  for (let x = 14; x < canvas.width; x += 22) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + 38, canvas.height);
    context.stroke();
  }
  context.restore();

  [
    [35, 83, 1],
    [85, 34, 0.8],
    [165, 26, 0.75],
    [470, 27, 0.8],
    [555, 35, 0.9],
    [610, 94, 1],
    [617, 300, 0.9],
    [560, 367, 0.85],
    [475, 377, 0.8],
    [165, 377, 0.8],
    [82, 363, 0.9],
    [29, 300, 0.9],
    [26, 175, 0.8],
  ].forEach(([x, y, scale]) => drawTree(x, y, scale));

  drawStand(247, 13, 146, 24);

  context.save();
  context.shadowColor = "rgb(0 0 0 / 45%)";
  context.shadowBlur = 18;
  context.shadowOffsetY = 8;
  context.beginPath();
  context.ellipse(320, 200, 272, 160, 0, 0, Math.PI * 2);
  context.ellipse(320, 200, 137, 70, 0, 0, Math.PI * 2, true);
  context.fillStyle = "#323b3b";
  context.fill("evenodd");
  context.restore();

  context.beginPath();
  context.ellipse(320, 200, 272, 160, 0, 0, Math.PI * 2);
  context.strokeStyle = "#a9b2a5";
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.ellipse(320, 200, 137, 70, 0, 0, Math.PI * 2);
  context.stroke();

  context.setLineDash([13, 11]);
  context.lineWidth = 9;
  context.lineDashOffset = 0;
  context.strokeStyle = "#f3eee0";
  context.beginPath();
  context.ellipse(320, 200, 267, 155, 0, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.ellipse(320, 200, 142, 75, 0, 0, Math.PI * 2);
  context.stroke();
  context.lineDashOffset = 12;
  context.strokeStyle = "#e96356";
  context.beginPath();
  context.ellipse(320, 200, 267, 155, 0, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.ellipse(320, 200, 142, 75, 0, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  context.beginPath();
  context.ellipse(320, 200, 213, 116, 0, 0, Math.PI * 2);
  context.setLineDash([8, 11]);
  context.strokeStyle = "rgb(230 236 218 / 52%)";
  context.lineWidth = 2;
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = "#23472f";
  context.beginPath();
  context.ellipse(320, 200, 133, 66, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgb(154 190 112 / 17%)";
  context.beginPath();
  context.ellipse(320, 200, 94, 42, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#dfe6d3";
  context.font = "700 10px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText("CIRCUIT 01", 320, 188);
  context.fillStyle = "#9eb49c";
  context.font = "8px system-ui, sans-serif";
  context.fillText("NIGHT RUN  •  2.4 KM", 320, 204);
  context.fillStyle = "#8df0a3";
  context.beginPath();
  context.arc(320, 218, 3, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#f4f0e2";
  context.fillRect(306, 346, 28, 8);
  context.fillStyle = "#26312d";
  for (let stripe = 0; stripe < 4; stripe += 1) {
    context.fillRect(306 + stripe * 7, 346, 4, 8);
  }

  context.fillStyle = "#263a32";
  context.fillRect(5, 177, 29, 46);
  context.fillStyle = "#93c98e";
  context.fillRect(8, 181, 23, 3);
  context.fillStyle = "#b8c5ac";
  context.font = "700 7px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText("PIT", 19, 199);
  context.fillStyle = "#6e8e75";
  context.fillRect(10, 207, 18, 8);
}

function drawCar() {
  const centerX = player.x + player.size / 2;
  const centerY = player.y + player.size / 2;
  context.save();
  context.translate(centerX, centerY);
  context.rotate(player.angle);

  context.fillStyle = "rgb(0 0 0 / 40%)";
  context.beginPath();
  context.ellipse(1, 4, 17, 10, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#141a1a";
  context.fillRect(-10, -11, 6, 4);
  context.fillRect(5, -11, 6, 4);
  context.fillRect(-10, 7, 6, 4);
  context.fillRect(5, 7, 6, 4);

  context.fillStyle = "#e55e50";
  context.beginPath();
  context.moveTo(16, 0);
  context.lineTo(10, -8);
  context.quadraticCurveTo(2, -11, -9, -7);
  context.lineTo(-13, -4);
  context.lineTo(-13, 4);
  context.lineTo(-9, 7);
  context.quadraticCurveTo(2, 11, 10, 8);
  context.closePath();
  context.fill();
  context.strokeStyle = "#ff9b76";
  context.lineWidth = 1;
  context.stroke();

  context.fillStyle = "#a8d7ce";
  context.beginPath();
  context.moveTo(6, -5);
  context.lineTo(1, -6);
  context.lineTo(-5, -5);
  context.lineTo(-7, 0);
  context.lineTo(-5, 5);
  context.lineTo(1, 6);
  context.lineTo(6, 5);
  context.closePath();
  context.fill();

  context.fillStyle = "#fff1bd";
  context.fillRect(11, -5, 2, 3);
  context.fillRect(11, 2, 2, 3);
  context.restore();
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawCircuit();
  drawCar();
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
