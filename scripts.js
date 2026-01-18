// ===== SONS (Web Audio) =====
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(freq, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = "square";
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
}

// ===== VARIÁVEIS =====
const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const gameOverEl = document.getElementById("gameOver");
const finalScoreEl = document.getElementById("finalScore");

let playerX = 135;
let score = 0;
let level = 1;
let speed = 3;
let gameRunning = true;

// ===== MOVIMENTO =====
function moveLeft() {
    if (playerX > 0) playerX -= 20;
    player.style.left = playerX + "px";
}

function moveRight() {
    if (playerX < 270) playerX += 20;
    player.style.left = playerX + "px";
}

document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") moveLeft();
    if (e.key === "ArrowRight") moveRight();
});

// Mobile
document.getElementById("left").ontouchstart = moveLeft;
document.getElementById("right").ontouchstart = moveRight;

// ===== ESTRADA =====
let lines = [];
for (let i = 0; i < 6; i++) {
    let line = document.createElement("div");
    line.className = "road-line";
    line.style.top = i * 100 + "px";
    game.appendChild(line);
    lines.push(line);
}

function moveLines() {
    lines.forEach(line => {
        let top = parseInt(line.style.top);
        top += speed;
        if (top > 520) top = -100;
        line.style.top = top + "px";
    });
    if (gameRunning) requestAnimationFrame(moveLines);
}
moveLines();

// ===== INIMIGOS =====
function createEnemy() {
    if (!gameRunning) return;

    let enemy = document.createElement("div");
    enemy.className = "enemy";
    enemy.style.left = Math.floor(Math.random() * 5) * 64 + "px";
    game.appendChild(enemy);

    let y = -100;

    function moveEnemy() {
        if (!gameRunning) return;

        y += speed;
        enemy.style.top = y + "px";

        let p = player.getBoundingClientRect();
        let e = enemy.getBoundingClientRect();

        if (
            p.left < e.right &&
            p.right > e.left &&
            p.top < e.bottom &&
            p.bottom > e.top
        ) {
            playSound(100, 0.5);
            endGame();
        }

        if (y > 520) {
            enemy.remove();
            score += 10;
            scoreEl.textContent = score;
            playSound(600, 0.1);
        } else {
            requestAnimationFrame(moveEnemy);
        }
    }

    moveEnemy();
}

// ===== NÍVEIS =====
setInterval(() => {
    if (!gameRunning) return;
    createEnemy();
}, 1500);

setInterval(() => {
    if (!gameRunning) return;
    level++;
    speed += 0.5;
    levelEl.textContent = level;
    playSound(800, 0.2);
}, 10000);

// ===== GAME OVER =====
function endGame() {
    gameRunning = false;
    finalScoreEl.textContent = score;
    gameOverEl.style.display = "flex";
}