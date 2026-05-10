const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const moneyEl = document.getElementById('money');
const levelInfo = document.getElementById('levelInfo');
const skinName = document.getElementById('skinName');
const fancySkin = document.getElementById('fancySkin');
const ninjaSkin = document.getElementById('ninjaSkin');
const royalSkin = document.getElementById('royalSkin');
const restartButton = document.getElementById('restartButton');

const gameWidth = canvas.width;
const gameHeight = canvas.height;

const skins = [
  {name: 'Classic Cat', threshold: 0, color: '#ffd166'},
  {name: 'Orange Star Cat', threshold: 50, color: '#ff9f1c'},
  {name: 'Ninja Cat', threshold: 120, color: '#3867d6'},
  {name: 'Royal Cat', threshold: 220, color: '#9d4edd'}
];

const levelSettings = [
  {target: 25, speed: 3.5, spawnRate: 140, coinRate: 200, text: 'Level 1: EASY - Reach 25 points to unlock Level 2.'},
  {target: 50, speed: 4.8, spawnRate: 120, coinRate: 180, text: 'Level 2: EASY - Reach 50 points to unlock Level 3.'},
  {target: 80, speed: 6.2, spawnRate: 100, coinRate: 160, text: 'Level 3: NORMAL - Reach 80 points to unlock Level 4.'},
  {target: 120, speed: 7.8, spawnRate: 85, coinRate: 140, text: 'Level 4: NORMAL - Reach 120 points to unlock Level 5.'},
  {target: 165, speed: 9.5, spawnRate: 70, coinRate: 120, text: 'Level 5: HARD - Reach 165 points to unlock Level 6.'},
  {target: 220, speed: 11.5, spawnRate: 60, coinRate: 100, text: 'Level 6: HARD - Reach 220 points to unlock Level 7.'},
  {target: 290, speed: 14, spawnRate: 50, coinRate: 85, text: 'Level 7: INSANE - Reach 290 points to unlock Level 8.'},
  {target: 380, speed: 17, spawnRate: 40, coinRate: 70, text: 'Level 8: EXTREME - The ultimate challenge! Keep going!'}
];

let score = 0;
let money = 0;
let level = 1;
let activeSkin = skins[0];
let gameOver = false;
let isPaused = false;
let frames = 0;

const upgrades = {
  megaJump: {name: 'Mega Jump', cost: 20, purchased: false, multiplier: 1},
  speedBoost: {name: 'Speed Boost', cost: 15, purchased: false, multiplier: 1},
  shield: {name: 'Shield', cost: 30, purchased: false, uses: 0}
};

const cat = {
  x: 120,
  y: gameHeight - 110,
  size: 48,
  vy: 0,
  gravity: 0.8,
  jumpPower: -15,
  grounded: true
};

const obstacles = [];
const coins = [];

function resetGame() {
  score = 0;
  money = 0;
  level = 1;
  frames = 0;
  gameOver = false;
  isPaused = false;
  cat.y = gameHeight - 110;
  cat.vy = 0;
  cat.grounded = true;
  obstacles.length = 0;
  coins.length = 0;
  activeSkin = skins[0];
  cat.jumpPower = -15 * (1 + upgrades.megaJump.multiplier * 0.3);
  if (upgrades.shield.purchased) {
    upgrades.shield.uses = 1;
  }
  document.getElementById('pauseButton').textContent = '⏸ Pause';
  document.getElementById('pauseButton').classList.remove('paused');
  document.getElementById('nextLevelBtn').style.display = 'none';
  updateUi();
  updateSkinPanel();
  updateUpgradeButtons();
  levelInfo.textContent = levelSettings[0].text;
}

function updateUi() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  moneyEl.textContent = money;
  skinName.textContent = activeSkin.name;
}

function updateSkinPanel() {
  fancySkin.classList.toggle('unlocked', score >= skins[1].threshold);
  ninjaSkin.classList.toggle('unlocked', score >= skins[2].threshold);
  royalSkin.classList.toggle('unlocked', score >= skins[3].threshold);
}

function purchaseUpgrade(upgradeKey) {
  const upgrade = upgrades[upgradeKey];
  if (!gameOver && money >= upgrade.cost) {
    money -= upgrade.cost;
    if (upgradeKey === 'megaJump') {
      upgrade.multiplier += 1;
      cat.jumpPower = -15 * (1 + upgrade.multiplier * 0.3);
    } else if (upgradeKey === 'speedBoost') {
      upgrade.multiplier += 1;
    } else if (upgradeKey === 'shield') {
      if (!upgrade.purchased) {
        upgrade.purchased = true;
        upgrade.uses = 1;
      }
    }
    updateUi();
    updateUpgradeButtons();
  }
}

function updateUpgradeButtons() {
  const megaJumpBtn = document.getElementById('megaJumpBtn');
  const speedBoostBtn = document.getElementById('speedBoostBtn');
  const shieldBtn = document.getElementById('shieldBtn');
  
  megaJumpBtn.disabled = money < upgrades.megaJump.cost || gameOver;
  megaJumpBtn.classList.toggle('purchased', upgrades.megaJump.multiplier > 0);
  megaJumpBtn.querySelector('.upgrade-status').textContent = `+${(1 + upgrades.megaJump.multiplier * 0.3).toFixed(1)}x jump`;
  
  speedBoostBtn.disabled = money < upgrades.speedBoost.cost || gameOver;
  speedBoostBtn.classList.toggle('purchased', upgrades.speedBoost.multiplier > 0);
  speedBoostBtn.querySelector('.upgrade-status').textContent = `Speed: ${(1 + upgrades.speedBoost.multiplier * 0.15).toFixed(2)}x`;
  
  shieldBtn.disabled = money < upgrades.shield.cost || gameOver;
  shieldBtn.classList.toggle('purchased', upgrades.shield.purchased);
  shieldBtn.querySelector('.upgrade-status').textContent = upgrades.shield.purchased ? 'Active' : '1 hit protection';
}

function togglePause() {
  if (!gameOver) {
    isPaused = !isPaused;
    const pauseBtn = document.getElementById('pauseButton');
    if (isPaused) {
      pauseBtn.textContent = '▶ Resume';
      pauseBtn.classList.add('paused');
    } else {
      pauseBtn.textContent = '⏸ Pause';
      pauseBtn.classList.remove('paused');
    }
    updateUpgradeButtons();
  }
}

function jump() {
  if (!gameOver && cat.grounded) {
    cat.vy = cat.jumpPower;
    cat.grounded = false;
  }
}

function spawnObstacle() {
  const height = 30 + Math.random() * 40;
  obstacles.push({
    x: gameWidth + 40,
    y: gameHeight - 70 - height,
    width: 34 + Math.random() * 18,
    height,
    color: '#ff5c8a'
  });
}

function spawnCoin() {
  const size = 22;
  coins.push({
    x: gameWidth + 30,
    y: gameHeight - 180 - Math.random() * 140,
    size,
    angle: 0
  });
}

function getLevelSettings() {
  return levelSettings[Math.min(level - 1, levelSettings.length - 1)];
}

function progressLevel() {
  if (level < levelSettings.length && score >= levelSettings[level - 1].target) {
    const nextLevelBtn = document.getElementById('nextLevelBtn');
    nextLevelBtn.style.display = 'block';
  }
}

function advanceToNextLevel() {
  if (level < levelSettings.length) {
    level++;
    const nextLevelBtn = document.getElementById('nextLevelBtn');
    nextLevelBtn.style.display = 'none';
    levelInfo.textContent = levelSettings[Math.min(level - 1, levelSettings.length - 1)].text;
  }
}

function updateActiveSkin() {
  for (let i = skins.length - 1; i >= 0; i--) {
    if (score >= skins[i].threshold) {
      activeSkin = skins[i];
      break;
    }
  }
}

function update() {
  if (gameOver || isPaused) return;

  frames += 1;
  cat.vy += cat.gravity;
  cat.y += cat.vy;

  if (cat.y + cat.size > gameHeight - 60) {
    cat.y = gameHeight - 60 - cat.size;
    cat.vy = 0;
    cat.grounded = true;
  }

  const settings = getLevelSettings();
  const speed = settings.speed;

  if (frames % settings.spawnRate === 0) {
    spawnObstacle();
  }
  if (frames % settings.coinRate === 0) {
    spawnCoin();
  }

  obstacles.forEach((obstacle, index) => {
    obstacle.x -= speed * (1 + upgrades.speedBoost.multiplier * 0.15);
    if (obstacle.x + obstacle.width < 0) {
      obstacles.splice(index, 1);
      score += 1;
      money += 1;
      updateUi();
    }
    if (
      cat.x < obstacle.x + obstacle.width &&
      cat.x + cat.size > obstacle.x &&
      cat.y < obstacle.y + obstacle.height &&
      cat.y + cat.size > obstacle.y
    ) {
      if (upgrades.shield.purchased && upgrades.shield.uses > 0) {
        upgrades.shield.uses--;
        levelInfo.textContent = `Shield blocked a hit! (${upgrades.shield.uses} uses left)`;
        obstacles.splice(index, 1);
      } else {
        gameOver = true;
        levelInfo.textContent = 'Game over! Press Restart to play again.';
      }
    }
  });

  coins.forEach((coin, index) => {
    coin.x -= speed * (1 + upgrades.speedBoost.multiplier * 0.15);
    coin.angle += 0.12;
    if (coin.x + coin.size < 0) {
      coins.splice(index, 1);
    }
    if (
      cat.x < coin.x + coin.size &&
      cat.x + cat.size > coin.x &&
      cat.y < coin.y + coin.size &&
      cat.y + cat.size > coin.y
    ) {
      coins.splice(index, 1);
      money += 5;
      score += 2;
      updateUi();
    }
  });

  progressLevel();
  updateActiveSkin();
  updateSkinPanel();
  updateUi();
}

function draw() {
  ctx.clearRect(0, 0, gameWidth, gameHeight);

  // background
  const gradient = ctx.createLinearGradient(0, 0, 0, gameHeight);
  gradient.addColorStop(0, '#2a3c82');
  gradient.addColorStop(1, '#0f1b42');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, gameWidth, gameHeight);

  // ground
  ctx.fillStyle = '#1c2a58';
  ctx.fillRect(0, gameHeight - 60, gameWidth, 60);
  ctx.fillStyle = '#21427c';
  ctx.fillRect(0, gameHeight - 70, gameWidth, 10);

  // coins
  coins.forEach((coin) => {
    ctx.save();
    ctx.translate(coin.x + coin.size / 2, coin.y + coin.size / 2);
    ctx.rotate(coin.angle);
    ctx.fillStyle = '#ffde59';
    ctx.beginPath();
    ctx.ellipse(0, 0, coin.size * 0.45, coin.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // obstacles
  obstacles.forEach((obstacle) => {
    ctx.fillStyle = obstacle.color;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    ctx.fillStyle = '#ffffff22';
    ctx.fillRect(obstacle.x + 6, obstacle.y + 6, obstacle.width - 12, 12);
  });

  // realistic cat drawing
  const catCx = cat.x + cat.size / 2;
  const catCy = cat.y + cat.size / 2;
  
  // animated fluffy tail
  const tailWave = Math.sin(frames * 0.08) * 12;
  ctx.save();
  ctx.translate(cat.x - 8, catCy);
  ctx.rotate(tailWave * 0.05);
  ctx.fillStyle = activeSkin.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  
  // fluffy body
  ctx.fillStyle = activeSkin.color;
  ctx.beginPath();
  ctx.ellipse(catCx - 2, catCy + 4, 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // front legs
  ctx.fillStyle = activeSkin.color;
  ctx.beginPath();
  ctx.ellipse(catCx - 10, catCy + 18, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(catCx + 6, catCy + 18, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // paw pads
  ctx.fillStyle = '#ffb6a3';
  ctx.beginPath();
  ctx.ellipse(catCx - 10, catCy + 27, 3.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(catCx + 6, catCy + 27, 3.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // head
  ctx.fillStyle = activeSkin.color;
  ctx.beginPath();
  ctx.ellipse(catCx - 1, catCy - 12, 14, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // ears
  ctx.fillStyle = activeSkin.color;
  ctx.beginPath();
  ctx.moveTo(catCx - 10, catCy - 22);
  ctx.lineTo(catCx - 13, catCy - 32);
  ctx.lineTo(catCx - 6, catCy - 24);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(catCx + 4, catCy - 22);
  ctx.lineTo(catCx + 7, catCy - 32);
  ctx.lineTo(catCx + 12, catCy - 24);
  ctx.fill();
  
  // inner ears pink
  ctx.fillStyle = '#ffb6a3';
  ctx.beginPath();
  ctx.ellipse(catCx - 10, catCy - 28, 2, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(catCx + 8, catCy - 28, 2, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // eyes
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(catCx - 6, catCy - 13, 3.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(catCx + 2, catCy - 13, 3.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // eye shine
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(catCx - 5, catCy - 14, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(catCx + 3, catCy - 14, 1.2, 0, Math.PI * 2);
  ctx.fill();
  
  // pink nose
  ctx.fillStyle = '#ffb6a3';
  ctx.beginPath();
  ctx.moveTo(catCx - 1, catCy - 5);
  ctx.lineTo(catCx - 3, catCy - 2);
  ctx.lineTo(catCx + 1, catCy - 2);
  ctx.fill();
  
  // mouth
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(catCx - 1, catCy - 4);
  ctx.quadraticCurveTo(catCx - 3, catCy + 1, catCx - 4, catCy + 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(catCx - 1, catCy - 4);
  ctx.quadraticCurveTo(catCx + 3, catCy + 1, catCx + 4, catCy + 2);
  ctx.stroke();
  
  // animated whiskers
  const whiskerTilt = Math.sin(frames * 0.06) * 2;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(catCx - 14, catCy - 9);
  ctx.lineTo(catCx - 26, catCy - 11 + whiskerTilt);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(catCx - 14, catCy - 5);
  ctx.lineTo(catCx - 27, catCy - 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(catCx - 14, catCy - 1);
  ctx.lineTo(catCx - 26, catCy + 1 - whiskerTilt);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(catCx + 12, catCy - 9);
  ctx.lineTo(catCx + 24, catCy - 11 - whiskerTilt);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(catCx + 12, catCy - 5);
  ctx.lineTo(catCx + 25, catCy - 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(catCx + 12, catCy - 1);
  ctx.lineTo(catCx + 24, catCy + 1 + whiskerTilt);
  ctx.stroke();

  if (gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, gameWidth, gameHeight);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', gameWidth / 2, gameHeight / 2 - 10);
    ctx.font = '18px Arial';
    ctx.fillText('Press Restart to try again.', gameWidth / 2, gameHeight / 2 + 26);
  }
  
  if (isPaused) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, gameWidth, gameHeight);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', gameWidth / 2, gameHeight / 2 - 20);
    ctx.font = '16px Arial';
    ctx.fillText('Click Resume or press P to continue', gameWidth / 2, gameHeight / 2 + 30);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    jump();
  }
  if (event.code === 'KeyP' || event.code === 'KeyP') {
    event.preventDefault();
    togglePause();
  }
});

canvas.addEventListener('pointerdown', jump);
restartButton.addEventListener('click', resetGame);
document.getElementById('pauseButton').addEventListener('click', togglePause);
document.getElementById('nextLevelBtn').addEventListener('click', advanceToNextLevel);

// upgrade buttons
document.getElementById('megaJumpBtn').addEventListener('click', () => purchaseUpgrade('megaJump'));
document.getElementById('speedBoostBtn').addEventListener('click', () => purchaseUpgrade('speedBoost'));
document.getElementById('shieldBtn').addEventListener('click', () => purchaseUpgrade('shield'));

resetGame();
loop();
