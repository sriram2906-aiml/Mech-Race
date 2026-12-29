const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

const player = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 106,
  size: 40,
  maxSpeed: 220,
  acceleration: 900,
  braking: 1250,
  turnRate: 8,
  velocityX: 0,
  velocityY: 0,
  angle: 0,
  walkCycle: 0,
  walkAmount: 0,
  color: "#e56e55",
  accent: "#ffd27a",
};

const rivals = [
  { orbit: -0.75, speed: 0.72, walkCycle: 0, color: "#548eb7", accent: "#85e9e1", scale: 0.88, size: 34 },
  { orbit: 2.85, speed: 0.58, walkCycle: 1.8, color: "#8970b8", accent: "#e3a8ff", scale: 0.88, size: 34 },
];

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
  const targetVelocityX = (horizontal / movementLength) * player.maxSpeed;
  const targetVelocityY = (vertical / movementLength) * player.maxSpeed;
  const velocityDifferenceX = targetVelocityX - player.velocityX;
  const velocityDifferenceY = targetVelocityY - player.velocityY;
  const velocityDifference = Math.hypot(velocityDifferenceX, velocityDifferenceY);
  const maxVelocityChange = (horizontal || vertical ? player.acceleration : player.braking) * deltaSeconds;

  if (velocityDifference <= maxVelocityChange) {
    player.velocityX = targetVelocityX;
    player.velocityY = targetVelocityY;
  } else {
    player.velocityX += (velocityDifferenceX / velocityDifference) * maxVelocityChange;
    player.velocityY += (velocityDifferenceY / velocityDifference) * maxVelocityChange;
  }

  if (horizontal || vertical) {
    const targetAngle = Math.atan2(vertical, horizontal) + Math.PI / 2;
    const angleDifference = Math.atan2(
      Math.sin(targetAngle - player.angle),
      Math.cos(targetAngle - player.angle),
    );
    const maxTurn = player.turnRate * deltaSeconds;
    player.angle += Math.max(-maxTurn, Math.min(maxTurn, angleDifference));
  }

  const speedRatio = Math.min(1, Math.hypot(player.velocityX, player.velocityY) / player.maxSpeed);
  player.walkAmount += (speedRatio - player.walkAmount) * Math.min(1, deltaSeconds * 8);
  if (speedRatio > 0.02) {
    player.walkCycle += deltaSeconds * (4 + speedRatio * 8);
  }

  player.x += player.velocityX * deltaSeconds;
  player.y += player.velocityY * deltaSeconds;
  player.x = Math.max(0, Math.min(canvas.width - player.size, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.size, player.y));
  if (player.x === 0 || player.x === canvas.width - player.size) {
    player.velocityX = 0;
  }
  if (player.y === 0 || player.y === canvas.height - player.size) {
    player.velocityY = 0;
  }

  rivals.forEach((rival) => {
    rival.orbit += rival.speed * deltaSeconds;
    rival.walkCycle += deltaSeconds * 8;
    rival.x = 320 + Math.cos(rival.orbit) * 211 - rival.size / 2;
    rival.y = 200 + Math.sin(rival.orbit) * 114 - rival.size / 2;
    rival.angle = Math.atan2(
      Math.cos(rival.orbit) * 114,
      -Math.sin(rival.orbit) * 211,
    ) + Math.PI / 2;
  });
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

function drawMech(mech, walkAmount = 1) {
  const centerX = mech.x + mech.size / 2;
  const centerY = mech.y + mech.size / 2;
  const step = Math.sin(mech.walkCycle) * 4 * walkAmount;
  const armSwing = Math.sin(mech.walkCycle + Math.PI) * 2.5 * walkAmount;

  context.save();
  context.translate(centerX, centerY);
  context.rotate(mech.angle);
  context.scale(mech.scale || 1, mech.scale || 1);

  context.fillStyle = "rgb(0 0 0 / 42%)";
  context.beginPath();
  context.ellipse(2, 8, 17, 11, 0, 0, Math.PI * 2);
  context.fill();

  context.lineCap = "round";
  context.lineJoin = "round";

  [-1, 1].forEach((side) => {
    const stride = step * side;
    const hipX = side * 5;
    const kneeX = hipX + stride * 0.45;
    const footX = hipX + stride;
    context.strokeStyle = "#18232a";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(hipX, 7);
    context.lineTo(kneeX, 13);
    context.lineTo(footX, 18);
    context.stroke();
    context.strokeStyle = mech.color;
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(hipX, 8);
    context.lineTo(kneeX, 13);
    context.stroke();
    context.fillStyle = "#a9b8b8";
    context.beginPath();
    context.arc(kneeX, 13, 2.3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#1b252a";
    context.beginPath();
    context.moveTo(footX - 4, 17);
    context.lineTo(footX + 3, 17);
    context.lineTo(footX + 5, 20);
    context.lineTo(footX + 4, 22);
    context.lineTo(footX - 5, 22);
    context.lineTo(footX - 6, 20);
    context.closePath();
    context.fill();
    context.fillStyle = mech.accent;
    context.fillRect(footX - 2, 19, 5, 1.5);
  });

  [-1, 1].forEach((side) => {
    const swing = armSwing * side;
    context.strokeStyle = "#202a30";
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(side * 8, -6);
    context.lineTo(side * 12 + swing, -1);
    context.lineTo(side * 11 + swing, 5);
    context.stroke();
    context.strokeStyle = mech.color;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(side * 9, -5);
    context.lineTo(side * 12 + swing, -1);
    context.stroke();
    context.fillStyle = "#a9b8b8";
    context.beginPath();
    context.arc(side * 12 + swing, -1, 2.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#26333a";
    context.fillRect(side * 11 + swing - 2, 4, 4, 4);
    context.fillStyle = mech.accent;
    context.fillRect(side * 11 + swing - 2, 5, 4, 1.5);
  });

  context.fillStyle = "#263139";
  context.beginPath();
  context.moveTo(-8, -9);
  context.lineTo(-11, -7);
  context.lineTo(-13, -3);
  context.lineTo(-10, 2);
  context.lineTo(-7, 1);
  context.lineTo(-6, -6);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(8, -9);
  context.lineTo(11, -7);
  context.lineTo(13, -3);
  context.lineTo(10, 2);
  context.lineTo(7, 1);
  context.lineTo(6, -6);
  context.closePath();
  context.fill();

  context.fillStyle = mech.color;
  context.beginPath();
  context.moveTo(-7, -10);
  context.lineTo(7, -10);
  context.lineTo(9, -6);
  context.lineTo(8, 5);
  context.lineTo(5, 9);
  context.lineTo(-5, 9);
  context.lineTo(-8, 5);
  context.lineTo(-9, -6);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgb(255 255 255 / 42%)";
  context.lineWidth = 1;
  context.stroke();

  context.fillStyle = "rgb(255 255 255 / 20%)";
  context.beginPath();
  context.moveTo(-6, -8);
  context.lineTo(-2, -8);
  context.lineTo(-2, 6);
  context.lineTo(-6, 5);
  context.closePath();
  context.fill();

  context.fillStyle = "#26343a";
  context.fillRect(-4, 7, 8, 4);
  context.fillStyle = "#b9c9c4";
  context.beginPath();
  context.arc(0, 8, 3.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = mech.accent;
  context.beginPath();
  context.arc(0, 8, 1.7, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#303b42";
  context.beginPath();
  context.moveTo(-6, -10);
  context.lineTo(-7, -14);
  context.lineTo(-4, -18);
  context.lineTo(4, -18);
  context.lineTo(7, -14);
  context.lineTo(6, -10);
  context.closePath();
  context.fill();
  context.strokeStyle = "#9caeaa";
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = "#a9ece5";
  context.beginPath();
  context.moveTo(-4, -15);
  context.lineTo(4, -15);
  context.lineTo(5, -12);
  context.lineTo(-5, -12);
  context.closePath();
  context.fill();
  context.fillStyle = mech.accent;
  context.fillRect(-1, -18, 2, 2);
  context.fillStyle = mech.color;
  context.beginPath();
  context.moveTo(-3, -18);
  context.lineTo(-1, -21);
  context.lineTo(1, -18);
  context.closePath();
  context.fill();

  context.restore();
}

function drawMechs() {
  rivals.forEach((rival) => drawMech(rival));
  drawMech(player, player.walkAmount);
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawCircuit();
  drawMechs();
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
