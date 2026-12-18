const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const energyDisplay = document.getElementById("energy");
const restoredDisplay = document.getElementById("restored");
const scoreDisplay = document.getElementById("score");

const startScreen = document.getElementById("startScreen");
const winScreen = document.getElementById("winScreen");

const WIDTH = 900;
const HEIGHT = 560;

let running = false;
let energy = 0;
let restored = 0;
let score = 0;
let message = "Find energy crystals to help the garden!";
let messageTimer = 0;

const keys = {};

const player = {
  x: 90,
  y: 100,
  radius: 17,
  speed: 210
};

const crystals = [
  { x: 190, y: 220, collected: false },
  { x: 420, y: 115, collected: false },
  { x: 700, y: 420, collected: false },
  { x: 790, y: 190, collected: false }
];

const plants = [
  { x: 280, y: 170, restored: false },
  { x: 700, y: 145, restored: false },
  { x: 270, y: 420, restored: false },
  { x: 690, y: 450, restored: false }
];

const rocks = [
  { x: 450, y: 300, r: 34 },
  { x: 540, y: 180, r: 27 },
  { x: 130, y: 490, r: 29 },
  { x: 820, y: 330, r: 32 }
];

const decorations = [];

for (let i = 0; i < 100; i++) {
  decorations.push({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    size: Math.random() * 3 + 1
  });
}

// Keyboard controls
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }

  keys[key] = true;

  if (key === " " && running) {
    restorePlant();
  }
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

document.getElementById("startButton").addEventListener("click", () => {
  startScreen.classList.add("hidden");
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
});

document.getElementById("restartButton").addEventListener("click", () => {
  resetGame();
  winScreen.classList.add("hidden");
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
});

function resetGame() {
  energy = 0;
  restored = 0;
  score = 0;

  player.x = 90;
  player.y = 100;

  crystals.forEach(c => c.collected = false);
  plants.forEach(p => p.restored = false);

  message = "Find energy crystals to help the garden!";
  updateStats();
}

function updateStats() {
  energyDisplay.textContent = energy;
  restoredDisplay.textContent = restored;
  scoreDisplay.textContent = score;
}

function showMessage(text) {
  message = text;
  messageTimer = 3;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function collidesWithRock(x, y) {
  return rocks.some(rock =>
    Math.hypot(x - rock.x, y - rock.y) <
    player.radius + rock.r - 5
  );
}

// Player movement
function movePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys["arrowleft"] || keys["a"]) dx--;
  if (keys["arrowright"] || keys["d"]) dx++;
  if (keys["arrowup"] || keys["w"]) dy--;
  if (keys["arrowdown"] || keys["s"]) dy++;

  const length = Math.hypot(dx, dy);

  if (length > 0) {
    dx /= length;
    dy /= length;
  }

  const nextX = player.x + dx * player.speed * dt;
  const nextY = player.y + dy * player.speed * dt;

  // Prevent walking through rocks
  if (
    nextX > player.radius &&
    nextX < WIDTH - player.radius &&
    !collidesWithRock(nextX, player.y)
  ) {
    player.x = nextX;
  }

  if (
    nextY > player.radius &&
    nextY < HEIGHT - player.radius &&
    !collidesWithRock(player.x, nextY)
  ) {
    player.y = nextY;
  }
}

// Collect energy
function collectEnergy() {
  crystals.forEach(crystal => {
    if (!crystal.collected && distance(player, crystal) < 29) {
      crystal.collected = true;
      energy++;
      score += 50;

      showMessage("Energy collected! You're one step closer.");
      updateStats();
    }
  });
}

// Restore nearby plant
function restorePlant() {
  const nearby = plants
    .filter(p => !p.restored)
    .sort((a, b) => distance(player, a) - distance(player, b))[0];

  if (!nearby || distance(player, nearby) > 58) {
    showMessage("Move closer to a damaged plant!");
    return;
  }

  if (energy < 1) {
    showMessage("You need an energy crystal first!");
    return;
  }

  energy--;
  restored++;
  score += 200;
  nearby.restored = true;

  showMessage("Amazing! You helped life grow again.");
  updateStats();

  if (restored === plants.length) {
    running = false;
    setTimeout(() => {
      winScreen.classList.remove("hidden");
    }, 700);
  }
}

// Background
function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#477b57");
  gradient.addColorStop(1, "#244e3d");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Grass details
  decorations.forEach(d => {
    ctx.fillStyle = "#79a66d";
    ctx.globalAlpha = 0.3;
    ctx.fillRect(d.x, d.y, d.size, d.size);
  });

  ctx.globalAlpha = 1;

  // Winding garden path
  ctx.strokeStyle = "#a18d69";
  ctx.lineWidth = 38;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(50, 300);
  ctx.lineTo(350, 300);
  ctx.lineTo(490, 250);
  ctx.lineTo(850, 250);
  ctx.stroke();

  // Storm puddles
  [
    [120, 390, 70, 22],
    [820, 100, 60, 17],
    [590, 510, 55, 18]
  ].forEach(([x, y, w, h]) => {
    ctx.fillStyle = "#548da1";
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Draw rocks
function drawRocks() {
  rocks.forEach(rock => {
    ctx.fillStyle = "#46565b";
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y + 8, rock.r, rock.r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#829397";
    ctx.beginPath();
    ctx.ellipse(rock.x - 8, rock.y, rock.r * 0.6, rock.r * 0.3, -0.3, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Draw damaged and restored plants
function drawPlants() {
  plants.forEach(plant => {
    const x = plant.x;
    const y = plant.y;

    ctx.fillStyle = "#806a4a";
    ctx.beginPath();
    ctx.ellipse(x, y + 14, 23, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (plant.restored) {
      ctx.strokeStyle = "#65df83";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x, y - 20);
      ctx.stroke();

      ctx.fillStyle = "#58d68d";

      ctx.beginPath();
      ctx.ellipse(x - 13, y - 11, 15, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(x + 13, y - 18, 15, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffdc72";
      ctx.beginPath();
      ctx.arc(x, y - 23, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#d7ffdc";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("RESTORED!", x, y + 39);

    } else {
      ctx.strokeStyle = "#a58b5e";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x - 3, y - 10);
      ctx.stroke();

      ctx.fillStyle = "#9b8357";
      ctx.beginPath();
      ctx.ellipse(x - 13, y - 7, 13, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(x + 12, y + 1, 12, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffe0a6";
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.fillText("NEEDS HELP", x, y + 39);
    }
  });
}

// Draw energy crystals
function drawCrystals(time) {
  crystals.forEach(crystal => {
    if (crystal.collected) return;

    const pulse = 1 + Math.sin(time / 180) * 0.15;

    ctx.save();
    ctx.translate(crystal.x, crystal.y);
    ctx.scale(pulse, pulse);

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#8affef";

    ctx.fillStyle = "#8affef";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(-3, -3, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}

// Draw RIKO the robot
function drawPlayer() {
  const x = player.x;
  const y = player.y;

  // Shadow
  ctx.fillStyle = "#173c32";
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Robot body
  ctx.fillStyle = "#1a3845";
  ctx.fillRect(x - 14, y - 13, 28, 30);

  // Robot head
  ctx.fillStyle = "#78dfc5";
  ctx.beginPath();
  ctx.roundRect(x - 15, y - 18, 30, 25, 7);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#153745";
  ctx.beginPath();
  ctx.arc(x - 6, y - 7, 3, 0, Math.PI * 2);
  ctx.arc(x + 6, y - 7, 3, 0, Math.PI * 2);
  ctx.fill();

  // Antenna
  ctx.strokeStyle = "#d4f9e4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 18);
  ctx.lineTo(x, y - 25);
  ctx.stroke();

  ctx.fillStyle = "#ffdc72";
  ctx.beginPath();
  ctx.arc(x, y - 27, 4, 0, Math.PI * 2);
  ctx.fill();

  // Name
  ctx.fillStyle = "white";
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Panther", x, y + 32);
}

// Main drawing
function draw(time) {
  drawBackground();
  drawRocks();
  drawPlants();
  drawCrystals(time);
  drawPlayer();

  // Message bar
  ctx.fillStyle = "rgba(10, 35, 35, 0.82)";
  ctx.fillRect(0, 0, WIDTH, 43);

  ctx.fillStyle = "#d6f7d8";
  ctx.font = "bold 17px Arial";
  ctx.textAlign = "center";
  ctx.fillText(message, WIDTH / 2, 27);

  if (messageTimer > 0) {
    messageTimer -= 1 / 60;
  }
}

// Game loop
let lastTime = 0;

function gameLoop(time) {
  if (!running) return;

  const dt = Math.min((time - lastTime) / 1000, 0.04);
  lastTime = time;

  movePlayer(dt);
  collectEnergy();
  draw(time);

  requestAnimationFrame(gameLoop);
}

// Draw the opening scene before starting
draw(0);
