const LOGICAL_WIDTH = 640;
const LOGICAL_HEIGHT = 400;
const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d", { alpha: false });
let canvasScale = 1;
function resizeCanvas() {
  canvasScale = Math.min(window.devicePixelRatio || 1, 2);
  const backingWidth = Math.round(LOGICAL_WIDTH * canvasScale);
  const backingHeight = Math.round(LOGICAL_HEIGHT * canvasScale);
  if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
    canvas.width = backingWidth;
    canvas.height = backingHeight;
  }
  context.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
}
window.addEventListener("resize", resizeCanvas, { passive: true });
resizeCanvas();
const hud = {
  lap: document.querySelector("#lap-readout"),
  position: document.querySelector("#position-readout"),
  speed: document.querySelector("#speed-readout"),
  time: document.querySelector("#time-readout"),
  surface: document.querySelector("#surface-readout"),
  status: document.querySelector("#race-status"),
  heat: document.querySelector("#heat-readout"),
  heatMeter: document.querySelector("#heat-meter"),
  heatFill: document.querySelector("#heat-meter span"),
  boost: document.querySelector("#boost-state"),
  tutorialPanel: document.querySelector("#tutorial-panel"),
  tutorialStep: document.querySelector("#tutorial-step"),
  tutorialTitle: document.querySelector("#tutorial-title"),
  tutorialInstructions: document.querySelector("#tutorial-instructions"),
  tutorialProgress: document.querySelector("#tutorial-progress"),
  tutorialProgressFill: document.querySelector("#tutorial-progress span"),
  tutorialAction: document.querySelector("#tutorial-action"),
  objectiveLaps: document.querySelector("#objective-laps"),
  objectiveStatus: document.querySelector("#objective-status"),
  lapProgress: document.querySelector("#lap-progress"),
  lapProgressFill: document.querySelector("#lap-progress span"),
  lapProgressReadout: document.querySelector("#lap-progress-readout"),
  drive: document.querySelector("#drive-state"),
  audioToggle: document.querySelector("#audio-toggle"),
  audioStatus: document.querySelector("#audio-status"),
  empReadout: document.querySelector("#emp-readout"),
  empMeter: document.querySelector("#emp-meter"),
  empFill: document.querySelector("#emp-meter span"),
  resultsPanel: document.querySelector("#results-panel"),
  resultsEyebrow: document.querySelector("#results-eyebrow"),
  resultsTitle: document.querySelector("#results-title"),
  resultsMessage: document.querySelector("#results-message"),
  resultsPosition: document.querySelector("#results-position"),
  resultsTime: document.querySelector("#results-time"),
  resultsLaps: document.querySelector("#results-laps"),
  resultsAction: document.querySelector("#results-action"),
  checkpoints: [
    document.querySelector("#checkpoint-1"),
    document.querySelector("#checkpoint-2"),
    document.querySelector("#checkpoint-3"),
  ],
};

const player = {
  x: LOGICAL_WIDTH / 2 - 20,
  y: LOGICAL_HEIGHT - 106,
  size: 40,
  collisionRadius: 20,
  mass: 1.2,
  maxSpeed: 210,
  maxReverseSpeed: 58,
  acceleration: 220,
  reverseAcceleration: 135,
  braking: 360,
  steeringRate: 2.1,
  steeringInput: 0,
  roadGrip: 8,
  grassGrip: 1.7,
  heat: 0,
  maxHeat: 100,
  heatPerSecond: 38,
  coolingPerSecond: 25,
  overheatReset: 30,
  boostSpeedMultiplier: 1.42,
  boostAccelerationMultiplier: 1.8,
  overheated: false,
  boosting: false,
  isBraking: false,
  isAccelerating: false,
  driveState: "idle",
  hazardCooldown: 0,
  empCooldown: 0,
  empPulse: 0,
  empTargets: 0,
  empNoticeTime: 0,
  impactFlash: 0,
  impactCooldown: 0,
  impactNormalX: 0,
  impactNormalY: 0,
  impactStrength: 0,
  forwardSpeed: 0,
  lateralSpeed: 0,
  velocityX: 0,
  velocityY: 0,
  angle: -Math.PI / 2,
  walkCycle: 0,
  walkAmount: 0,
  color: "#e56e55",
  accent: "#ffd27a",
};

const race = {
  currentLap: 0,
  totalLaps: 1,
  startedAt: null,
  lapStartedAt: null,
  finishTime: null,
  finished: false,
  checkpointIndex: 0,
  previousProgress: 0,
  previousX: player.x + player.size / 2,
};
const tutorial = {
  active: true,
  completed: false,
  step: 0,
};
const tutorialSteps = [
  {
    title: "Launch from the grid",
    instructions: "Hold UP / W to accelerate across the checkered start line.",
  },
  {
    title: "Steer through the gates",
    instructions: "Use LEFT / A and RIGHT / D to follow the gates and weave through the alternating pylons.",
  },
  {
    title: "Brake into the bend",
    instructions: "While moving, hold DOWN / S to slow before steering through a corner.",
  },
  {
    title: "Use a heat-limited boost",
    instructions: "On a straight, hold SHIFT + UP / W. Release SHIFT to cool the reactor.",
  },
  {
    title: "Complete the lap",
    instructions: "Stay on asphalt, pass every remaining gate, and cross the finish line.",
  },
];
const finishLine = { x: 320, y: 310, halfWidth: 42 };
const EMP_RADIUS = 112;
const EMP_DISABLE_MILLISECONDS = 3200;
const EMP_PULSE_SECONDS = 0.55;
const EMP_COOLDOWN_SECONDS = 8;

const trackWaypoints = [
  { x: 180, y: 318 },
  { x: 121, y: 317 },
  { x: 86, y: 300 },
  { x: 76, y: 270 },
  { x: 80, y: 236 },
  { x: 101, y: 207 },
  { x: 145, y: 184 },
  { x: 167, y: 145 },
  { x: 195, y: 115 },
  { x: 230, y: 95 },
  { x: 268, y: 82 },
  { x: 305, y: 83 },
  { x: 340, y: 85 },
  { x: 373, y: 77 },
  { x: 405, y: 84 },
  { x: 425, y: 101 },
  { x: 451, y: 127 },
  { x: 477, y: 159 },
  { x: 509, y: 180 },
  { x: 537, y: 201 },
  { x: 553, y: 232 },
  { x: 551, y: 266 },
  { x: 535, y: 294 },
  { x: 506, y: 313 },
  { x: 469, y: 322 },
  { x: 426, y: 320 },
  { x: 384, y: 314 },
  { x: 342, y: 309 },
  { x: 299, y: 311 },
  { x: 254, y: 317 },
  { x: 211, y: 320 },
];

const arenaTrees = [
  { x: 35, y: 83, scale: 1 },
  { x: 85, y: 34, scale: 0.8 },
  { x: 165, y: 26, scale: 0.75 },
  { x: 470, y: 27, scale: 0.8 },
  { x: 555, y: 35, scale: 0.9 },
  { x: 610, y: 94, scale: 1 },
  { x: 617, y: 300, scale: 0.9 },
  { x: 560, y: 367, scale: 0.85 },
  { x: 475, y: 377, scale: 0.8 },
  { x: 165, y: 377, scale: 0.8 },
  { x: 82, y: 363, scale: 0.9 },
  { x: 29, y: 300, scale: 0.9 },
  { x: 26, y: 175, scale: 0.8 },
];
const grandstand = { x: 247, y: 13, width: 146, height: 24 };
const arenaStands = [
  { x: 17, y: 52, width: 96, height: 22 },
  { x: 512, y: 72, width: 88, height: 22 },
];
const arenaLightTowers = [
  { x: 43, y: 133, color: "#78f5e7" },
  { x: 596, y: 128, color: "#f6c76f" },
  { x: 599, y: 344, color: "#78f5e7" },
  { x: 43, y: 344, color: "#f6c76f" },
];
const raceControlBoard = { x: 446, y: 16, width: 168, height: 39 };
const pitBuilding = { x: 5, y: 177, width: 29, height: 46 };
const treeColliders = arenaTrees.map(({ x, y, scale }) => ({
  x,
  y,
  radius: 10 * scale,
}));

const pressedKeys = new Set();
const touchKeys = new Set();
const touchPointers = new Map();
const movementKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "w",
  "a",
  "s",
  "d",
  "Shift",
]);
const audioState = {
  context: null,
  masterGain: null,
  engineGain: null,
  engineFilter: null,
  engineOscillator: null,
  engineSubOscillator: null,
  musicGain: null,
  musicOscillators: [],
  bassGain: null,
  bassOscillator: null,
  lastBeat: -1,
  lastBar: -1,
  graphReady: false,
};
const musicChords = [
  { root: 110, third: 130.81, fifth: 164.81 },
  { root: 98, third: 116.54, fifth: 146.83 },
  { root: 82.41, third: 98, fifth: 123.47 },
  { root: 92.5, third: 110, fifth: 138.59 },
];

function createAudioGraph() {
  const context = audioState.context;
  audioState.masterGain = context.createGain();
  audioState.masterGain.gain.value = 0.4;
  audioState.masterGain.connect(context.destination);

  audioState.engineFilter = context.createBiquadFilter();
  audioState.engineFilter.type = "lowpass";
  audioState.engineFilter.frequency.value = 220;
  audioState.engineFilter.Q.value = 0.7;
  audioState.engineGain = context.createGain();
  audioState.engineGain.gain.value = 0.015;
  audioState.engineFilter.connect(audioState.engineGain);
  audioState.engineGain.connect(audioState.masterGain);

  audioState.engineOscillator = context.createOscillator();
  audioState.engineOscillator.type = "sawtooth";
  audioState.engineOscillator.frequency.value = 42;
  audioState.engineOscillator.connect(audioState.engineFilter);
  audioState.engineOscillator.start();

  audioState.engineSubOscillator = context.createOscillator();
  audioState.engineSubOscillator.type = "triangle";
  audioState.engineSubOscillator.frequency.value = 21;
  audioState.engineSubOscillator.connect(audioState.engineFilter);
  audioState.engineSubOscillator.start();

  audioState.musicGain = context.createGain();
  audioState.musicGain.gain.value = 0.075;
  audioState.musicGain.connect(audioState.masterGain);
  audioState.musicOscillators = ["sine", "triangle", "sine"].map((type, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = musicChords[0][["root", "third", "fifth"][index]];
    oscillator.connect(audioState.musicGain);
    oscillator.start();
    return oscillator;
  });

  audioState.bassGain = context.createGain();
  audioState.bassGain.gain.value = 0.07;
  audioState.bassGain.connect(audioState.masterGain);
  audioState.bassOscillator = context.createOscillator();
  audioState.bassOscillator.type = "sine";
  audioState.bassOscillator.frequency.value = musicChords[0].root / 2;
  audioState.bassOscillator.connect(audioState.bassGain);
  audioState.bassOscillator.start();
}

function playAudioPulse(frequency, duration, volume, type) {
  const context = audioState.context;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioState.masterGain);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function updateAudio() {
  const context = audioState.context;
  if (!context || context.state !== "running" || !audioState.graphReady) {
    return;
  }

  const now = context.currentTime;
  const speedRatio = Math.min(1, Math.abs(player.forwardSpeed) / player.maxSpeed);
  const enginePitch = Math.max(
    28,
    42 +
      speedRatio * 92 +
      (player.isAccelerating ? 12 : 0) +
      (player.boosting ? 30 : 0) -
      (player.isBraking ? 8 : 0),
  );
  audioState.engineOscillator.frequency.setTargetAtTime(enginePitch, now, 0.08);
  audioState.engineSubOscillator.frequency.setTargetAtTime(enginePitch / 2, now, 0.08);
  audioState.engineFilter.frequency.setTargetAtTime(220 + speedRatio * 920, now, 0.12);
  audioState.engineGain.gain.setTargetAtTime(
    0.015 + speedRatio * 0.045 + (player.boosting ? 0.025 : 0),
    now,
    0.12,
  );

  const beatDuration = 60 / 104;
  const beat = Math.floor(now / beatDuration);
  if (beat !== audioState.lastBeat) {
    audioState.lastBeat = beat;
    if (beat % 4 === 0) {
      playAudioPulse(62, 0.19, 0.055, "sine");
    } else if (beat % 4 === 2) {
      playAudioPulse(48, 0.15, 0.035, "sine");
    } else if (beat % 2 === 1) {
      playAudioPulse(1100, 0.045, 0.009, "triangle");
    }
  }

  const bar = Math.floor(beat / 4);
  if (bar !== audioState.lastBar) {
    audioState.lastBar = bar;
    const chord = musicChords[bar % musicChords.length];
    ["root", "third", "fifth"].forEach((note, index) => {
      audioState.musicOscillators[index].frequency.setTargetAtTime(
        chord[note],
        now,
        0.3,
      );
    });
    audioState.bassOscillator.frequency.setTargetAtTime(chord.root / 2, now, 0.25);
  }
}

function resetAudioGraph() {
  audioState.masterGain = null;
  audioState.engineGain = null;
  audioState.engineFilter = null;
  audioState.engineOscillator = null;
  audioState.engineSubOscillator = null;
  audioState.musicGain = null;
  audioState.musicOscillators = [];
  audioState.bassGain = null;
  audioState.bassOscillator = null;
  audioState.graphReady = false;
  audioState.lastBeat = -1;
  audioState.lastBar = -1;
}

async function enableAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    hud.audioStatus.textContent = "Audio is not supported by this browser.";
    return;
  }

  try {
    if (!audioState.context) {
      audioState.context = new AudioContextConstructor();
    }
    if (!audioState.graphReady) {
      createAudioGraph();
      audioState.graphReady = true;
    }
    await audioState.context.resume();
    if (audioState.context.state !== "running") {
      hud.audioToggle.textContent = "Resume audio";
      hud.audioToggle.setAttribute("aria-pressed", "false");
      hud.audioStatus.textContent = "Audio is paused by the browser. Activate Resume audio to continue.";
      return;
    }
    audioState.lastBeat = -1;
    audioState.lastBar = -1;
    hud.audioToggle.textContent = "Mute audio";
    hud.audioToggle.setAttribute("aria-pressed", "true");
    hud.audioStatus.textContent = "Engine sounds and background music are on.";
  } catch (error) {
    hud.audioToggle.textContent = "Retry audio";
    hud.audioToggle.setAttribute("aria-pressed", "false");
    hud.audioStatus.textContent = `Audio could not start: ${error.message}`;
  }
}

async function disableAudio() {
  try {
    await audioState.context.close();
    audioState.context = null;
    resetAudioGraph();
    hud.audioToggle.textContent = "Enable audio";
    hud.audioToggle.setAttribute("aria-pressed", "false");
    hud.audioStatus.textContent = "Sound is off. Enable audio for mech engine sounds and background music.";
  } catch (error) {
    hud.audioStatus.textContent = `Audio could not be muted: ${error.message}`;
  }
}

hud.audioToggle.addEventListener("click", async () => {
  hud.audioToggle.disabled = true;
  if (audioState.context && audioState.context.state === "running") {
    await disableAudio();
  } else {
    await enableAudio();
  }
  hud.audioToggle.disabled = false;
});

function sampleClosedTrack(waypoints, stepsPerSegment = 8) {
  const samples = [];
  for (let index = 0; index < waypoints.length; index += 1) {
    const previous = waypoints[(index - 1 + waypoints.length) % waypoints.length];
    const start = waypoints[index];
    const end = waypoints[(index + 1) % waypoints.length];
    const next = waypoints[(index + 2) % waypoints.length];

    for (let step = 0; step < stepsPerSegment; step += 1) {
      const t = step / stepsPerSegment;
      const tSquared = t * t;
      const tCubed = tSquared * t;
      const interpolate = (a, b, c, d) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * tSquared +
          (-a + 3 * b - 3 * c + d) * tCubed);

      samples.push({
        x: interpolate(previous.x, start.x, end.x, next.x),
        y: interpolate(previous.y, start.y, end.y, next.y),
      });
    }
  }
  return samples;
}

const trackSamples = sampleClosedTrack(trackWaypoints);
const trackSegmentLengths = trackSamples.map((point, index) => {
  const next = trackSamples[(index + 1) % trackSamples.length];
  return Math.hypot(next.x - point.x, next.y - point.y);
});
const trackLength = trackSegmentLengths.reduce((total, length) => total + length, 0);
const finishLineProgress = getNearestTrackPosition(finishLine.x, finishLine.y).progress;
const checkpointDistances = [0.25, 0.5, 0.75].map((fraction) => trackLength * fraction);
const trackHazards = [
  {
    distance: (finishLineProgress + trackLength * 0.36) % trackLength,
    phase: 0,
    disabledUntil: 0,
  },
  {
    distance: (finishLineProgress + trackLength * 0.72) % trackLength,
    phase: 3200,
    disabledUntil: 0,
  },
];
const chicaneProgress = getNearestTrackPosition(268, 82).progress;
const trackObstacles = [
  {
    distance: (chicaneProgress - 105 + trackLength) % trackLength,
    lateralOffset: 20,
    radius: 5,
    color: "#ffd27a",
    disabledUntil: 0,
  },
  {
    distance: (chicaneProgress - 35 + trackLength) % trackLength,
    lateralOffset: -20,
    radius: 5,
    color: "#72e8dc",
    disabledUntil: 0,
  },
  {
    distance: (chicaneProgress + 35) % trackLength,
    lateralOffset: 20,
    radius: 5,
    color: "#ffd27a",
    disabledUntil: 0,
  },
  {
    distance: (chicaneProgress + 105) % trackLength,
    lateralOffset: -20,
    radius: 5,
    color: "#72e8dc",
    disabledUntil: 0,
  },
];
const movingHazards = [
  {
    gridDistance: (finishLineProgress + trackLength * 0.17) % trackLength,
    speed: 58,
    sway: 15,
    swayFrequency: 0.0015,
    phase: 1.1,
    size: 24,
    collisionRadius: 13,
    mass: 6,
    color: "#ee6b52",
    accent: "#ffd27a",
    disabledUntil: 0,
  },
  {
    gridDistance: (finishLineProgress + trackLength * 0.63) % trackLength,
    speed: 72,
    sway: 18,
    swayFrequency: 0.0012,
    phase: 3.4,
    size: 24,
    collisionRadius: 13,
    mass: 6,
    color: "#b968d0",
    accent: "#f3a5ff",
    disabledUntil: 0,
  },
];
const rivals = [
  {
    gridDistance: (finishLineProgress - 85 + trackLength) % trackLength,
    raceMaxSpeed: 178,
    tutorialMaxSpeed: 142,
    acceleration: 220,
    steeringRate: 2.45,
    walkCycle: 0,
    color: "#548eb7",
    accent: "#85e9e1",
    scale: 0.88,
    size: 34,
    collisionRadius: 17,
    mass: 1,
  },
  {
    gridDistance: (finishLineProgress - 165 + trackLength) % trackLength,
    raceMaxSpeed: 190,
    tutorialMaxSpeed: 150,
    acceleration: 245,
    steeringRate: 2.65,
    walkCycle: 1.8,
    color: "#8970b8",
    accent: "#e3a8ff",
    scale: 0.88,
    size: 34,
    collisionRadius: 17,
    mass: 1,
  },
];

function getTrackPosition(distance) {
  let remaining = ((distance % trackLength) + trackLength) % trackLength;
  for (let index = 0; index < trackSamples.length; index += 1) {
    const segmentLength = trackSegmentLengths[index];
    if (remaining <= segmentLength) {
      const start = trackSamples[index];
      const end = trackSamples[(index + 1) % trackSamples.length];
      const progress = remaining / segmentLength;
      return {
        x: start.x + (end.x - start.x) * progress,
        y: start.y + (end.y - start.y) * progress,
        angle: Math.atan2(end.y - start.y, end.x - start.x) + Math.PI / 2,
      };
    }
    remaining -= segmentLength;
  }
  return trackSamples[0];
}

function getNearestTrackPosition(x, y) {
  let nearestDistance = Infinity;
  let progress = 0;
  let distanceAlongTrack = 0;

  for (let index = 0; index < trackSamples.length; index += 1) {
    const start = trackSamples[index];
    const end = trackSamples[(index + 1) % trackSamples.length];
    const segmentLength = trackSegmentLengths[index];
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const progressOnSegment = Math.max(
      0,
      Math.min(1, ((x - start.x) * deltaX + (y - start.y) * deltaY) / (segmentLength * segmentLength)),
    );
    const nearestX = start.x + deltaX * progressOnSegment;
    const nearestY = start.y + deltaY * progressOnSegment;
    const distance = Math.hypot(x - nearestX, y - nearestY);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      progress = distanceAlongTrack + segmentLength * progressOnSegment;
    }
    distanceAlongTrack += segmentLength;
  }

  return { distance: nearestDistance, progress };
}

function getTrackObstaclePosition(obstacle) {
  const position = getTrackPosition(obstacle.distance);
  return {
    x: position.x + Math.cos(position.angle) * obstacle.lateralOffset,
    y: position.y + Math.sin(position.angle) * obstacle.lateralOffset,
    angle: position.angle,
  };
}

function getRivalAvoidanceOffset(progress, lookAhead, timestamp) {
  let nearestObstacle = null;
  let nearestDistance = lookAhead;
  trackObstacles.forEach((obstacle) => {
    if (obstacle.disabledUntil > timestamp) {
      return;
    }
    const distanceAhead = (obstacle.distance - progress + trackLength) % trackLength;
    if (distanceAhead > 0 && distanceAhead < nearestDistance) {
      nearestDistance = distanceAhead;
      nearestObstacle = obstacle;
    }
  });
  return nearestObstacle ? -Math.sign(nearestObstacle.lateralOffset) * 12 : 0;
}

function isTrackHazardActive(hazard, timestamp) {
  return hazard.disabledUntil <= timestamp && ((timestamp + hazard.phase) % 8000) < 3600;
}

function getActiveTrackHazard(progress, trackDistance, timestamp) {
  if (trackDistance > 28) {
    return null;
  }
  return trackHazards.find((hazard) => {
    if (!isTrackHazardActive(hazard, timestamp)) {
      return false;
    }
    const difference = Math.abs(progress - hazard.distance);
    const distanceAlongTrack = Math.min(difference, trackLength - difference);
    return distanceAlongTrack <= 16;
  }) || null;
}

function updateBoostHeat(mech, boostRequested, boostHeld, deltaSeconds) {
  if (mech.overheated) {
    mech.heat = Math.max(0, mech.heat - mech.coolingPerSecond * deltaSeconds);
    if (mech.heat <= mech.overheatReset && !boostHeld) {
      mech.overheated = false;
    }
  } else if (boostRequested) {
    mech.heat = Math.min(
      mech.maxHeat,
      mech.heat + mech.heatPerSecond * deltaSeconds,
    );
    if (mech.heat >= mech.maxHeat) {
      mech.overheated = true;
    }
  } else {
    mech.heat = Math.max(0, mech.heat - mech.coolingPerSecond * deltaSeconds);
  }
  mech.boosting = boostRequested && !mech.overheated;
}

function initializeRivals() {
  rivals.forEach((rival) => {
    rival.distance = rival.gridDistance;
    const position = getTrackPosition(rival.distance);
    rival.maxSpeed = tutorial.active ? rival.tutorialMaxSpeed : rival.raceMaxSpeed;
    rival.x = position.x - rival.size / 2;
    rival.y = position.y - rival.size / 2;
    rival.angle = position.angle;
    rival.forwardSpeed = 0;
    rival.lateralSpeed = 0;
    rival.velocityX = 0;
    rival.velocityY = 0;
    rival.braking = 360;
    rival.roadGrip = 7.5;
    rival.grassGrip = 1.8;
    rival.heat = 0;
    rival.maxHeat = 100;
    rival.heatPerSecond = 34;
    rival.coolingPerSecond = 30;
    rival.overheatReset = 30;
    rival.boostSpeedMultiplier = 1.24;
    rival.boostAccelerationMultiplier = 1.6;
    rival.overheated = false;
    rival.boosting = false;
    rival.isBraking = false;
    rival.isAccelerating = false;
    rival.walkAmount = 0;
    rival.started = false;
    rival.finished = false;
    rival.finishTime = null;
    rival.currentLap = 0;
    rival.checkpointIndex = 0;
    rival.hazardCooldown = 0;
    rival.impactFlash = 0;
    rival.impactCooldown = 0;
    rival.impactNormalX = 0;
    rival.impactNormalY = 0;
    rival.impactStrength = 0;
    rival.previousX = position.x;
    rival.previousProgress =
      (rival.distance - finishLineProgress + trackLength) % trackLength;
  });
}

initializeRivals();

function initializeMovingHazards() {
  movingHazards.forEach((hazard) => {
    hazard.distance = hazard.gridDistance;
    const position = getTrackPosition(hazard.distance);
    const lateralOffset = Math.sin(hazard.phase) * hazard.sway;
    hazard.x = position.x + Math.cos(position.angle) * lateralOffset - hazard.size / 2;
    hazard.y = position.y + Math.sin(position.angle) * lateralOffset - hazard.size / 2;
    hazard.angle = position.angle;
    hazard.velocityX = 0;
    hazard.velocityY = 0;
    hazard.walkCycle = 0;
    hazard.disabledUntil = 0;
  });
}

function updateMovingHazards(deltaSeconds, timestamp) {
  movingHazards.forEach((hazard) => {
    if (hazard.disabledUntil > timestamp) {
      hazard.velocityX = 0;
      hazard.velocityY = 0;
      return;
    }
    const previousX = hazard.x + hazard.size / 2;
    const previousY = hazard.y + hazard.size / 2;
    hazard.distance = (hazard.distance + hazard.speed * deltaSeconds) % trackLength;
    const position = getTrackPosition(hazard.distance);
    const lateralOffset =
      Math.sin(timestamp * hazard.swayFrequency + hazard.phase) * hazard.sway;
    const nextX = position.x + Math.cos(position.angle) * lateralOffset;
    const nextY = position.y + Math.sin(position.angle) * lateralOffset;
    hazard.x = nextX - hazard.size / 2;
    hazard.y = nextY - hazard.size / 2;
    hazard.angle = position.angle;
    hazard.velocityX = deltaSeconds > 0 ? (nextX - previousX) / deltaSeconds : 0;
    hazard.velocityY = deltaSeconds > 0 ? (nextY - previousY) / deltaSeconds : 0;
    hazard.walkCycle += deltaSeconds * 7;
  });
}

initializeMovingHazards();

function renderTutorial() {
  const completed = tutorial.completed;
  const step = tutorialSteps[tutorial.step];
  const progress = completed ? tutorialSteps.length : tutorial.step;
  hud.tutorialStep.textContent = completed
    ? "TUTORIAL COMPLETE"
    : `STEP ${tutorial.step + 1} / ${tutorialSteps.length}`;
  hud.tutorialTitle.textContent = completed ? "You cleared the circuit" : step.title;
  hud.tutorialInstructions.textContent = completed
    ? "You are ready for a full three-lap race."
    : step.instructions;
  hud.tutorialProgress.setAttribute("aria-valuenow", String(progress));
  hud.tutorialProgressFill.style.width = `${(progress / tutorialSteps.length) * 100}%`;
  hud.tutorialAction.textContent = completed
    ? "Start full 3-lap race"
    : "Skip tutorial · start full race";
}

function renderRaceBriefing() {
  const raceMode = tutorial.active || tutorial.completed
    ? "the beginner tutorial"
    : "the race";
  const lapLabel = race.totalLaps === 1 ? "lap" : "laps";
  hud.objectiveLaps.textContent = `Complete ${race.totalLaps} ${lapLabel} in ${raceMode}.`;
}

function updateObjectiveStatus() {
  let objective;
  if (race.finished) {
    objective = `Race complete — final position ${hud.position.textContent}.`;
  } else if (race.startedAt === null) {
    objective = "Next: cross the checkered start line to begin.";
  } else if (race.checkpointIndex < checkpointDistances.length) {
    objective = `Lap ${race.currentLap} of ${race.totalLaps} · next: pass checkpoint ${race.checkpointIndex + 1} of ${checkpointDistances.length}.`;
  } else {
    objective = `Lap ${race.currentLap} of ${race.totalLaps} · all checkpoints cleared; cross the finish line.`;
  }
  if (hud.objectiveStatus.textContent !== objective) {
    hud.objectiveStatus.textContent = objective;
  }
}

function resetRace(totalLaps) {
  pressedKeys.clear();
  clearTouchControls();
  hud.tutorialPanel.hidden = !tutorial.active;
  race.currentLap = 0;
  race.totalLaps = totalLaps;
  race.startedAt = null;
  race.lapStartedAt = null;
  race.finishTime = null;
  race.finished = false;
  hud.resultsPanel.hidden = true;
  hud.resultsPanel.classList.remove("is-victory");
  hud.resultsPanel.classList.remove("is-failure");
  race.checkpointIndex = 0;
  race.previousProgress = 0;
  player.x = LOGICAL_WIDTH / 2 - player.size / 2;
  player.y = LOGICAL_HEIGHT - 106;
  player.forwardSpeed = 0;
  player.lateralSpeed = 0;
  player.steeringInput = 0;
  player.velocityX = 0;
  player.velocityY = 0;
  player.angle = -Math.PI / 2;
  player.heat = 0;
  player.overheated = false;
  player.boosting = false;
  player.isBraking = false;
  player.isAccelerating = false;
  player.driveState = "idle";
  player.hazardCooldown = 0;
  player.empCooldown = 0;
  player.empPulse = 0;
  player.empTargets = 0;
  player.empNoticeTime = 0;
  player.impactFlash = 0;
  player.impactCooldown = 0;
  player.impactNormalX = 0;
  player.impactNormalY = 0;
  player.impactStrength = 0;
  player.walkAmount = 0;
  player.walkCycle = 0;
  trackHazards.forEach((hazard) => {
    hazard.disabledUntil = 0;
  });
  trackObstacles.forEach((obstacle) => {
    obstacle.disabledUntil = 0;
  });
  race.previousX = player.x + player.size / 2;
  initializeRivals();
  initializeMovingHazards();
  renderRaceBriefing();
  canvas.focus();
}

function restartRace() {
  const totalLaps = race.totalLaps;
  if (totalLaps === 1) {
    tutorial.active = true;
    tutorial.completed = false;
    tutorial.step = 0;
    renderTutorial();
  } else {
    tutorial.active = false;
    tutorial.completed = false;
  }
  resetRace(totalLaps);
}

function advanceTutorial() {
  if (!tutorial.active) {
    return;
  }
  tutorial.step += 1;
  if (tutorial.step >= tutorialSteps.length) {
    tutorial.active = false;
    tutorial.completed = true;
  }
  renderTutorial();
  renderRaceBriefing();
}

function updateTutorial(throttle, speedBeforeControl) {
  if (!tutorial.active) {
    return;
  }
  if (tutorial.step === 0 && race.startedAt !== null) {
    advanceTutorial();
  } else if (tutorial.step === 1 && race.checkpointIndex > 0) {
    advanceTutorial();
  } else if (
    tutorial.step === 2 &&
    throttle < 0 &&
    speedBeforeControl > 25
  ) {
    advanceTutorial();
  } else if (tutorial.step === 3 && player.boosting) {
    advanceTutorial();
  } else if (tutorial.step === 4 && race.finished) {
    advanceTutorial();
  }
}

hud.tutorialAction.addEventListener("click", () => {
  if (tutorial.active) {
    tutorial.active = false;
    resetRace(3);
  } else if (tutorial.completed) {
    tutorial.completed = false;
    resetRace(3);
  }
});

hud.resultsAction.addEventListener("click", () => {
  if (race.totalLaps === 1) {
    tutorial.completed = false;
    resetRace(3);
  } else {
    restartRace();
  }
});

renderTutorial();
renderRaceBriefing();

function formatRaceTime(milliseconds) {
  const tenths = Math.floor(Math.max(0, milliseconds) / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor(tenths / 10) % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths % 10}`;
}

function showRaceResults() {
  const tutorialRun = race.totalLaps === 1;
  const playerWon = hud.position.textContent.startsWith("P1");
  const playerLost =
    hud.position.textContent === `P${rivals.length + 1} / ${rivals.length + 1}`;
  hud.resultsPanel.classList.toggle("is-victory", playerWon && !tutorialRun);
  hud.resultsPanel.classList.toggle("is-failure", playerLost && !tutorialRun);
  hud.resultsEyebrow.textContent = tutorialRun
    ? "TUTORIAL COMPLETE"
    : playerWon
      ? "CHECKERED FLAG · FIRST PLACE"
      : playerLost
        ? "LAST PLACE · RACE FAILED"
        : "CHECKERED FLAG";
  hud.resultsTitle.textContent = tutorialRun
    ? "CIRCUIT CLEARED"
    : playerWon
      ? "VICTORY"
      : playerLost
        ? "GAME OVER"
        : "RACE COMPLETE";
  hud.resultsMessage.textContent = tutorialRun
    ? "You completed the beginner lap. Ready to take on the full three-lap race?"
    : playerWon
      ? "You took first place on Circuit 01. The arena is yours."
      : playerLost
        ? "The rivals claimed the podium. Reset and race again to fight for a place."
        : `You finished ${hud.position.textContent} on Circuit 01. Take another run and chase the podium.`;
  hud.resultsPosition.textContent = hud.position.textContent;
  hud.resultsTime.textContent = formatRaceTime(race.finishTime);
  hud.resultsLaps.textContent = `${race.totalLaps} ${race.totalLaps === 1 ? "lap" : "laps"}`;
  hud.resultsAction.textContent = tutorialRun
    ? "Start full 3-lap race"
    : playerLost
      ? "Retry race"
      : "Replay race";
  hud.resultsPanel.hidden = false;
  hud.resultsAction.focus();
}

function traceTrackPath(points) {
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index].x, points[index].y);
  }
  context.closePath();
}

function offsetTrack(points, offset) {
  return points.map((point, index) => {
    const previous = points[(index - 1 + points.length) % points.length];
    const next = points[(index + 1) % points.length];
    const tangentX = next.x - previous.x;
    const tangentY = next.y - previous.y;
    const tangentLength = Math.hypot(tangentX, tangentY) || 1;
    return {
      x: point.x - (tangentY / tangentLength) * offset,
      y: point.y + (tangentX / tangentLength) * offset,
    };
  });
}

function drawKerb(points) {
  context.setLineDash([12, 10]);
  context.lineWidth = 5;
  context.lineDashOffset = 0;
  context.strokeStyle = "#f3eee0";
  traceTrackPath(points);
  context.stroke();
  context.lineDashOffset = 11;
  context.strokeStyle = "#e96356";
  traceTrackPath(points);
  context.stroke();
  context.setLineDash([]);
}

function drawRaceCheckpoints() {
  checkpointDistances.forEach((distance, index) => {
    const position = getTrackPosition(finishLineProgress + distance);
    const active = !race.finished && index === race.checkpointIndex;
    const color = active ? "#69f4e3" : index < race.checkpointIndex ? "#4c9f8c" : "#8df0a3";
    context.save();
    context.translate(position.x, position.y);
    context.rotate(position.angle);
    context.globalAlpha = active ? 1 : 0.62;
    context.shadowColor = color;
    context.shadowBlur = active ? 11 : 4;
    context.strokeStyle = color;
    context.lineWidth = active ? 3 : 2;
    context.setLineDash(active ? [] : [5, 5]);
    context.beginPath();
    context.moveTo(-31, 0);
    context.lineTo(31, 0);
    context.moveTo(-31, -8);
    context.lineTo(-31, 7);
    context.lineTo(-27, 11);
    context.moveTo(31, -8);
    context.lineTo(31, 7);
    context.lineTo(27, 11);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = color;
    context.font = "700 7px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(`GATE ${index + 1}`, 0, -5);
    context.restore();
  });
}

function isControlPressed(key) {
  return pressedKeys.has(key) || touchKeys.has(key);
}

function releaseTouchPointer(event) {
  const control = touchPointers.get(event.pointerId);
  if (!control) {
    return;
  }
  touchPointers.delete(event.pointerId);
  const stillPressed = Array.from(touchPointers.values()).some(
    (active) => active.key === control.key,
  );
  if (!stillPressed) {
    touchKeys.delete(control.key);
  }
  control.button.setAttribute("aria-pressed", String(stillPressed));
}

function clearTouchControls() {
  touchPointers.forEach(({ button }) => {
    button.setAttribute("aria-pressed", "false");
  });
  touchPointers.clear();
  touchKeys.clear();
}

function configureTouchControls() {
  document.querySelectorAll("[data-drive-key]").forEach((button) => {
    const key = button.dataset.driveKey;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (button.setPointerCapture) {
        button.setPointerCapture(event.pointerId);
      }
      touchPointers.set(event.pointerId, { key, button });
      touchKeys.add(key);
      button.setAttribute("aria-pressed", "true");
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => {
      button.addEventListener(type, releaseTouchPointer);
    });
    button.addEventListener("click", (event) => {
      if (event.detail !== 0) {
        return;
      }
      touchKeys.add(key);
      button.setAttribute("aria-pressed", "true");
      window.setTimeout(() => {
        const stillPressed = Array.from(touchPointers.values()).some(
          (active) => active.key === key,
        );
        if (!stillPressed) {
          touchKeys.delete(key);
        }
        button.setAttribute("aria-pressed", String(stillPressed));
      }, 160);
    });
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  document.querySelectorAll("[data-drive-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.driveAction === "emp") {
        activateEmp(performance.now());
      } else if (button.dataset.driveAction === "restart") {
        restartRace();
      }
    });
  });
}

configureTouchControls();

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === "e" && canvas.matches(":focus")) {
    event.preventDefault();
    if (!event.repeat) {
      activateEmp(performance.now());
    }
    return;
  }
  if (
    key === "r" &&
    (canvas.matches(":focus") || !hud.resultsPanel.hidden)
  ) {
    event.preventDefault();
    restartRace();
    return;
  }

  if (!canvas.matches(":focus")) {
    return;
  }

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
window.addEventListener("blur", () => {
  pressedKeys.clear();
  clearTouchControls();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pressedKeys.clear();
    clearTouchControls();
  }
});

function updateRaceHud(timestamp, onTrack, inSurgeZone, loopProgress) {
  const elapsed = race.startedAt === null
    ? 0
    : race.finished
      ? race.finishTime
      : timestamp - race.startedAt;

  hud.lap.textContent = race.currentLap ? `${race.currentLap} / ${race.totalLaps}` : "READY";
  const raceProgress = race.finished
    ? 1
    : race.startedAt === null
      ? 0
      : ((race.currentLap - 1 + loopProgress) / race.totalLaps);
  const progressPercent = Math.round(Math.max(0, Math.min(1, raceProgress)) * 100);
  hud.lapProgress.setAttribute("aria-valuenow", String(progressPercent));
  hud.lapProgressFill.style.width = `${progressPercent}%`;
  hud.lapProgressReadout.textContent = race.finished
    ? "FINISH · 100% COMPLETE"
    : race.startedAt === null
      ? "GRID · 0% COMPLETE"
      : `LAP ${race.currentLap}/${race.totalLaps} · ${progressPercent}% RACE`;
  hud.checkpoints.forEach((checkpoint, index) => {
    const passed = race.finished || (race.startedAt !== null && index < race.checkpointIndex);
    const current =
      race.startedAt !== null &&
      !race.finished &&
      index === race.checkpointIndex;
    checkpoint.classList.toggle("is-complete", passed);
    checkpoint.classList.toggle("is-current", current);
    checkpoint.setAttribute(
      "aria-label",
      passed
        ? `Checkpoint ${index + 1} passed this lap`
        : current
          ? `Next checkpoint ${index + 1}`
          : race.startedAt === null
            ? `Checkpoint ${index + 1} awaiting start`
            : `Checkpoint ${index + 1} ahead`,
    );
    if (current) {
      checkpoint.setAttribute("aria-current", "step");
    } else {
      checkpoint.removeAttribute("aria-current");
    }
  });
  if (race.startedAt === null) {
    hud.position.textContent = "GRID";
  } else {
    const playerPosition = getNearestTrackPosition(
      player.x + player.size / 2,
      player.y + player.size / 2,
    );
    const playerProgress =
      (playerPosition.progress - finishLineProgress + trackLength) % trackLength;
    const racers = [
      {
        distance: race.finished
          ? race.totalLaps * trackLength
          : (race.currentLap - 1) * trackLength + playerProgress,
        player: true,
        finished: race.finished,
        finishTime: race.finishTime,
      },
      ...rivals.map((rival) => {
        const progress =
          (rival.distance - finishLineProgress + trackLength) % trackLength;
        return {
          distance: rival.finished
            ? race.totalLaps * trackLength
            : rival.started
              ? (rival.currentLap - 1) * trackLength + progress
              : progress - trackLength,
          player: false,
          finished: rival.finished,
          finishTime: rival.finishTime,
        };
      }),
    ];
    racers.sort((first, second) => {
      if (first.finished !== second.finished) {
        return first.finished ? -1 : 1;
      }
      if (first.finished) {
        return first.finishTime - second.finishTime;
      }
      return second.distance - first.distance;
    });
    hud.position.textContent = `P${racers.findIndex((racer) => racer.player) + 1} / ${racers.length}`;
  }
  hud.speed.textContent = String(Math.round(Math.abs(player.forwardSpeed) * (240 / player.maxSpeed)));
  hud.time.textContent = formatRaceTime(elapsed);
  hud.surface.textContent = inSurgeZone ? "SURGE" : onTrack ? "ASPHALT" : "GRASS";
  const heat = Math.round(player.heat);
  hud.heat.textContent = String(heat);
  hud.heatMeter.setAttribute("aria-valuenow", String(heat));
  hud.heatFill.style.width = `${player.heat}%`;
  hud.heatMeter.classList.toggle("is-hot", player.heat >= 75);
  hud.heatMeter.classList.toggle("is-overheated", player.overheated);
  hud.heatMeter.parentElement.classList.toggle("is-hot", player.heat >= 75);
  hud.heatMeter.parentElement.classList.toggle("is-boosting", player.boosting);
  hud.heatMeter.parentElement.classList.toggle("is-overheated", player.overheated);
  const empCharge = Math.round(
    (1 - player.empCooldown / EMP_COOLDOWN_SECONDS) * 100,
  );
  hud.empReadout.textContent = race.startedAt === null
    ? "GRID"
    : player.empNoticeTime > 0
      ? player.empTargets > 0
        ? `${player.empTargets} OFFLINE`
        : "NO TARGET"
      : player.empCooldown > 0
        ? `RECHARGE ${Math.ceil(player.empCooldown)}s`
        : "READY · E";
  hud.empMeter.setAttribute("aria-valuenow", String(empCharge));
  hud.empFill.style.width = `${empCharge}%`;
  hud.empMeter.parentElement.classList.toggle(
    "is-ready",
    race.startedAt !== null && player.empCooldown <= 0,
  );
  hud.drive.textContent = player.driveState === "accelerate"
    ? "ACCEL"
    : player.driveState.toUpperCase();
  hud.drive.parentElement.dataset.state = player.driveState;
  hud.boost.textContent = player.overheated
    ? "LOCKED"
    : player.boosting
      ? "BOOST"
      : player.heat >= 75
        ? "HOT"
        : "READY";

  if (race.finished) {
    hud.status.textContent = `FINISH • ${formatRaceTime(race.finishTime)}`;
  } else if (race.startedAt !== null) {
    const surfaceStatus = inSurgeZone
      ? "ACTIVE SURGE • SLOWDOWN"
      : onTrack
        ? "ON CIRCUIT"
        : "OFF-TRACK • LOW GRIP";
    hud.status.textContent = `LAP ${race.currentLap} / ${race.totalLaps} • GATES ${race.checkpointIndex}/${checkpointDistances.length} • ${surfaceStatus}`;
  } else {
    hud.status.textContent = "READY • CROSS THE START LINE TO BEGIN";
  }
  updateObjectiveStatus();
  if (race.finished && hud.resultsPanel.hidden) {
    showRaceResults();
  }
}

function activateEmp(timestamp) {
  if (race.startedAt === null || race.finished || player.empCooldown > 0) {
    return;
  }

  const centerX = player.x + player.size / 2;
  const centerY = player.y + player.size / 2;
  const radiusSquared = EMP_RADIUS * EMP_RADIUS;
  const disabledUntil = timestamp + EMP_DISABLE_MILLISECONDS;
  let disabledCount = 0;
  const disableIfNearby = (targetX, targetY, target) => {
    const deltaX = centerX - targetX;
    const deltaY = centerY - targetY;
    if (deltaX * deltaX + deltaY * deltaY > radiusSquared) {
      return;
    }
    target.disabledUntil = Math.max(target.disabledUntil, disabledUntil);
    disabledCount += 1;
  };

  movingHazards.forEach((hazard) => {
    disableIfNearby(
      hazard.x + hazard.size / 2,
      hazard.y + hazard.size / 2,
      hazard,
    );
    if (hazard.disabledUntil > timestamp) {
      hazard.velocityX = 0;
      hazard.velocityY = 0;
    }
  });
  trackObstacles.forEach((obstacle) => {
    const position = getTrackObstaclePosition(obstacle);
    disableIfNearby(position.x, position.y, obstacle);
  });
  trackHazards.forEach((hazard) => {
    const position = getTrackPosition(hazard.distance);
    disableIfNearby(position.x, position.y, hazard);
  });

  player.empCooldown = EMP_COOLDOWN_SECONDS;
  player.empPulse = EMP_PULSE_SECONDS;
  player.empTargets = disabledCount;
  player.empNoticeTime = 1.4;
}

function shortestAngleDifference(target, current) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function updateRival(rival, deltaSeconds, timestamp) {
  if (race.startedAt === null || (race.finished && rival.finished)) {
    updateBoostHeat(rival, false, false, deltaSeconds);
    rival.boosting = false;
    rival.isBraking = false;
    rival.isAccelerating = false;
    return;
  }

  rival.hazardCooldown = Math.max(0, rival.hazardCooldown - deltaSeconds);
  const centerX = rival.x + rival.size / 2;
  const centerY = rival.y + rival.size / 2;
  const currentTrackPosition = getNearestTrackPosition(centerX, centerY);
  rival.distance = currentTrackPosition.progress;

  const lookAhead = 34 + Math.max(0, rival.forwardSpeed) * 0.24;
  const target = getTrackPosition(rival.distance + lookAhead);
  const avoidanceOffset = getRivalAvoidanceOffset(rival.distance, lookAhead + 110, timestamp);
  target.x += Math.cos(target.angle) * avoidanceOffset;
  target.y += Math.sin(target.angle) * avoidanceOffset;
  const desiredAngle = Math.atan2(target.y - centerY, target.x - centerX) + Math.PI / 2;
  const angleError = shortestAngleDifference(desiredAngle, rival.angle);
  const curveStart = getTrackPosition(rival.distance + 28);
  const curveAhead = getTrackPosition(rival.distance + 92);
  const curveSeverity = Math.abs(shortestAngleDifference(curveAhead.angle, curveStart.angle));
  const targetSpeed =
    rival.maxSpeed *
    (rival.finished ? 0.82 : 1) *
    (1 - Math.min(0.32, curveSeverity * 0.2));

  const playerPosition = getNearestTrackPosition(
    player.x + player.size / 2,
    player.y + player.size / 2,
  );
  const playerProgress =
    (playerPosition.progress - finishLineProgress + trackLength) % trackLength;
  const rivalProgress =
    (rival.distance - finishLineProgress + trackLength) % trackLength;
  const playerRaceDistance =
    (race.currentLap > 0 ? race.currentLap - 1 : 0) * trackLength + playerProgress;
  const rivalRaceDistance = rival.started
    ? (rival.currentLap - 1) * trackLength + rivalProgress
    : rivalProgress - trackLength;
  const chasing = race.startedAt !== null && rivalRaceDistance < playerRaceDistance - 50;

  let throttle = 0;
  if (rival.forwardSpeed < targetSpeed - 7) {
    throttle = 1;
  } else if (rival.forwardSpeed > targetSpeed + 10) {
    throttle = -1;
  }
  const hasClearLine = curveSeverity < 0.3 && Math.abs(angleError) < 0.34;
  const boostRequested =
    !rival.finished &&
    !rival.overheated &&
    rival.heat < 78 &&
    hasClearLine &&
    (throttle > 0 || (chasing && rival.forwardSpeed < rival.maxSpeed * 1.08));
  if (boostRequested) {
    throttle = 1;
  }
  rival.isAccelerating = throttle > 0;
  rival.isBraking = throttle < 0 && rival.forwardSpeed > 0;
  updateBoostHeat(rival, boostRequested, boostRequested, deltaSeconds);

  const onTrack = currentTrackPosition.distance <= 34;
  const normalSpeedLimit = onTrack ? rival.maxSpeed : rival.maxSpeed * 0.42;
  const boostSpeedLimit = onTrack
    ? rival.maxSpeed * rival.boostSpeedMultiplier
    : rival.maxSpeed * 0.48;
  let forwardSpeed = rival.forwardSpeed;
  let lateralSpeed = rival.lateralSpeed;

  if (throttle > 0) {
    if (rival.boosting) {
      forwardSpeed +=
        rival.acceleration *
        rival.boostAccelerationMultiplier *
        (onTrack ? 1 : 0.48) *
        deltaSeconds;
    } else if (forwardSpeed < normalSpeedLimit) {
      forwardSpeed += rival.acceleration * (onTrack ? 1 : 0.48) * deltaSeconds;
    } else {
      forwardSpeed = Math.max(
        normalSpeedLimit,
        forwardSpeed - (onTrack ? 90 : 260) * deltaSeconds,
      );
    }
  } else if (throttle < 0) {
    forwardSpeed = Math.max(0, forwardSpeed - rival.braking * deltaSeconds);
  } else {
    forwardSpeed *= Math.exp(-(onTrack ? 0.72 : 2.1) * deltaSeconds);
  }

  const speedLimit = rival.boosting
    ? boostSpeedLimit
    : Math.max(normalSpeedLimit, Math.max(0, rival.forwardSpeed));
  forwardSpeed = Math.max(0, Math.min(speedLimit, forwardSpeed));
  lateralSpeed *= Math.exp(-(onTrack ? rival.roadGrip : rival.grassGrip) * deltaSeconds);

  const steering = Math.max(-1, Math.min(1, angleError * 1.7));
  const steeringSpeedRatio = Math.min(1, forwardSpeed / rival.maxSpeed);
  rival.angle +=
    steering *
    rival.steeringRate *
    (0.2 + steeringSpeedRatio * 0.8) *
    deltaSeconds;

  const forwardX = Math.sin(rival.angle);
  const forwardY = -Math.cos(rival.angle);
  const rightX = Math.cos(rival.angle);
  const rightY = Math.sin(rival.angle);
  rival.velocityX = forwardX * forwardSpeed + rightX * lateralSpeed;
  rival.velocityY = forwardY * forwardSpeed + rightY * lateralSpeed;
  rival.x += rival.velocityX * deltaSeconds;
  rival.y += rival.velocityY * deltaSeconds;

  if (
    rival.x < 0 ||
    rival.x > LOGICAL_WIDTH - rival.size ||
    rival.y < 0 ||
    rival.y > LOGICAL_HEIGHT - rival.size
  ) {
    rival.x = Math.max(0, Math.min(LOGICAL_WIDTH - rival.size, rival.x));
    rival.y = Math.max(0, Math.min(LOGICAL_HEIGHT - rival.size, rival.y));
    forwardSpeed = 0;
    lateralSpeed = 0;
    rival.velocityX = 0;
    rival.velocityY = 0;
  }

  rival.forwardSpeed = forwardSpeed;
  rival.lateralSpeed = lateralSpeed;
  const speedRatio = Math.min(1, Math.abs(forwardSpeed) / rival.maxSpeed);
  rival.walkAmount += (speedRatio - rival.walkAmount) * Math.min(1, deltaSeconds * 8);
  if (rival.walkAmount > 0.02) {
    rival.walkCycle +=
      deltaSeconds * (4 + rival.walkAmount * 8) * (forwardSpeed < 0 ? -1 : 1);
  }

  const newCenterX = rival.x + rival.size / 2;
  const newCenterY = rival.y + rival.size / 2;
  const newTrackPosition = getNearestTrackPosition(newCenterX, newCenterY);
  rival.distance = newTrackPosition.progress;
  const activeHazard = getActiveTrackHazard(
    newTrackPosition.progress,
    newTrackPosition.distance,
    timestamp,
  );
  if (activeHazard && rival.hazardCooldown <= 0) {
    forwardSpeed *= 0.58;
    lateralSpeed *= 0.4;
    rival.forwardSpeed = forwardSpeed;
    rival.lateralSpeed = lateralSpeed;
    rival.velocityX *= 0.58;
    rival.velocityY *= 0.58;
    rival.hazardCooldown = 1.1;
  }
  const newProgress =
    (newTrackPosition.progress - finishLineProgress + trackLength) % trackLength;
  if (rival.started && !rival.finished) {
    const nextCheckpoint = checkpointDistances[rival.checkpointIndex];
    const progressChange = newProgress - rival.previousProgress;
    if (
      newTrackPosition.distance <= 34 &&
      nextCheckpoint !== undefined &&
      forwardSpeed > 0 &&
      progressChange >= 0 &&
      progressChange < trackLength * 0.1 &&
      rival.previousProgress < nextCheckpoint &&
      newProgress >= nextCheckpoint
    ) {
      rival.checkpointIndex += 1;
    }
    rival.previousProgress = newProgress;
  }

  const crossedStartLine =
    rival.previousX >= finishLine.x &&
    newCenterX < finishLine.x &&
    Math.abs(newCenterY - finishLine.y) <= finishLine.halfWidth &&
    newTrackPosition.distance <= 38 &&
    forwardSpeed > 0;
  if (crossedStartLine && !rival.finished) {
    if (!rival.started) {
      rival.started = true;
      rival.currentLap = 1;
      rival.checkpointIndex = 0;
      rival.previousProgress = newProgress;
    } else if (rival.checkpointIndex >= checkpointDistances.length) {
      if (rival.currentLap >= race.totalLaps) {
        rival.finished = true;
        rival.finishTime = timestamp - race.startedAt;
        rival.walkAmount = 0;
        rival.forwardSpeed = 0;
        rival.velocityX = 0;
        rival.velocityY = 0;
      } else {
        rival.currentLap += 1;
        rival.checkpointIndex = 0;
        rival.previousProgress = newProgress;
      }
    }
  }
  rival.previousX = newCenterX;
}

function syncBodySpeeds(body) {
  const forwardX = Math.sin(body.angle);
  const forwardY = -Math.cos(body.angle);
  const rightX = Math.cos(body.angle);
  const rightY = Math.sin(body.angle);
  body.forwardSpeed = body.velocityX * forwardX + body.velocityY * forwardY;
  body.lateralSpeed = body.velocityX * rightX + body.velocityY * rightY;
}

function registerImpact(body, normalX, normalY, impactSpeed) {
  if ((body !== player && !rivals.includes(body)) || impactSpeed < 35 || body.impactCooldown > 0) {
    return;
  }
  body.impactFlash = 0.3;
  body.impactCooldown = 0.2;
  body.impactNormalX = normalX;
  body.impactNormalY = normalY;
  body.impactStrength = Math.min(1, impactSpeed / 180);
}

function resolveStaticImpact(body, normalX, normalY) {
  const speedIntoObstacle = body.velocityX * normalX + body.velocityY * normalY;
  if (speedIntoObstacle < 0) {
    registerImpact(body, normalX, normalY, -speedIntoObstacle);
    body.velocityX -= speedIntoObstacle * 1.18 * normalX;
    body.velocityY -= speedIntoObstacle * 1.18 * normalY;
    syncBodySpeeds(body);
  }
}

function resolveBodyAgainstCircle(body, obstacle) {
  const centerX = body.x + body.size / 2;
  const centerY = body.y + body.size / 2;
  let deltaX = centerX - obstacle.x;
  let deltaY = centerY - obstacle.y;
  let distance = Math.hypot(deltaX, deltaY);
  const minimumDistance = body.collisionRadius + obstacle.radius;
  if (distance >= minimumDistance) {
    return;
  }

  if (distance < 0.001) {
    deltaX = 1;
    deltaY = 0;
    distance = 1;
  }
  const normalX = deltaX / distance;
  const normalY = deltaY / distance;
  const overlap = minimumDistance - distance;
  body.x += normalX * overlap;
  body.y += normalY * overlap;
  resolveStaticImpact(body, normalX, normalY);
}

function resolveBodyAgainstRectangle(body, rectangle) {
  const centerX = body.x + body.size / 2;
  const centerY = body.y + body.size / 2;
  const nearestX = Math.max(rectangle.x, Math.min(rectangle.x + rectangle.width, centerX));
  const nearestY = Math.max(rectangle.y, Math.min(rectangle.y + rectangle.height, centerY));
  let deltaX = centerX - nearestX;
  let deltaY = centerY - nearestY;
  let distance = Math.hypot(deltaX, deltaY);
  if (distance >= body.collisionRadius) {
    return;
  }

  let overlap;
  if (distance < 0.001) {
    const edges = [
      { distance: centerX - rectangle.x, normalX: -1, normalY: 0 },
      { distance: rectangle.x + rectangle.width - centerX, normalX: 1, normalY: 0 },
      { distance: centerY - rectangle.y, normalX: 0, normalY: -1 },
      { distance: rectangle.y + rectangle.height - centerY, normalX: 0, normalY: 1 },
    ];
    const nearestEdge = edges.reduce((closest, edge) =>
      edge.distance < closest.distance ? edge : closest,
    );
    deltaX = nearestEdge.normalX;
    deltaY = nearestEdge.normalY;
    overlap = body.collisionRadius + nearestEdge.distance;
  } else {
    deltaX /= distance;
    deltaY /= distance;
    overlap = body.collisionRadius - distance;
  }

  body.x += deltaX * overlap;
  body.y += deltaY * overlap;
  resolveStaticImpact(body, deltaX, deltaY);
}

function resolveMechCollision(first, second) {
  const firstX = first.x + first.size / 2;
  const firstY = first.y + first.size / 2;
  const secondX = second.x + second.size / 2;
  const secondY = second.y + second.size / 2;
  let deltaX = secondX - firstX;
  let deltaY = secondY - firstY;
  let distance = Math.hypot(deltaX, deltaY);
  const minimumDistance = first.collisionRadius + second.collisionRadius;
  if (distance >= minimumDistance) {
    return;
  }

  if (distance < 0.001) {
    deltaX = 1;
    deltaY = 0;
    distance = 1;
  }
  const normalX = deltaX / distance;
  const normalY = deltaY / distance;
  const inverseFirstMass = 1 / first.mass;
  const inverseSecondMass = 1 / second.mass;
  const inverseMassSum = inverseFirstMass + inverseSecondMass;
  const overlap = minimumDistance - distance;
  first.x -= normalX * overlap * (inverseFirstMass / inverseMassSum);
  first.y -= normalY * overlap * (inverseFirstMass / inverseMassSum);
  second.x += normalX * overlap * (inverseSecondMass / inverseMassSum);
  second.y += normalY * overlap * (inverseSecondMass / inverseMassSum);

  const relativeSpeed =
    (second.velocityX - first.velocityX) * normalX +
    (second.velocityY - first.velocityY) * normalY;
  if (relativeSpeed < 0) {
    registerImpact(first, -normalX, -normalY, -relativeSpeed);
    registerImpact(second, normalX, normalY, -relativeSpeed);
    const impulse = -(1.12 * relativeSpeed) / inverseMassSum;
    first.velocityX -= impulse * inverseFirstMass * normalX;
    first.velocityY -= impulse * inverseFirstMass * normalY;
    second.velocityX += impulse * inverseSecondMass * normalX;
    second.velocityY += impulse * inverseSecondMass * normalY;
    syncBodySpeeds(first);
    syncBodySpeeds(second);
  }
}

function resolveArenaCollisions(timestamp) {
  const bodies = [
    player,
    ...rivals,
    ...movingHazards.filter((hazard) => hazard.disabledUntil <= timestamp),
  ];
  for (let pass = 0; pass < 2; pass += 1) {
    bodies.forEach((body) => {
      treeColliders.forEach((tree) => resolveBodyAgainstCircle(body, tree));
      trackObstacles.forEach((obstacle) => {
        if (obstacle.disabledUntil > timestamp) {
          return;
        }
        resolveBodyAgainstCircle(body, {
          ...getTrackObstaclePosition(obstacle),
          radius: obstacle.radius,
        });
      });
      resolveBodyAgainstRectangle(body, grandstand);
      resolveBodyAgainstRectangle(body, pitBuilding);
    });

    for (let first = 0; first < bodies.length; first += 1) {
      for (let second = first + 1; second < bodies.length; second += 1) {
        resolveMechCollision(bodies[first], bodies[second]);
      }
    }
  }

  bodies.forEach((body) => {
    const boundedX = Math.max(0, Math.min(LOGICAL_WIDTH - body.size, body.x));
    const boundedY = Math.max(0, Math.min(LOGICAL_HEIGHT - body.size, body.y));
    const hitHorizontalEdge = boundedX !== body.x;
    const hitVerticalEdge = boundedY !== body.y;
    if (hitHorizontalEdge || hitVerticalEdge) {
      body.x = boundedX;
      body.y = boundedY;
      if (hitHorizontalEdge) {
        body.velocityX = 0;
      }
      if (hitVerticalEdge) {
        body.velocityY = 0;
      }
      syncBodySpeeds(body);
    }
  });

  rivals.forEach((rival) => {
    const centerX = rival.x + rival.size / 2;
    const centerY = rival.y + rival.size / 2;
    const trackPosition = getNearestTrackPosition(centerX, centerY);
    rival.distance = trackPosition.progress;
    rival.previousX = centerX;
    rival.previousProgress =
      (trackPosition.progress - finishLineProgress + trackLength) % trackLength;
  });
}

function update(deltaSeconds, timestamp) {
  player.hazardCooldown = Math.max(0, player.hazardCooldown - deltaSeconds);
  player.empCooldown = Math.max(0, player.empCooldown - deltaSeconds);
  player.empPulse = Math.max(0, player.empPulse - deltaSeconds);
  player.empNoticeTime = Math.max(0, player.empNoticeTime - deltaSeconds);
  [player, ...rivals].forEach((body) => {
    body.impactFlash = Math.max(0, body.impactFlash - deltaSeconds);
    body.impactCooldown = Math.max(0, body.impactCooldown - deltaSeconds);
  });
  const acceleratePressed =
    isControlPressed("ArrowUp") || isControlPressed("w");
  const brakePressed =
    isControlPressed("ArrowDown") || isControlPressed("s");
  const throttle = brakePressed ? -1 : acceleratePressed ? 1 : 0;
  player.isAccelerating = acceleratePressed && !brakePressed && !race.finished;
  const speedBeforeControl = Math.max(0, player.forwardSpeed);
  const steering =
    Number(isControlPressed("ArrowRight") || isControlPressed("d")) -
    Number(isControlPressed("ArrowLeft") || isControlPressed("a"));
  player.steeringInput +=
    (steering - player.steeringInput) * (1 - Math.exp(-deltaSeconds * 11));
  const centerX = player.x + player.size / 2;
  const centerY = player.y + player.size / 2;
  const surfaceBeforeMove = getNearestTrackPosition(centerX, centerY);
  const onTrack = surfaceBeforeMove.distance <= 34;
  const boostHeld = isControlPressed("Shift");
  const boostRequested = boostHeld && throttle > 0 && !race.finished;
  updateBoostHeat(player, boostRequested, boostHeld, deltaSeconds);

  const normalSpeedLimit = onTrack ? player.maxSpeed : player.maxSpeed * 0.42;
  const boostSpeedLimit = onTrack
    ? player.maxSpeed * player.boostSpeedMultiplier
    : player.maxSpeed * 0.48;
  const steeringSpeedRatio = Math.min(
    1,
    Math.hypot(player.forwardSpeed, player.lateralSpeed) / player.maxSpeed,
  );
  const steeringDirection = Math.sign(
    player.forwardSpeed || (throttle < 0 ? -1 : 1),
  );
  if (!race.finished) {
    player.angle +=
      player.steeringInput *
      player.steeringRate *
      (0.32 + steeringSpeedRatio * 0.68) *
      steeringDirection *
      deltaSeconds;
  }

  const forwardX = Math.sin(player.angle);
  const forwardY = -Math.cos(player.angle);
  const rightX = Math.cos(player.angle);
  const rightY = Math.sin(player.angle);
  let forwardSpeed = race.finished
    ? 0
    : player.velocityX * forwardX + player.velocityY * forwardY;
  let lateralSpeed = race.finished
    ? 0
    : player.velocityX * rightX + player.velocityY * rightY;

  if (!race.finished) {
    if (throttle > 0) {
      if (player.boosting) {
        forwardSpeed +=
          player.acceleration *
          player.boostAccelerationMultiplier *
          (onTrack ? 1 : 0.48) *
          deltaSeconds;
      } else if (forwardSpeed < normalSpeedLimit) {
        const speedFraction = Math.max(0, forwardSpeed) / normalSpeedLimit;
        const torqueFactor = 1 - Math.min(0.35, speedFraction * 0.35);
        forwardSpeed +=
          player.acceleration *
          (onTrack ? 1 : 0.48) *
          torqueFactor *
          deltaSeconds;
      } else {
        forwardSpeed = Math.max(
          normalSpeedLimit,
          forwardSpeed - (onTrack ? 90 : 260) * deltaSeconds,
        );
      }
    } else if (throttle < 0 && forwardSpeed > 0) {
      const brakeGrip = onTrack ? 1 : 0.62;
      forwardSpeed = Math.max(
        0,
        forwardSpeed - player.braking * brakeGrip * deltaSeconds,
      );
    } else if (throttle < 0) {
      forwardSpeed -=
        player.reverseAcceleration * (onTrack ? 1 : 0.72) * deltaSeconds;
    } else {
      forwardSpeed *= Math.exp(-(onTrack ? 0.72 : 2.1) * deltaSeconds);
    }
  }

  const speedLimit = player.boosting
    ? boostSpeedLimit
    : Math.max(normalSpeedLimit, Math.max(0, player.forwardSpeed));
  forwardSpeed = Math.max(-player.maxReverseSpeed, Math.min(speedLimit, forwardSpeed));
  lateralSpeed *= Math.exp(-(onTrack ? player.roadGrip : player.grassGrip) * deltaSeconds);

  player.velocityX = forwardX * forwardSpeed + rightX * lateralSpeed;
  player.velocityY = forwardY * forwardSpeed + rightY * lateralSpeed;
  player.x += player.velocityX * deltaSeconds;
  player.y += player.velocityY * deltaSeconds;

  const maxX = LOGICAL_WIDTH - player.size;
  const maxY = LOGICAL_HEIGHT - player.size;
  const hitArenaEdge =
    player.x < 0 || player.x > maxX || player.y < 0 || player.y > maxY;
  player.x = Math.max(0, Math.min(maxX, player.x));
  player.y = Math.max(0, Math.min(maxY, player.y));
  if (hitArenaEdge) {
    forwardSpeed = 0;
    lateralSpeed = 0;
    player.velocityX = 0;
    player.velocityY = 0;
  }

  player.forwardSpeed = forwardSpeed;
  player.lateralSpeed = lateralSpeed;
  const speedRatio = Math.min(
    1,
    Math.hypot(forwardSpeed, lateralSpeed) / player.maxSpeed,
  );
  player.walkAmount += (speedRatio - player.walkAmount) * Math.min(1, deltaSeconds * 8);
  if (speedRatio > 0.02) {
    player.walkCycle +=
      deltaSeconds * (4 + speedRatio * 8) * (forwardSpeed < 0 ? -1 : 1);
  }

  rivals.forEach((rival) => updateRival(rival, deltaSeconds, timestamp));
  if (race.startedAt !== null && !race.finished) {
    updateMovingHazards(deltaSeconds, timestamp);
  }
  resolveArenaCollisions(timestamp);
  forwardSpeed = player.forwardSpeed;
  lateralSpeed = player.lateralSpeed;

  const newCenterX = player.x + player.size / 2;
  const newCenterY = player.y + player.size / 2;
  const surfaceAfterMove = getNearestTrackPosition(newCenterX, newCenterY);
  const activeHazard = getActiveTrackHazard(
    surfaceAfterMove.progress,
    surfaceAfterMove.distance,
    timestamp,
  );
  if (activeHazard && player.hazardCooldown <= 0) {
    forwardSpeed *= 0.58;
    lateralSpeed *= 0.4;
    player.forwardSpeed = forwardSpeed;
    player.lateralSpeed = lateralSpeed;
    player.velocityX *= 0.58;
    player.velocityY *= 0.58;
    player.hazardCooldown = 1.1;
  }
  const raceProgress =
    (surfaceAfterMove.progress - finishLineProgress + trackLength) % trackLength;
  const crossedStartLine =
    race.previousX >= finishLine.x &&
    newCenterX < finishLine.x &&
    Math.abs(newCenterY - finishLine.y) <= finishLine.halfWidth &&
    surfaceAfterMove.distance <= 38 &&
    forwardSpeed > 0;

  if (race.startedAt !== null && !race.finished) {
    const nextCheckpoint = checkpointDistances[race.checkpointIndex];
    const progressChange = raceProgress - race.previousProgress;
    if (
      surfaceAfterMove.distance <= 34 &&
      nextCheckpoint !== undefined &&
      forwardSpeed > 0 &&
      progressChange >= 0 &&
      progressChange < trackLength * 0.1 &&
      race.previousProgress < nextCheckpoint &&
      raceProgress >= nextCheckpoint
    ) {
      race.checkpointIndex += 1;
    }
    race.previousProgress = raceProgress;
  }

  if (crossedStartLine) {
    if (race.startedAt === null) {
      race.startedAt = timestamp;
      race.lapStartedAt = timestamp;
      race.currentLap = 1;
      race.previousProgress = raceProgress;
    } else if (
      race.checkpointIndex >= checkpointDistances.length &&
      race.currentLap >= race.totalLaps
    ) {
      race.finishTime = timestamp - race.startedAt;
      race.finished = true;
      player.forwardSpeed = 0;
      player.lateralSpeed = 0;
      player.velocityX = 0;
      player.velocityY = 0;
      player.walkAmount = 0;
    } else if (race.checkpointIndex >= checkpointDistances.length) {
      race.currentLap += 1;
      race.lapStartedAt = timestamp;
      race.checkpointIndex = 0;
      race.previousProgress = raceProgress;
    }
  }
  updateTutorial(throttle, speedBeforeControl);
  player.isBraking = brakePressed && forwardSpeed > 0 && !race.finished;
  player.isAccelerating =
    acceleratePressed && !brakePressed && !race.finished;
  if (race.finished) {
    player.driveState = "finish";
  } else if (player.isBraking) {
    player.driveState = "brake";
  } else if (forwardSpeed < -1) {
    player.driveState = "reverse";
  } else if (player.boosting) {
    player.driveState = "boost";
  } else if (player.isAccelerating) {
    player.driveState = "accelerate";
  } else if (forwardSpeed > 2) {
    player.driveState = "coast";
  } else {
    player.driveState = "idle";
  }
  race.previousX = newCenterX;

  updateRaceHud(
    timestamp,
    surfaceAfterMove.distance <= 34,
    activeHazard !== null,
    raceProgress / trackLength,
  );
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
  context.fillStyle = "rgb(0 0 0 / 32%)";
  context.fillRect(x + 4, y + height - 1, width - 8, 5);
  context.fillStyle = "#111f22";
  context.fillRect(x, y, width, height);
  context.fillStyle = "#25383a";
  context.fillRect(x - 3, y - 4, width + 6, 5);
  context.fillStyle = "#8df0a3";
  context.fillRect(x - 3, y - 4, width + 6, 1);
  context.fillStyle = "#a9b5a4";
  context.fillRect(x, y, width, 3);
  const seatCount = Math.floor((width - 12) / 7);
  for (let row = 0; row < 2; row += 1) {
    for (let seat = 0; seat < seatCount; seat += 1) {
      const colorIndex = (seat + row) % 4;
      context.fillStyle = colorIndex === 0 ? "#ee6e60" : colorIndex === 1 ? "#83e6dc" : "#c5d1bd";
      context.fillRect(x + 6 + seat * 7, y + 6 + row * 6, 4, 3);
    }
  }
  context.fillStyle = "#71827e";
  context.fillRect(x + 5, y + height - 2, 2, 7);
  context.fillRect(x + width - 7, y + height - 2, 2, 7);
}

function drawArenaLight(tower, timestamp) {
  const pulse = 0.8 + (Math.sin(timestamp / 380 + tower.x) + 1) * 0.1;
  const headY = tower.y - 20;
  context.save();
  context.globalAlpha = 0.12 * pulse;
  context.fillStyle = tower.color;
  context.beginPath();
  context.moveTo(tower.x - 3, headY);
  context.lineTo(tower.x - 31, tower.y + 13);
  context.lineTo(tower.x + 31, tower.y + 13);
  context.lineTo(tower.x + 3, headY);
  context.closePath();
  context.fill();
  context.restore();

  context.strokeStyle = "#52676a";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(tower.x, tower.y);
  context.lineTo(tower.x, headY);
  context.moveTo(tower.x - 10, headY);
  context.lineTo(tower.x + 10, headY);
  context.stroke();
  context.fillStyle = "#26383d";
  context.fillRect(tower.x - 6, tower.y - 2, 12, 4);

  context.save();
  context.shadowColor = tower.color;
  context.shadowBlur = 12 * pulse;
  context.fillStyle = tower.color;
  [-7, 0, 7].forEach((offset) => {
    context.beginPath();
    context.arc(tower.x + offset, headY, 2, 0, Math.PI * 2);
    context.fill();
  });
  context.restore();
}

function drawRaceControlBoard() {
  const { x, y, width, height } = raceControlBoard;
  context.fillStyle = "#101d25";
  context.fillRect(x, y, width, height);
  context.strokeStyle = "#58d8d1";
  context.lineWidth = 1;
  context.strokeRect(x, y, width, height);
  context.fillStyle = "#58d8d1";
  context.fillRect(x + 5, y + 5, 2, height - 10);
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.font = "700 7px system-ui, sans-serif";
  context.fillText("CIRCUIT CONTROL  //  LIVE", x + 12, y + 11);

  const lapLabel = race.currentLap
    ? `${String(race.currentLap).padStart(2, "0")} / ${String(race.totalLaps).padStart(2, "0")}`
    : `-- / ${String(race.totalLaps).padStart(2, "0")}`;
  context.fillStyle = "#f3f5e9";
  context.font = "700 10px system-ui, sans-serif";
  context.fillText(`LAP ${lapLabel}`, x + 12, y + 25);
  context.fillStyle = "#a7b9b0";
  context.font = "600 7px system-ui, sans-serif";
  context.fillText(`GATES ${race.checkpointIndex} / ${checkpointDistances.length}`, x + 99, y + 25);
  context.fillStyle = race.finished ? "#ffd27a" : "#8df0a3";
  context.fillRect(x + 12, y + height - 5, (width - 24) * (race.finished ? 1 : (race.checkpointIndex / checkpointDistances.length)), 2);
}

function drawTrackSafetyLights(timestamp) {
  context.save();
  context.setLineDash([3, 18]);
  context.lineDashOffset = -timestamp * 0.014;
  context.lineWidth = 2;
  context.strokeStyle = "rgb(83 227 221 / 68%)";
  traceTrackPath(offsetTrack(trackSamples, 48));
  context.stroke();
  context.lineDashOffset = timestamp * 0.014;
  context.strokeStyle = "rgb(255 203 112 / 54%)";
  traceTrackPath(offsetTrack(trackSamples, -48));
  context.stroke();
  context.restore();
}

function drawTrackObstacles(timestamp) {
  trackObstacles.forEach((obstacle) => {
    const disabled = obstacle.disabledUntil > timestamp;
    const position = getTrackObstaclePosition(obstacle);
    context.save();
    context.translate(position.x, position.y);
    context.rotate(position.angle);
    context.globalAlpha = disabled ? 0.42 : 1;
    context.fillStyle = "rgb(0 0 0 / 48%)";
    context.beginPath();
    context.ellipse(2, 4, 9, 5, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#182329";
    context.beginPath();
    context.ellipse(0, 3, 8, 4, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = disabled ? "#58d8d1" : obstacle.color;
    context.beginPath();
    context.moveTo(0, -8);
    context.lineTo(5, 3);
    context.lineTo(-5, 3);
    context.closePath();
    context.fill();
    context.fillStyle = "#fff1bd";
    context.fillRect(-3, -1, 6, 2);
    context.fillStyle = "#27353b";
    context.fillRect(-7, 4, 14, 2);
    if (disabled) {
      context.globalAlpha = 0.8;
      context.strokeStyle = "#8fffee";
      context.shadowColor = "#58d8d1";
      context.shadowBlur = 8;
      context.lineWidth = 1.5;
      context.beginPath();
      context.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  });
}

function drawHazardZones(timestamp) {
  trackHazards.forEach((hazard) => {
    const disabled = hazard.disabledUntil > timestamp;
    const active = isTrackHazardActive(hazard, timestamp);
    const position = getTrackPosition(hazard.distance);
    const color = disabled ? "#58d8d1" : active ? "#ff725d" : "#b77e55";
    context.save();
    context.translate(position.x, position.y);
    context.rotate(position.angle);
    context.globalAlpha = disabled ? 0.72 : active ? 0.9 : 0.42;
    context.shadowColor = color;
    context.shadowBlur = active ? 10 : 3;
    context.strokeStyle = color;
    context.lineWidth = active ? 4 : 2;
    context.setLineDash(disabled ? [2, 4] : active ? [5, 3] : [3, 6]);
    context.beginPath();
    context.moveTo(-33, 0);
    context.lineTo(33, 0);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = color;
    context.font = "700 6px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(
      disabled ? "EMP OFFLINE" : active ? "ARC SURGE" : "SURGE ZONE",
      0,
      -6,
    );
    context.restore();
  });
}

function drawArenaCore(timestamp) {
  const pulse = 0.72 + (Math.sin(timestamp / 420) + 1) * 0.14;
  context.save();
  context.translate(320, 200);
  context.shadowColor = "#6ef3e3";
  context.shadowBlur = 13 * pulse;
  context.strokeStyle = `rgb(110 243 227 / ${0.38 + pulse * 0.25})`;
  context.lineWidth = 1.5;
  context.beginPath();
  context.ellipse(0, 0, 43, 20, 0, 0, Math.PI * 2);
  context.stroke();
  context.rotate(timestamp / 1800);
  context.setLineDash([8, 7]);
  context.lineDashOffset = -timestamp / 40;
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(0, 0, 31, 12, 0, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  context.shadowBlur = 8 * pulse;
  context.fillStyle = "#8df0a3";
  context.beginPath();
  context.arc(0, 0, 3 + pulse, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawCircuit(timestamp) {
  const fieldGradient = context.createLinearGradient(
    0,
    0,
    LOGICAL_WIDTH,
    LOGICAL_HEIGHT,
  );
  fieldGradient.addColorStop(0, "#183a36");
  fieldGradient.addColorStop(0.52, "#142d29");
  fieldGradient.addColorStop(1, "#203a2b");
  context.fillStyle = fieldGradient;
  context.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  context.save();
  context.globalAlpha = 0.11;
  context.strokeStyle = "#80d9ce";
  context.lineWidth = 1;
  for (let x = 14; x < LOGICAL_WIDTH; x += 22) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + 38, LOGICAL_HEIGHT);
    context.stroke();
  }
  context.globalAlpha = 0.18;
  context.strokeStyle = "#8df0a3";
  context.setLineDash([2, 12]);
  for (let y = 16; y < LOGICAL_HEIGHT; y += 24) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(LOGICAL_WIDTH, y);
    context.stroke();
  }
  context.restore();

  arenaLightTowers.forEach((tower) => drawArenaLight(tower, timestamp));
  arenaTrees.forEach(({ x, y, scale }) => drawTree(x, y, scale));

  drawStand(grandstand.x, grandstand.y, grandstand.width, grandstand.height);
  arenaStands.forEach((stand) => drawStand(stand.x, stand.y, stand.width, stand.height));
  drawRaceControlBoard();

  context.save();
  context.shadowColor = "rgb(0 0 0 / 45%)";
  context.shadowBlur = 18;
  context.shadowOffsetY = 8;
  traceTrackPath(trackSamples);
  context.strokeStyle = "#a9b2a5";
  context.lineWidth = 88;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.stroke();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  traceTrackPath(trackSamples);
  context.strokeStyle = "#323b3b";
  context.lineWidth = 78;
  context.stroke();
  context.restore();

  drawKerb(offsetTrack(trackSamples, 39));
  drawKerb(offsetTrack(trackSamples, -39));
  drawTrackSafetyLights(timestamp);

  context.setLineDash([8, 11]);
  traceTrackPath(trackSamples);
  context.strokeStyle = "rgb(230 236 218 / 52%)";
  context.lineWidth = 2;
  context.stroke();
  context.setLineDash([]);
  drawRaceCheckpoints();
  drawHazardZones(timestamp);
  drawTrackObstacles(timestamp);

  context.fillStyle = "#23472f";
  context.beginPath();
  context.ellipse(320, 200, 110, 55, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgb(154 190 112 / 17%)";
  context.beginPath();
  context.ellipse(320, 200, 78, 35, 0, 0, Math.PI * 2);
  context.fill();
  drawArenaCore(timestamp);

  context.fillStyle = "#dfe6d3";
  context.font = "700 8px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText("NEON CORE  //  CIRCUIT 01", 320, 184);
  context.fillStyle = "#9eb49c";
  context.font = "7px system-ui, sans-serif";
  context.fillText("NIGHT RUN  •  2.4 KM  •  SECTOR 04", 320, 215);
  context.fillStyle = "#8df0a3";
  context.beginPath();
  context.arc(320, 218, 3, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#f4f0e2";
  context.fillRect(315, 269, 10, 82);
  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      if ((row + column) % 2 === 0) {
        context.fillStyle = "#26312d";
        context.fillRect(315 + column * 5, 269 + row * 8, 5, 8);
      }
    }
  }

  context.fillStyle = "#263a32";
  context.fillRect(pitBuilding.x, pitBuilding.y, pitBuilding.width, pitBuilding.height);
  context.fillStyle = "#93c98e";
  context.fillRect(pitBuilding.x + 3, pitBuilding.y + 4, pitBuilding.width - 6, 2);
  context.fillStyle = "#152522";
  context.fillRect(pitBuilding.x + 4, pitBuilding.y + 9, pitBuilding.width - 8, 8);
  context.fillStyle = "#65d9ce";
  context.fillRect(pitBuilding.x + 7, pitBuilding.y + 11, 5, 4);
  context.fillRect(pitBuilding.x + 17, pitBuilding.y + 11, 5, 4);
  context.fillStyle = "#b8c5ac";
  context.font = "700 7px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText("PIT", pitBuilding.x + pitBuilding.width / 2, pitBuilding.y + 26);
  context.fillStyle = "#6e8e75";
  context.fillRect(pitBuilding.x + 5, pitBuilding.y + 33, pitBuilding.width - 11, 7);
  context.fillStyle = "#ffd27a";
  context.fillRect(pitBuilding.x + 7, pitBuilding.y + 35, 3, 3);
  context.fillRect(pitBuilding.x + 13, pitBuilding.y + 35, 3, 3);
}

function drawBoostFlames(timestamp, speedRatio) {
  context.save();
  context.globalCompositeOperation = "lighter";
  context.shadowColor = "#ff762f";
  context.shadowBlur = 12;

  [-1, 1].forEach((side) => {
    const nozzleX = side * 4;
    const flicker = Math.sin(timestamp * 0.045 + side * 1.8);
    const flameLength = 15 + speedRatio * 8 + flicker * 2.5;
    const tipX = nozzleX + flicker * 1.8;
    const outerFlame = context.createLinearGradient(0, 10, 0, flameLength);
    outerFlame.addColorStop(0, "#fff5b0");
    outerFlame.addColorStop(0.24, "#ffd253");
    outerFlame.addColorStop(0.68, "#ff7d32");
    outerFlame.addColorStop(1, "rgb(255 65 28 / 0%)");
    context.fillStyle = outerFlame;
    context.beginPath();
    context.moveTo(nozzleX - 2, 10);
    context.quadraticCurveTo(nozzleX - 4.5, 16, tipX, flameLength);
    context.quadraticCurveTo(nozzleX + 4.5, 16, nozzleX + 2, 10);
    context.closePath();
    context.fill();

    context.fillStyle = "#fff7cf";
    context.beginPath();
    context.moveTo(nozzleX - 1, 11);
    context.quadraticCurveTo(nozzleX - 1.7, 14, tipX, flameLength * 0.67);
    context.quadraticCurveTo(nozzleX + 1.7, 14, nozzleX + 1, 11);
    context.closePath();
    context.fill();

    const sparkPhase = (timestamp * 0.009 + side * 0.37) % 1;
    context.globalAlpha = 1 - sparkPhase;
    context.fillStyle = "#fff1a1";
    context.beginPath();
    context.arc(
      tipX + Math.sin(timestamp * 0.018 + side) * 2,
      flameLength + sparkPhase * 3,
      0.8 + (1 - sparkPhase) * 0.7,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.globalAlpha = 1;
  });

  context.restore();
}

function drawReactorHeat(mech, timestamp, heatRatio) {
  if (heatRatio < 0.62) {
    return;
  }

  const overheat = mech.overheated;
  const pulse = 0.65 + (Math.sin(timestamp * 0.014) + 1) * 0.18;
  const heat = Math.max(0, Math.min(1, (heatRatio - 0.62) / 0.38));
  const color = overheat ? "#ff5147" : "#ff9d4d";
  context.save();
  context.globalAlpha = (0.32 + heat * 0.3) * pulse;
  context.strokeStyle = color;
  context.lineWidth = overheat ? 2.5 : 1.5;
  context.shadowColor = color;
  context.shadowBlur = overheat ? 18 : 9;
  context.beginPath();
  context.ellipse(0, 1, 17 + pulse * 2, 22 + pulse * 2, 0, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([2, 4]);
  context.lineDashOffset = -timestamp * 0.025;
  context.beginPath();
  context.ellipse(0, 1, 20 + pulse * 2, 25 + pulse * 2, 0, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  [-1, 1].forEach((side) => {
    context.fillStyle = color;
    context.shadowBlur = overheat ? 12 : 6;
    context.beginPath();
    context.arc(side * 6, 10, overheat ? 2.2 + pulse * 0.5 : 1.4 + pulse * 0.5, 0, Math.PI * 2);
    context.fill();
  });

  if (overheat) {
    context.globalAlpha = 0.8 + pulse * 0.2;
    context.fillStyle = "#301b1b";
    context.beginPath();
    context.arc(0, -30, 5.2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e9433c";
    context.beginPath();
    context.moveTo(0, -36);
    context.lineTo(5, -27);
    context.lineTo(-5, -27);
    context.closePath();
    context.fill();
    context.fillStyle = "#fff4df";
    context.fillRect(-0.8, -33, 1.6, 3.2);
    context.fillRect(-0.8, -28.8, 1.6, 1.3);
  }
  context.restore();
}

function drawOverheatVents(timestamp) {
  context.save();
  context.globalCompositeOperation = "lighter";
  for (let sideIndex = 0; sideIndex < 2; sideIndex += 1) {
    const side = sideIndex === 0 ? -1 : 1;
    const phase = (timestamp * 0.0011 + sideIndex * 0.41) % 1;
    const drift = Math.sin(timestamp * 0.005 + sideIndex * 1.7) * (1 + phase * 2.5);
    context.globalAlpha = 0.55 + (1 - phase) * 0.35;
    context.strokeStyle = "#ff805b";
    context.lineWidth = 1.5 + phase;
    context.shadowColor = "#ff5a42";
    context.shadowBlur = 8;
    context.beginPath();
    context.moveTo(side * 5, 11);
    context.quadraticCurveTo(side * 8 + drift, 16 + phase * 3, side * 6 + drift, 21 + phase * 5);
    context.stroke();

    context.globalAlpha = (1 - phase) * 0.85;
    context.fillStyle = sideIndex === 0 ? "#ff6d4e" : "#ffd18a";
    context.beginPath();
    context.arc(
      side * (6 + phase * 2) + drift,
      17 + phase * 10,
      1.2 + phase * 2,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.restore();
}

function drawImpactEffect(mech) {
  if (mech.impactFlash <= 0) {
    return;
  }

  const fade = Math.min(1, mech.impactFlash / 0.3);
  const angle =
    Math.atan2(mech.impactNormalY, mech.impactNormalX) - mech.angle;
  context.save();
  context.translate(
    Math.cos(angle) * mech.collisionRadius * 0.72,
    Math.sin(angle) * mech.collisionRadius * 0.72,
  );
  context.globalAlpha = fade;
  context.shadowColor = "#fff0a8";
  context.shadowBlur = 9;
  context.strokeStyle = "#ffd27a";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(0, 0, 3 + (1 - fade) * 7 * mech.impactStrength, -2.4, 2.4);
  context.stroke();
  for (let spark = 0; spark < 4; spark += 1) {
    const sparkAngle = -1.2 + spark * 0.8;
    const length = 4 + mech.impactStrength * 5 + (1 - fade) * 3;
    context.beginPath();
    context.moveTo(Math.cos(sparkAngle) * 2, Math.sin(sparkAngle) * 2);
    context.lineTo(Math.cos(sparkAngle) * length, Math.sin(sparkAngle) * length);
    context.stroke();
  }
  context.restore();
}

function drawEmpPulse(timestamp) {
  if (player.empPulse <= 0) {
    return;
  }

  const progress = 1 - player.empPulse / EMP_PULSE_SECONDS;
  const radius = 14 + progress * EMP_RADIUS;
  context.save();
  context.translate(player.x + player.size / 2, player.y + player.size / 2);
  context.globalAlpha = 1 - progress;
  context.shadowColor = "#71fff0";
  context.shadowBlur = 14;
  context.strokeStyle = "#a0fff5";
  context.lineWidth = 3 - progress * 1.8;
  context.setLineDash([8, 5]);
  context.lineDashOffset = timestamp * 0.035;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  context.globalAlpha *= 0.65;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawMech(mech, walkAmount = mech.walkAmount || 0, timestamp = 0) {
  const centerX = mech.x + mech.size / 2;
  const centerY = mech.y + mech.size / 2;
  const gait = Math.max(0, Math.min(1, walkAmount));
  const speedRatio = Math.min(1, Math.abs(mech.forwardSpeed || 0) / (mech.maxSpeed || 1));
  const heatRatio = Math.max(0, Math.min(1, (mech.heat || 0) / (mech.maxHeat || 100)));
  const bodyBob = Math.abs(Math.sin(mech.walkCycle * 2)) * 1.2 * gait;
  const bodyDriveOffset = mech.isBraking
    ? speedRatio * 0.8
    : mech.isAccelerating || mech.boosting
      ? -speedRatio * 1.2
      : 0;
  const lateralRatio = (mech.lateralSpeed || 0) / (mech.maxSpeed || 1);
  const bodyLean = Math.max(-1, Math.min(1, lateralRatio)) * 0.1;

  context.save();
  context.translate(centerX, centerY);
  context.rotate(mech.angle);
  context.scale(mech.scale || 1, mech.scale || 1);

  context.fillStyle = "rgb(0 0 0 / 42%)";
  context.beginPath();
  context.ellipse(2, 8, 17, 11, 0, 0, Math.PI * 2);
  context.fill();

  if (mech.boosting) {
    drawBoostFlames(timestamp, speedRatio);
  }

  context.lineCap = "round";
  context.lineJoin = "round";

  [-1, 1].forEach((side) => {
    const phase = mech.walkCycle + (side > 0 ? Math.PI : 0);
    const stride = Math.sin(phase) * 5 * gait;
    const lift = Math.max(0, Math.cos(phase)) * 3.5 * gait;
    const hipX = side * 5;
    const kneeX = hipX + side * stride * 0.16;
    const kneeY = 13 - stride * 0.3 - lift * 0.35;
    const footX = hipX + side * stride * 0.12;
    const footY = 18 - stride - lift;
    context.strokeStyle = "#18232a";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(hipX, 7);
    context.lineTo(kneeX, kneeY);
    context.lineTo(footX, footY);
    context.stroke();
    context.strokeStyle = mech.color;
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(hipX, 8);
    context.lineTo(kneeX, kneeY);
    context.stroke();
    context.strokeStyle = "#39464a";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(kneeX, kneeY + 1);
    context.lineTo(footX, footY - 1);
    context.stroke();
    context.strokeStyle = mech.accent;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(kneeX + side, kneeY + 2);
    context.lineTo(footX + side, footY - 2);
    context.stroke();
    context.fillStyle = "#a9b8b8";
    context.beginPath();
    context.arc(kneeX, kneeY, 2.3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#1b252a";
    context.beginPath();
    context.moveTo(footX - 4, footY - 2);
    context.lineTo(footX + 3, footY - 2);
    context.lineTo(footX + 5, footY + 1);
    context.lineTo(footX + 4, footY + 3);
    context.lineTo(footX - 5, footY + 3);
    context.lineTo(footX - 6, footY + 1);
    context.closePath();
    context.fill();
    context.fillStyle = mech.accent;
    context.fillRect(footX - 2, footY, 5, 1.5);
  });

  context.save();
  context.translate(0, bodyDriveOffset - bodyBob);
  context.rotate(bodyLean);

  [-1, 1].forEach((side) => {
    const phase = mech.walkCycle + (side > 0 ? 0 : Math.PI);
    const swing = Math.sin(phase) * 4 * gait;
    const elbowX = side * 12;
    const elbowY = -1 - swing * 0.45;
    const handX = side * 11;
    const handY = 5 - swing;
    context.strokeStyle = "#202a30";
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(side * 8, -6);
    context.lineTo(elbowX, elbowY);
    context.lineTo(handX, handY);
    context.stroke();
    context.strokeStyle = mech.color;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(side * 9, -5);
    context.lineTo(elbowX, elbowY);
    context.stroke();
    context.fillStyle = "#a9b8b8";
    context.beginPath();
    context.arc(elbowX, elbowY, 2.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#26333a";
    context.fillRect(handX - 2, handY - 1, 4, 4);
    context.fillStyle = mech.accent;
    context.fillRect(handX - 2, handY, 4, 1.5);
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

  if (mech.isBraking && mech.forwardSpeed > 0) {
    context.save();
    context.shadowColor = "#ff514c";
    context.shadowBlur = 7;
    context.fillStyle = "#ff6257";
    context.fillRect(-8, 9, 4, 2);
    context.fillRect(4, 9, 4, 2);
    context.restore();
  }

  drawReactorHeat(mech, timestamp, heatRatio);
  if (mech.overheated) {
    drawOverheatVents(timestamp);
  }
  drawImpactEffect(mech);

  context.restore();
  context.restore();
}

function drawMechs(timestamp) {
  rivals.forEach((rival) => drawMech(rival, rival.walkAmount, timestamp));
  drawMech(player, player.walkAmount, timestamp);
}

function drawMovingObstacles(timestamp) {
  movingHazards.forEach((hazard) => {
    const disabled = hazard.disabledUntil > timestamp;
    const centerX = hazard.x + hazard.size / 2;
    const centerY = hazard.y + hazard.size / 2;
    context.save();
    context.translate(centerX, centerY);
    context.rotate(hazard.angle);
    if (disabled) {
      context.globalAlpha = 0.52;
      context.save();
      context.strokeStyle = "#80fff1";
      context.shadowColor = "#58d8d1";
      context.shadowBlur = 12;
      context.lineWidth = 2;
      context.setLineDash([4, 3]);
      context.beginPath();
      context.ellipse(0, 0, 19, 16, 0, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.restore();
    }

    context.fillStyle = "rgb(0 0 0 / 48%)";
    context.beginPath();
    context.ellipse(2, 8, 15, 8, 0, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.rotate(hazard.walkCycle * 0.8);
    context.strokeStyle = `${hazard.accent}88`;
    context.lineWidth = 2;
    context.setLineDash([5, 4]);
    context.beginPath();
    context.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.restore();

    context.fillStyle = "#26333a";
    context.beginPath();
    context.moveTo(-11, -4);
    context.lineTo(-7, -10);
    context.lineTo(7, -10);
    context.lineTo(11, -4);
    context.lineTo(9, 6);
    context.lineTo(0, 10);
    context.lineTo(-9, 6);
    context.closePath();
    context.fill();
    context.strokeStyle = disabled ? "#58d8d1" : hazard.color;
    context.lineWidth = 2;
    context.stroke();

    context.fillStyle = hazard.color;
    context.fillRect(-6, -7, 12, 3);
    context.fillStyle = "#fff1bd";
    context.fillRect(-4, -6, 8, 1);
    context.fillStyle = "#111a20";
    context.fillRect(-7, 2, 14, 4);
    context.fillStyle = hazard.accent;
    context.fillRect(-5, 3, 3, 2);
    context.fillRect(2, 3, 3, 2);

    context.shadowColor = hazard.accent;
    context.shadowBlur = 8;
    context.fillStyle = hazard.accent;
    context.beginPath();
    context.arc(0, -11, 2.5 + Math.sin(hazard.walkCycle * 3) * 0.5, 0, Math.PI * 2);
    context.fill();
    if (disabled) {
      context.globalAlpha = 1;
      context.strokeStyle = "#c8fff7";
      context.shadowBlur = 0;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(-5, -4);
      context.lineTo(5, 4);
      context.moveTo(5, -4);
      context.lineTo(-5, 4);
      context.stroke();
    }
    context.restore();
  });
}

function draw(timestamp) {
  context.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
  context.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawCircuit(timestamp);
  drawMovingObstacles(timestamp);
  drawEmpPulse(timestamp);
  drawMechs(timestamp);
}

let previousFrameTime = 0;
function gameLoop(timestamp) {
  const deltaSeconds = Math.max(
    0,
    Math.min((timestamp - previousFrameTime) / 1000, 0.05),
  );
  previousFrameTime = timestamp;

  update(deltaSeconds, timestamp);
  updateAudio();
  draw(timestamp);
  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
